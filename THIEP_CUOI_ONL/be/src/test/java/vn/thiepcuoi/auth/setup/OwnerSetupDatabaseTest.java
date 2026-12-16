package vn.thiepcuoi.auth.setup;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.security.crypto.bcrypt.BCrypt;

import java.sql.Connection;
import java.sql.DriverManager;
import java.util.UUID;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/** Disposable loopback schemas only; no Spring application and no working-schema mutation. */
@EnabledIfEnvironmentVariable(named = "LOVEA_DB_QA", matches = "true")
class OwnerSetupDatabaseTest {
    private static final String LOCAL = "jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private static final String FIRST_PASSWORD = "setup-only-password-one";
    private static final String RESET_PASSWORD = "setup-only-password-two";

    @Test void createsHashedAuditedOwnerAndExplicitResetRevokesSessionsWithoutResettingMfa() throws Exception {
        inSchema((url, schema) -> {
            migrate(url, schema, "19"); migrate(url, schema, "20");
            try (var connection = connect(url)) {
                var created = OwnerSetupCommand.provision(connection, request("owner@example.test", FIRST_PASSWORD, false, false));
                assertEquals("OWNER_CREATED", created.action()); assertNotNull(created.userId());
                String storedHash = text(connection, "SELECT password_hash FROM users");
                assertNotEquals(FIRST_PASSWORD, storedHash); assertTrue(storedHash.startsWith("$2a$12$") || storedHash.startsWith("$2b$12$"));
                assertTrue(BCrypt.checkpw(FIRST_PASSWORD, storedHash));
                assertEquals("OWNER", text(connection, "SELECT role FROM users"));
                assertEquals("ACTIVE", text(connection, "SELECT account_status FROM users"));
                assertEquals("FREE", text(connection, "SELECT plan_tier FROM users"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit WHERE action='OWNER_CREATED' AND outcome='SUCCESS'"));
                var unchanged = OwnerSetupCommand.provision(connection, request("owner@example.test", "", false, false));
                assertEquals("UNCHANGED", unchanged.action()); assertEquals(created.userId(), unchanged.userId());
                assertEquals(storedHash, text(connection, "SELECT password_hash FROM users")); assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit"));
                assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.provision(connection,
                        request("another-owner@example.test", FIRST_PASSWORD, false, false)));
                assertEquals(1, number(connection, "SELECT count(*) FROM users"));

                UUID session = UUID.randomUUID();
                try (var insert = connection.prepareStatement("INSERT INTO admin_auth_sessions(id,user_id,token_hash,state,created_at,last_seen_at,expires_at) VALUES (?,?,'" + "c".repeat(64) + "','AUTHENTICATED',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP+INTERVAL '1 hour')")) {
                    insert.setObject(1, session); insert.setObject(2, created.userId()); insert.executeUpdate();
                }
                try (var insert = connection.prepareStatement("INSERT INTO admin_mfa_credentials(user_id,encrypted_secret,enabled,last_accepted_step) VALUES (?,'opaque-qa-encrypted-value',TRUE,123)")) {
                    insert.setObject(1, created.userId()); insert.executeUpdate();
                }
                assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.provision(connection,
                        request("owner@example.test", RESET_PASSWORD, false, false)));
                assertEquals(storedHash, text(connection, "SELECT password_hash FROM users"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_auth_sessions WHERE revoked_at IS NULL"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit"));
                var reset = OwnerSetupCommand.provision(connection, request("owner@example.test", RESET_PASSWORD, false, true));
                assertEquals("OWNER_PASSWORD_RESET", reset.action());
                String replacement = text(connection, "SELECT password_hash FROM users");
                assertNotEquals(storedHash, replacement); assertTrue(BCrypt.checkpw(RESET_PASSWORD, replacement));
                assertFalse(BCrypt.checkpw(FIRST_PASSWORD, replacement));
                assertEquals(0, number(connection, "SELECT count(*) FROM admin_auth_sessions WHERE revoked_at IS NULL"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit WHERE action='OWNER_PASSWORD_RESET'"));
                assertEquals("opaque-qa-encrypted-value", text(connection, "SELECT encrypted_secret FROM admin_mfa_credentials WHERE enabled=TRUE AND last_accepted_step=123"));
                String audit = text(connection, "SELECT string_agg(row_to_json(a)::text,' ') FROM admin_security_audit a");
                assertFalse(audit.contains(FIRST_PASSWORD)); assertFalse(audit.contains(RESET_PASSWORD)); assertFalse(audit.contains(replacement));
            }
        });
    }

    @Test void upgradeAndExplicitPromotionPreserveCustomerAndOauthWhileFailedChangesRollBack() throws Exception {
        inSchema((url, schema) -> {
            migrate(url, schema, "19");
            UUID user = UUID.randomUUID(), identity = UUID.randomUUID(), order = UUID.randomUUID();
            String customerHash = BCrypt.hashpw(FIRST_PASSWORD, BCrypt.gensalt(12));
            try (var connection = connect(url)) {
                try (var insert = connection.prepareStatement("INSERT INTO users(id,email,password_hash,full_name,phone_number,avatar_url,role,plan_tier) VALUES (?,'customer@example.test',?,'Existing customer','0900000000','https://example.test/avatar.png','USER','PREMIUM')")) {
                    insert.setObject(1, user); insert.setString(2, customerHash); insert.executeUpdate();
                }
                try (var insert = connection.prepareStatement("INSERT INTO oauth_identities(id,provider,subject,user_id) VALUES (?,'google','setup-qa-google-subject',?)")) {
                    insert.setObject(1, identity); insert.setObject(2, user); insert.executeUpdate();
                }
                try (var insert = connection.prepareStatement("INSERT INTO pricing_orders(id,user_id,plan_code,amount_vnd,payment_status,transaction_ref) VALUES (?,?,'PREMIUM',399000,'PAID','original-order-reference')")) {
                    insert.setObject(1, order); insert.setObject(2, user); insert.executeUpdate();
                }
            }
            var migration = migrate(url, schema, "20"); migration.validate();
            try (var connection = connect(url)) {
                assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.provision(connection,
                        request("customer@example.test", "", false, false)));
                assertEquals("USER", text(connection, "SELECT role FROM users"));
                assertEquals(0, number(connection, "SELECT count(*) FROM admin_security_audit"));
                // Promotion and its audit happen first internally, then password misuse must roll both back.
                assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.provision(connection,
                        request("customer@example.test", RESET_PASSWORD, true, false)));
                assertEquals("USER", text(connection, "SELECT role FROM users"));
                assertEquals(customerHash, text(connection, "SELECT password_hash FROM users"));
                assertEquals(0, number(connection, "SELECT count(*) FROM admin_security_audit"));
                assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.provision(connection,
                        request("customer@example.test", "", true, true)));
                assertEquals("USER", text(connection, "SELECT role FROM users"));
                assertEquals(customerHash, text(connection, "SELECT password_hash FROM users"));
                assertEquals(0, number(connection, "SELECT count(*) FROM admin_security_audit"));

                var promoted = OwnerSetupCommand.provision(connection, request("CUSTOMER@example.test", "", true, false));
                assertEquals("OWNER_PROMOTED", promoted.action()); assertEquals(user, promoted.userId());
                assertEquals("OWNER", text(connection, "SELECT role FROM users"));
                assertEquals(customerHash, text(connection, "SELECT password_hash FROM users"));
                assertEquals("Existing customer", text(connection, "SELECT full_name FROM users"));
                assertEquals("0900000000", text(connection, "SELECT phone_number FROM users"));
                assertEquals("https://example.test/avatar.png", text(connection, "SELECT avatar_url FROM users"));
                assertEquals("PREMIUM", text(connection, "SELECT plan_tier FROM users"));
                assertEquals(identity.toString(), text(connection, "SELECT id::text FROM oauth_identities WHERE user_id='" + user + "'"));
                assertEquals(order.toString(), text(connection, "SELECT id::text FROM pricing_orders WHERE user_id='" + user + "' AND amount_vnd=399000 AND transaction_ref='original-order-reference'"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit WHERE action='OWNER_PROMOTED'"));
                try (var update = connection.prepareStatement("UPDATE users SET account_status='LOCKED' WHERE id=?")) {
                    update.setObject(1, user); update.executeUpdate();
                }
                assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.provision(connection,
                        request("customer@example.test", RESET_PASSWORD, true, true)));
                assertEquals("LOCKED", text(connection, "SELECT account_status FROM users"));
                assertEquals(customerHash, text(connection, "SELECT password_hash FROM users"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit"));
            }
        });
    }

    @Test void concurrentInitialSetupCreatesExactlyOneOwnerAndAudit() throws Exception {
        inSchema((url, schema) -> {
            migrate(url, schema, "19"); migrate(url, schema, "20");
            CyclicBarrier start = new CyclicBarrier(2);
            try (var executor = Executors.newFixedThreadPool(2)) {
                var first = executor.submit(() -> concurrentProvision(url, start, "first@example.test"));
                var second = executor.submit(() -> concurrentProvision(url, start, "second@example.test"));
                assertEquals(1, first.get(20, TimeUnit.SECONDS) + second.get(20, TimeUnit.SECONDS));
            }
            try (var connection = connect(url)) {
                assertEquals(1, number(connection, "SELECT count(*) FROM users WHERE role='OWNER'"));
                assertEquals(1, number(connection, "SELECT count(*) FROM admin_security_audit WHERE action='OWNER_CREATED'"));
            }
        });
    }

    private int concurrentProvision(String url, CyclicBarrier start, String email) throws Exception {
        try (var connection = connect(url)) {
            start.await(10, TimeUnit.SECONDS);
            try { OwnerSetupCommand.provision(connection, request(email, FIRST_PASSWORD, false, false)); return 1; }
            catch (IllegalArgumentException denied) { assertTrue(denied.getMessage().contains("Owner already exists")); return 0; }
        }
    }

    private OwnerSetupCommand.SetupRequest request(String email, String password, boolean promote, boolean reset) {
        // Test data only; parse through the same validation as the packaged CLI.
        return OwnerSetupCommand.parseRequest("{\"email\":\"" + email + "\",\"password\":\"" + password
                + "\",\"fullName\":\"Setup QA\",\"promoteExisting\":" + promote + ",\"resetPassword\":" + reset + "}");
    }
    private static Connection connect(String url) throws Exception { return DriverManager.getConnection(url, "postgres", "postgres"); }
    private static Flyway migrate(String url, String schema, String target) {
        var flyway = Flyway.configure().dataSource(url, "postgres", "postgres").schemas(schema).defaultSchema(schema).target(target).load();
        flyway.migrate(); return flyway;
    }
    private static String text(Connection connection, String query) throws Exception {
        try (var statement = connection.createStatement(); var rows = statement.executeQuery(query)) { assertTrue(rows.next()); return rows.getString(1); }
    }
    private static int number(Connection connection, String query) throws Exception {
        try (var statement = connection.createStatement(); var rows = statement.executeQuery(query)) { assertTrue(rows.next()); return rows.getInt(1); }
    }
    @FunctionalInterface private interface SchemaWork { void run(String url, String schema) throws Exception; }
    private static void inSchema(SchemaWork work) throws Exception {
        String schema = "owner_setup_qa_" + UUID.randomUUID().toString().replace("-", "");
        String url = LOCAL + "?currentSchema=" + schema;
        try { work.run(url, schema); }
        finally {
            assertTrue(schema.matches("owner_setup_qa_[a-f0-9]{32}"));
            try (var connection = connect(LOCAL); var sql = connection.createStatement()) { sql.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE"); }
        }
    }
}
