package vn.thiepcuoi.auth.setup;

import org.springframework.security.crypto.bcrypt.BCrypt;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.io.PrintStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.text.Normalizer;
import java.util.Arrays;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/** Privileged console-only provisioning. This class is never registered as a Spring bean or API. */
public final class OwnerSetupCommand {
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final String LOCAL_DATABASE = "jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private static final long SETUP_LOCK = 0x4c4f5645414f574eL;
    private static final int MAX_INPUT_BYTES = 32 * 1024;

    private OwnerSetupCommand() {}

    public static void main(String[] args) {
        int code = run(args, System.in, System.out, System.err, System.getenv());
        if (code != 0) System.exit(code);
    }

    static int run(String[] args, InputStream input, PrintStream output, PrintStream errors, Map<String, String> environment) {
        SetupRequest request = null;
        try {
            boolean allowRemote = false;
            for (String argument : args) {
                if (!"--allow-remote".equals(argument) || allowRemote) throw invalid("Only --allow-remote is supported.");
                allowRemote = true;
            }
            String database = configured(environment, "DB_URL", LOCAL_DATABASE);
            validateDatabase(database, allowRemote);
            byte[] bytes = input.readNBytes(MAX_INPUT_BYTES + 1);
            if (bytes.length == 0 || bytes.length > MAX_INPUT_BYTES) throw invalid("Supply one setup request through standard input (maximum 32 KB).");
            try { request = parseRequest(new String(bytes, StandardCharsets.UTF_8)); }
            finally { Arrays.fill(bytes, (byte) 0); }
            try (Connection connection = DriverManager.getConnection(database,
                    configured(environment, "DB_USER", "postgres"), configured(environment, "DB_PASSWORD", "postgres"))) {
                Result result = provision(connection, request);
                output.println(JSON.writeValueAsString(result));
            }
            return 0;
        } catch (IllegalArgumentException invalid) {
            errors.println(invalid.getMessage());
            return 2;
        } catch (Exception failure) {
            // Driver/parser exceptions can include connection or submitted values. Never print them.
            errors.println("Owner setup failed. Check database access and apply backend migrations first. No credential was logged.");
            return 3;
        } finally {
            if (request != null) request.clearPassword();
        }
    }

    static SetupRequest parseRequest(String input) {
        JsonNode node;
        try { node = JSON.readTree(input); }
        catch (Exception malformed) { throw invalid("Invalid setup JSON. No submitted content was logged."); }
        if (node == null || !node.isObject()) throw invalid("Setup request must be a JSON object.");
        String email = text(node, "email", true).strip().toLowerCase(Locale.ROOT);
        if (email.length() > 255 || !email.matches("[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\\.[A-Za-z]{2,63}")) {
            throw invalid("Enter a valid email address, maximum 255 characters.");
        }
        String name = Normalizer.normalize(text(node, "fullName", false), Normalizer.Form.NFC).strip();
        if (name.isBlank()) name = "Lovea Owner";
        if (name.codePointCount(0, name.length()) > 150 || name.codePoints().anyMatch(Character::isISOControl)) {
            throw invalid("Full name must contain at most 150 characters and no control characters.");
        }
        String password = text(node, "password", false);
        boolean promote = flag(node, "promoteExisting"), reset = flag(node, "resetPassword"), inspect = flag(node, "inspect");
        if (!password.isEmpty()) validatePassword(password);
        if (inspect && (!password.isEmpty() || promote || reset)) throw invalid("Inspection cannot include a password or mutation flags.");
        return new SetupRequest(email, name, password.toCharArray(), promote, reset, inspect);
    }

    static void validatePassword(String password) {
        if (password.isBlank() || password.codePointCount(0, password.length()) < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72
                || password.codePoints().anyMatch(Character::isISOControl)) {
            throw invalid("Use a password of at least 12 characters, at most 72 UTF-8 bytes, without control characters.");
        }
    }

    static void validateDatabase(String database, boolean allowRemote) {
        try {
            if (!database.startsWith("jdbc:postgresql://")) throw invalid("Use an explicit PostgreSQL JDBC URL.");
            URI uri = URI.create(database.substring("jdbc:".length()));
            if (uri.getUserInfo() != null || uri.getHost() == null || uri.getPath() == null || uri.getPath().length() < 2) {
                throw invalid("Database URL must have a host and database name, without embedded credentials.");
            }
            String host = uri.getHost().toLowerCase(Locale.ROOT);
            boolean local = (host.equals("localhost") || host.equals("127.0.0.1") || host.equals("[::1]") || host.equals("::1")) && uri.getPort() == 15433;
            if (!allowRemote && !local) throw invalid("Owner setup defaults to loopback PostgreSQL port 15433. Review the target and pass --allow-remote explicitly for another database.");
        } catch (IllegalArgumentException malformed) {
            // Do not include the database URL, which may contain sensitive query parameters.
            if (malformed.getMessage() != null && (malformed.getMessage().startsWith("Use an explicit")
                    || malformed.getMessage().startsWith("Database URL") || malformed.getMessage().startsWith("Owner setup"))) throw malformed;
            throw invalid("Invalid PostgreSQL JDBC URL. No connection settings were logged.");
        }
    }

    static Result provision(Connection connection, SetupRequest request) throws SQLException {
        boolean previousAutoCommit = connection.getAutoCommit();
        connection.setAutoCommit(false);
        try {
            try (var query = connection.prepareStatement("SELECT pg_advisory_xact_lock(?)")) {
                query.setLong(1, SETUP_LOCK); query.execute();
            }
            try (var query = connection.prepareStatement("SELECT to_regclass('users'),to_regclass('admin_security_audit'),to_regclass('admin_auth_sessions')"); var tables = query.executeQuery()) {
                if (!tables.next() || tables.getObject(1) == null || tables.getObject(2) == null || tables.getObject(3) == null) {
                    throw invalid("Apply the backend Admin authentication migrations before setting up the Owner.");
                }
            }
            Existing existing = null;
            try (var query = connection.prepareStatement("SELECT id,role,account_status FROM users WHERE lower(email)=? FOR UPDATE")) {
                query.setString(1, request.email);
                try (var rows = query.executeQuery()) {
                    if (rows.next()) existing = new Existing(rows.getObject(1, UUID.class), rows.getString(2), rows.getString(3));
                    if (rows.next()) throw invalid("Multiple accounts match this email. Resolve the conflict before changing privileges.");
                }
            }
            int owners;
            try (var query = connection.prepareStatement("SELECT count(*) FROM users WHERE role='OWNER'"); var rows = query.executeQuery()) {
                rows.next(); owners = rows.getInt(1);
            }
            if (request.inspect) {
                connection.commit();
                return new Result(true, "INSPECT", existing == null ? null : existing.id, request.email,
                        existing != null, existing == null ? null : existing.role, existing == null ? null : existing.status, owners);
            }
            if (existing != null && !"ACTIVE".equals(existing.status)) throw invalid("This account is locked. Setup does not silently unlock accounts.");
            if (existing != null && !"USER".equals(existing.role) && !"OWNER".equals(existing.role)) throw invalid("This account has an unsupported role. No privilege was changed.");
            if ((existing == null || !"OWNER".equals(existing.role)) && owners > 0) throw invalid("An Owner already exists. This initial setup tool cannot create an additional Owner.");
            UUID id = existing == null ? UUID.randomUUID() : existing.id;
            String action;
            if (existing == null) {
                requirePassword(request);
                String hash = BCrypt.hashpw(new String(request.password), BCrypt.gensalt(12));
                try (var insert = connection.prepareStatement("INSERT INTO users(id,email,password_hash,full_name,role,account_status,plan_tier,created_at,updated_at) VALUES (?,?,?,?,'OWNER','ACTIVE','FREE',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)")) {
                    insert.setObject(1, id); insert.setString(2, request.email); insert.setString(3, hash); insert.setString(4, request.fullName); insert.executeUpdate();
                }
                action = "OWNER_CREATED"; audit(connection, id, action);
            } else {
                if ("USER".equals(existing.role) && !request.promoteExisting) throw invalid("An existing customer matches this email. Pass promoteExisting=true explicitly to grant Owner; existing records and password are preserved.");
                if ("USER".equals(existing.role)) {
                    try (var update = connection.prepareStatement("UPDATE users SET role='OWNER',updated_at=CURRENT_TIMESTAMP WHERE id=?")) {
                        update.setObject(1, id); update.executeUpdate();
                    }
                    audit(connection, id, "OWNER_PROMOTED"); action = "OWNER_PROMOTED";
                } else action = "UNCHANGED";
                if (request.resetPassword) {
                    requirePassword(request);
                    String hash = BCrypt.hashpw(new String(request.password), BCrypt.gensalt(12));
                    try (var update = connection.prepareStatement("UPDATE users SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")) {
                        update.setString(1, hash); update.setObject(2, id); update.executeUpdate();
                    }
                    audit(connection, id, "OWNER_PASSWORD_RESET"); action = "OWNER_PASSWORD_RESET";
                } else if (request.password.length > 0) {
                    throw invalid("A password was supplied for an existing account without resetPassword=true. No password or role change was committed.");
                }
                if (!"UNCHANGED".equals(action)) {
                    try (var update = connection.prepareStatement("UPDATE admin_auth_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE user_id=? AND revoked_at IS NULL")) {
                        update.setObject(1, id); update.executeUpdate();
                    }
                }
            }
            connection.commit();
            return new Result(true, action, id, request.email, true, "OWNER", "ACTIVE", existing == null ? 1 : Math.max(1, owners));
        } catch (SQLException | RuntimeException failure) {
            connection.rollback(); throw failure;
        } finally {
            connection.setAutoCommit(previousAutoCommit);
        }
    }

    private static void audit(Connection connection, UUID user, String action) throws SQLException {
        try (var insert = connection.prepareStatement("INSERT INTO admin_security_audit(id,user_id,action,outcome,correlation_id,created_at) VALUES (?,?,?,'SUCCESS',?,CURRENT_TIMESTAMP)")) {
            insert.setObject(1, UUID.randomUUID()); insert.setObject(2, user); insert.setString(3, action); insert.setObject(4, UUID.randomUUID()); insert.executeUpdate();
        }
    }

    private static void requirePassword(SetupRequest request) {
        if (request.password.length == 0) throw invalid("A new Owner or explicit password reset needs a password. Use setup-owner.ps1 for a private prompt.");
    }
    private static String configured(Map<String, String> environment, String name, String fallback) {
        String value = environment.get(name); return value == null || value.isBlank() ? fallback : value;
    }
    private static String text(JsonNode node, String field, boolean required) {
        JsonNode value = node.get(field);
        if (value == null || value.isNull()) {
            if (required) throw invalid("Email is required."); return "";
        }
        if (!value.isString()) throw invalid("Setup text fields must be strings."); return value.asString();
    }
    private static boolean flag(JsonNode node, String field) {
        if (!node.has(field)) return false;
        if (!node.path(field).isBoolean()) throw invalid("Setup flags must be booleans."); return node.path(field).asBoolean();
    }
    private static IllegalArgumentException invalid(String message) { return new IllegalArgumentException(message); }
    private record Existing(UUID id, String role, String status) {}
    record Result(boolean success, String action, UUID userId, String email, boolean exists, String role, String accountStatus, int ownerCount) {}
    static final class SetupRequest {
        final String email, fullName;
        final char[] password;
        final boolean promoteExisting, resetPassword, inspect;
        SetupRequest(String email, String fullName, char[] password, boolean promoteExisting, boolean resetPassword, boolean inspect) {
            this.email = email; this.fullName = fullName; this.password = password;
            this.promoteExisting = promoteExisting; this.resetPassword = resetPassword; this.inspect = inspect;
        }
        void clearPassword() { Arrays.fill(password, '\0'); }
    }
}
