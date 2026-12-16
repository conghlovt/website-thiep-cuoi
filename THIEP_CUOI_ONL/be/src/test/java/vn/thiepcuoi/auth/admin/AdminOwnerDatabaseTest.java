package vn.thiepcuoi.auth.admin;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.security.JwtService;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

/** Opt-in real HTTP, JDBC, cookie, MFA and migration checks against a disposable local schema. */
@EnabledIfEnvironmentVariable(named = "LOVEA_DB_QA", matches = "true")
class AdminOwnerDatabaseTest {
    private static final String LOCAL = "jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private static final String ORIGIN = "http://127.0.0.1:5284";
    private static final String PASSWORD = "IsolatedAdminQa@2026!";
    private final ObjectMapper json = new ObjectMapper();
    private final HttpClient http = HttpClient.newHttpClient();
    private String base;

    private final class Client {
        String cookie, csrf;
        JsonNode send(int expected, String method, String route, Object body) throws Exception {
            return send(expected, method, route, body, ORIGIN, true, null);
        }
        JsonNode send(int expected, String method, String route, Object body, String origin,
                      boolean includeCsrf, String bearer) throws Exception {
            var request = HttpRequest.newBuilder(URI.create(base + route)).header("Accept", "application/json");
            if (origin != null) request.header("Origin", origin);
            if (cookie != null) request.header("Cookie", cookie);
            if (includeCsrf && csrf != null) request.header("X-Admin-CSRF", csrf);
            if (bearer != null) request.header("Authorization", "Bearer " + bearer);
            if (!"GET".equals(method)) request.header("Content-Type", "application/json");
            request.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                    : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body)));
            var response = http.send(request.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            assertEquals(expected, response.statusCode(), method + " " + route + " returned " + response.body());
            for (String value : response.headers().allValues("Set-Cookie")) {
                if (value.startsWith("lovea_owner_session=")) {
                    assertTrue(value.contains("HttpOnly")); assertTrue(value.contains("SameSite=Strict"));
                    assertTrue(value.contains("Path=/api/v1")); cookie = value.split(";", 2)[0];
                }
            }
            JsonNode data = response.body().isBlank() ? json.createObjectNode() : json.readTree(response.body()).path("data");
            if (data.has("csrfToken")) csrf = data.path("csrfToken").isNull() ? null : data.path("csrfToken").asString();
            if (data.path("session").has("csrfToken")) csrf = data.path("session").path("csrfToken").asString();
            return data;
        }
        JsonNode login(String email) throws Exception { return send(200, "POST", "/admin-auth/login", Map.of("email", email, "password", PASSWORD)); }
    }

    /** Independent RFC6238/HOTP calculation, not a call to the implementation under test. */
    private static String otp(String secret) throws Exception {
        var decoded = new ByteArrayOutputStream(); int bits = 0, value = 0;
        for (char symbol : secret.toUpperCase(Locale.ROOT).replace("=", "").toCharArray()) {
            int digit = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(symbol); assertTrue(digit >= 0);
            value = (value << 5) | digit; bits += 5;
            if (bits >= 8) { bits -= 8; decoded.write((value >> bits) & 255); }
        }
        Mac mac = Mac.getInstance("HmacSHA1"); mac.init(new SecretKeySpec(decoded.toByteArray(), "HmacSHA1"));
        byte[] hash = mac.doFinal(ByteBuffer.allocate(8).putLong(Instant.now().getEpochSecond() / 30).array());
        int offset = hash[hash.length - 1] & 15;
        int number = ((hash[offset] & 127) << 24) | ((hash[offset + 1] & 255) << 16)
                | ((hash[offset + 2] & 255) << 8) | (hash[offset + 3] & 255);
        return String.format(Locale.ROOT, "%06d", number % 1_000_000);
    }

    private static void account(Connection connection, UUID id, String email, String role, String hash) throws Exception {
        try (var insert = connection.prepareStatement("INSERT INTO users(id,email,password_hash,full_name,role,account_status,plan_tier) VALUES (?,?,?,'Isolated Owner QA',?,'ACTIVE','FREE')")) {
            insert.setObject(1, id); insert.setString(2, email); insert.setString(3, hash); insert.setString(4, role); insert.executeUpdate();
        }
    }

    /** Both callers finish authorization before either revocation starts. */
    private static void concurrentRevocations(ConfigurableApplicationContext context, UUID owner, boolean all) throws Exception {
        var barrier = new CyclicBarrier(2);
        var repository = new AdminAuthRepository(context.getBean(JdbcTemplate.class)) {
            @Override public Optional<Session> session(String hash, boolean lock) {
                var found = super.session(hash, lock);
                try { barrier.await(5, TimeUnit.SECONDS); }
                catch (Exception e) { throw new IllegalStateException("Concurrent authorization barrier failed", e); }
                return found;
            }
        };
        var service = new AdminAuthService(repository, context.getBean(AdminCrypto.class), new AdminRateLimiter(),
                context.getBean(AdminAuditService.class), new BCryptPasswordEncoder());
        var transaction = new TransactionTemplate(context.getBean(PlatformTransactionManager.class));
        transaction.setTimeout(10);
        String firstToken = AdminCrypto.token(), secondToken = AdminCrypto.token();
        UUID firstId = UUID.randomUUID(), secondId = UUID.randomUUID();
        Instant now = Instant.now();
        var actual = context.getBean(AdminAuthRepository.class);
        actual.createSession(firstId, owner, AdminCrypto.hash(firstToken), now, now.plusSeconds(300));
        actual.activate(firstId, AdminCrypto.hash(firstToken), now, now.plusSeconds(3600));
        actual.createSession(secondId, owner, AdminCrypto.hash(secondToken), now, now.plusSeconds(300));
        actual.activate(secondId, AdminCrypto.hash(secondToken), now, now.plusSeconds(3600));
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> transaction.executeWithoutResult(status -> {
                if (all) service.logout(firstToken, true); else service.revokeSession(firstToken, secondId);
            }));
            var second = executor.submit(() -> transaction.executeWithoutResult(status -> {
                if (all) service.logout(secondToken, true); else service.revokeSession(secondToken, firstId);
            }));
            try { first.get(15, TimeUnit.SECONDS); second.get(15, TimeUnit.SECONDS); }
            finally { executor.shutdownNow(); }
        }
        assertNotNull(actual.session(AdminCrypto.hash(firstToken), false).orElseThrow().revokedAt());
        assertNotNull(actual.session(AdminCrypto.hash(secondToken), false).orElseThrow().revokedAt());
    }

    @Test void realOwnerMfaCookieCsrfRecoveryAndRevocation() throws Exception {
        String schema = "admin_login_qa_" + UUID.randomUUID().toString().replace("-", "");
        String url = LOCAL + "?currentSchema=" + schema;
        UUID ownerId = UUID.randomUUID(), customerId = UUID.randomUUID(), uiId = UUID.randomUUID();
        String ownerEmail = "Owner-Auth-QA@Example.invalid", customerEmail = "customer-auth-qa@example.invalid";
        String ambiguousEmail = "ambiguous-owner-auth-qa@example.invalid";
        String uiEmail = "owner-ui-qa@example.invalid";
        boolean browser = "true".equals(System.getenv("LOVEA_ADMIN_BROWSER_QA"));
        Path fixture = Path.of("..", "..", ".tmp-control-center-qa", "admin-auth-fixture.json").toAbsolutePath().normalize();
        Path done = fixture.resolveSibling("admin-auth-browser.done");
        try {
            Flyway.configure().dataSource(url, "postgres", "postgres").schemas(schema).defaultSchema(schema).target("19").load().migrate();
            String hash = new BCryptPasswordEncoder(12).encode(PASSWORD);
            try (var connection = DriverManager.getConnection(url, "postgres", "postgres")) {
                account(connection, ownerId, ownerEmail, "OWNER", hash);
                account(connection, customerId, customerEmail, "USER", hash);
                account(connection, uiId, uiEmail, "OWNER", hash);
                account(connection, UUID.randomUUID(), ambiguousEmail, "OWNER", hash);
                account(connection, UUID.randomUUID(), "Ambiguous-Owner-Auth-QA@Example.invalid", "OWNER", hash);
            }
            byte[] testKeyBytes = new byte[32]; Arrays.fill(testKeyBytes, (byte) 71);
            String testKey = Base64.getEncoder().encodeToString(testKeyBytes);
            try (var context = new SpringApplicationBuilder(Class.forName("vn.thiepcuoi.WeddingInvitationApplication")).run(
                    "--server.port=" + (browser ? "18094" : "0"), "--spring.datasource.url=" + url,
                    "--spring.datasource.username=postgres", "--spring.datasource.password=postgres",
                    "--spring.flyway.schemas=" + schema, "--spring.flyway.default-schema=" + schema,
                    "--spring.jpa.properties.hibernate.default_schema=" + schema,
                    "--app.jwt.secret=isolated-owner-database-qa-jwt-key-not-production-2026",
                    "--app.admin.mfa.key=" + testKey, "--app.admin.cookie-secure=false",
                    "--app.admin.allowed-origins=" + ORIGIN, "--app.oauth.google.client-id=",
                    "--app.oauth.google.client-secret=", "--logging.level.root=WARN")) {
                base = "http://127.0.0.1:" + ((WebServerApplicationContext) context).getWebServer().getPort() + "/api/v1";
                Client a = new Client(), bad = new Client();
                assertEquals("ANONYMOUS", a.send(200, "GET", "/admin-auth/session", null).path("state").asString());
                a.send(401, "GET", "/admin/dashboard", null);
                var jwt = context.getBean(JwtService.class);
                a.send(401, "GET", "/admin/dashboard", null, ORIGIN, false, jwt.generateToken(ownerId, ownerEmail, "OWNER"));
                bad.send(403, "GET", "/admin-auth/session", null, "http://localhost:5183", false, null);
                bad.send(403, "POST", "/admin-auth/login", Map.of("email", ownerEmail, "password", PASSWORD), "https://not-admin.example.invalid", false, null);
                bad.send(401, "POST", "/admin-auth/login", Map.of("email", customerEmail, "password", PASSWORD));
                bad.send(401, "POST", "/admin-auth/login", Map.of("email", ambiguousEmail, "password", PASSWORD));
                bad.send(401, "POST", "/admin-auth/login", Map.of("email", ownerEmail, "password", "WrongLocalPassword!"));
                var accounts = context.getBean(AdminAuthRepository.class);
                assertEquals(ownerId, accounts.accountByEmail(ownerEmail.toLowerCase(Locale.ROOT)).orElseThrow().id());
                assertTrue(accounts.accountByEmail(ambiguousEmail).isEmpty());

                assertEquals("MFA_SETUP_REQUIRED", a.login(ownerEmail).path("state").asString());
                String pendingCookie = a.cookie; assertNotNull(a.csrf);
                a.send(401, "GET", "/admin/dashboard", null);
                a.send(403, "POST", "/admin-auth/mfa/enroll", Map.of(), ORIGIN, false, null);
                var enrollment = a.send(200, "POST", "/admin-auth/mfa/enroll", Map.of());
                String secret = enrollment.path("secret").asString(); assertTrue(secret.length() >= 20);
                assertTrue(enrollment.path("otpauthUri").asString().startsWith("otpauth://totp/"));
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres");
                     var query = connection.prepareStatement("SELECT encrypted_secret FROM admin_mfa_credentials WHERE user_id=?")) {
                    query.setObject(1, ownerId); try (var row = query.executeQuery()) { assertTrue(row.next()); assertFalse(row.getString(1).contains(secret)); }
                }
                String acceptedOtp = otp(secret);
                var verified = a.send(200, "POST", "/admin-auth/mfa/verify", Map.of("code", acceptedOtp));
                assertEquals("AUTHENTICATED", verified.path("session").path("state").asString());
                assertNotEquals(pendingCookie, a.cookie); assertTrue(verified.path("recoveryCodes").size() >= 8);
                var codes = verified.path("recoveryCodes");
                var dashboard = a.send(200, "GET", "/admin/dashboard", null);
                assertEquals(2, dashboard.path("totalCustomers").asLong()); // fixture customer + existing default guest account
                assertTrue(dashboard.path("totalTemplates").asLong() > 0);
                assertEquals("AUTHENTICATED", a.send(200, "GET", "/admin-auth/session", null).path("state").asString());
                var stale = new Client(); stale.cookie = pendingCookie;
                assertEquals("ANONYMOUS", stale.send(200, "GET", "/admin-auth/session", null).path("state").asString());
                a.send(403, "POST", "/admin-auth/logout-all", Map.of(), ORIGIN, false, null);
                a.send(403, "GET", "/admin/dashboard", null, "http://localhost:5183", false, null);

                Client b = new Client(); assertEquals("MFA_REQUIRED", b.login(ownerEmail).path("state").asString());
                // Same successful OTP cannot be used by another pending session in its accepted step.
                b.send(401, "POST", "/admin-auth/mfa/verify", Map.of("code", acceptedOtp));
                b.send(200, "POST", "/admin-auth/mfa/recover", Map.of("code", codes.get(0).asString()));
                Client c = new Client(); c.login(ownerEmail);
                c.send(401, "POST", "/admin-auth/mfa/recover", Map.of("code", codes.get(0).asString()));
                c.send(200, "POST", "/admin-auth/mfa/recover", Map.of("code", codes.get(1).asString()));
                var sessions = a.send(200, "GET", "/admin/sessions", null); assertTrue(sessions.size() >= 3);
                String bId = null;
                for (var row : b.send(200, "GET", "/admin/sessions", null)) if (row.path("current").asBoolean()) bId = row.path("id").asString();
                assertNotNull(bId);
                a.send(204, "DELETE", "/admin/sessions/" + bId, null);
                b.send(401, "GET", "/admin/dashboard", null);
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement()) {
                    sql.execute("UPDATE users SET account_status='LOCKED' WHERE id='" + ownerId + "'");
                }
                c.send(401, "GET", "/admin/dashboard", null);
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement()) {
                    sql.execute("UPDATE users SET account_status='ACTIVE',role='USER' WHERE id='" + ownerId + "'");
                }
                c.send(401, "GET", "/admin/dashboard", null);
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement()) {
                    sql.execute("UPDATE users SET role='OWNER' WHERE id='" + ownerId + "'");
                }
                a.send(204, "POST", "/admin-auth/logout-all", Map.of());
                assertEquals("ANONYMOUS", a.send(200, "GET", "/admin-auth/session", null).path("state").asString());
                b.send(401, "GET", "/admin/dashboard", null); c.send(401, "GET", "/admin/dashboard", null);

                Client expired = new Client(); expired.login(ownerEmail);
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement()) {
                    sql.execute("UPDATE admin_auth_sessions SET created_at=CURRENT_TIMESTAMP-INTERVAL '10 minutes',expires_at=CURRENT_TIMESTAMP-INTERVAL '5 minutes' WHERE user_id='" + ownerId + "' AND revoked_at IS NULL");
                }
                assertEquals("ANONYMOUS", expired.send(200, "GET", "/admin-auth/session", null).path("state").asString());
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement();
                     var row = sql.executeQuery("SELECT COUNT(*),COUNT(DISTINCT token_hash),MIN(LENGTH(token_hash)) FROM admin_auth_sessions")) {
                    assertTrue(row.next()); assertEquals(row.getLong(1), row.getLong(2)); assertEquals(64, row.getInt(3));
                }
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement();
                     var row = sql.executeQuery("SELECT COUNT(*) FROM admin_security_audit")) { assertTrue(row.next()); assertTrue(row.getLong(1) >= 8); }

                concurrentRevocations(context, ownerId, false);
                concurrentRevocations(context, ownerId, true);

                if (browser) {
                    Files.createDirectories(fixture.getParent()); Files.deleteIfExists(done);
                    Files.writeString(fixture, json.writeValueAsString(Map.of("api", base, "origin", ORIGIN,
                            "email", uiEmail, "password", PASSWORD, "schema", schema)), StandardCharsets.UTF_8);
                    System.out.println("ADMIN_OWNER_BROWSER_READY");
                    long deadline = System.nanoTime() + Duration.ofMinutes(12).toNanos();
                    while (!Files.exists(done) && System.nanoTime() < deadline) Thread.sleep(500);
                    assertTrue(Files.exists(done), "Admin browser completion marker missing");
                }
            }
        } finally {
            if (browser) { Files.deleteIfExists(fixture); Files.deleteIfExists(done); }
            try (var connection = DriverManager.getConnection(LOCAL, "postgres", "postgres"); var sql = connection.createStatement()) {
                assertTrue(schema.matches("admin_login_qa_[a-f0-9]{32}")); sql.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
        }
    }
}
