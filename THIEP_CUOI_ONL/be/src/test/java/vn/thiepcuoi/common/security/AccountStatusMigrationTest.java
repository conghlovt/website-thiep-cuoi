package vn.thiepcuoi.common.security;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/** Opt-in, documented local database only; a disposable schema never touches working tables. */
@EnabledIfEnvironmentVariable(named = "LOVEA_DB_QA", matches = "true")
class AccountStatusMigrationTest {
    @Test void v18PreservesExistingAccountsDefaultsActiveAndRejectsInvalidStatus() throws Exception {
        String schema = "account_status_qa_" + UUID.randomUUID().toString().replace("-", "");
        assertTrue(schema.matches("account_status_qa_[a-f0-9]{32}"));
        String local = "jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
        String isolated = local + "?currentSchema=" + schema;
        UUID id = UUID.randomUUID();
        try {
            Flyway.configure().dataSource(isolated, "postgres", "postgres").defaultSchema(schema).schemas(schema)
                    .target("17").load().migrate();
            try (var connection = DriverManager.getConnection(isolated, "postgres", "postgres");
                 var insert = connection.prepareStatement("INSERT INTO users(id,email,password_hash,full_name,role) VALUES (?,?,?,?,?)")) {
                insert.setObject(1, id); insert.setString(2, "account-status@example.invalid");
                insert.setString(3, "test-hash"); insert.setString(4, "Existing customer"); insert.setString(5, "USER");
                assertEquals(1, insert.executeUpdate());
            }
            var flyway = Flyway.configure().dataSource(isolated, "postgres", "postgres").defaultSchema(schema)
                    .schemas(schema).target("18").load();
            flyway.migrate(); flyway.validate();
            try (var connection = DriverManager.getConnection(isolated, "postgres", "postgres");
                 var sql = connection.createStatement()) {
                try (var row = sql.executeQuery("SELECT account_status,role,full_name FROM users")) {
                    assertTrue(row.next()); assertEquals("ACTIVE", row.getString(1));
                    assertEquals("USER", row.getString(2)); assertEquals("Existing customer", row.getString(3));
                }
                assertEquals(1, sql.executeUpdate("UPDATE users SET account_status='LOCKED'"));
                assertEquals("23514", assertThrows(SQLException.class,
                        () -> sql.executeUpdate("UPDATE users SET account_status='UNKNOWN'")).getSQLState());
                assertEquals("23502", assertThrows(SQLException.class,
                        () -> sql.executeUpdate("UPDATE users SET account_status=NULL")).getSQLState());
                assertEquals(1, sql.executeUpdate("INSERT INTO users(id,email,password_hash,full_name) VALUES ('"
                        + UUID.randomUUID() + "','new-account-status@example.invalid','test-hash','New customer')"));
                try (var row = sql.executeQuery("SELECT account_status FROM users WHERE email='new-account-status@example.invalid'")) {
                    assertTrue(row.next()); assertEquals("ACTIVE", row.getString(1));
                }
            }
        } finally {
            try (var connection = DriverManager.getConnection(local, "postgres", "postgres");
                 var sql = connection.createStatement()) {
                sql.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
        }
    }
}
