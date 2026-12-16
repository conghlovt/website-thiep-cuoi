package vn.thiepcuoi.auth.setup;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCrypt;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class OwnerSetupCommandTest {
    @Test void normalizesEmailPreservesPasswordAndNeverInfersPromotionOrReset() {
        var request = OwnerSetupCommand.parseRequest("""
                {"email":"  Person@Example.Test  ","fullName":" Owner ","password":"private-test-password"}
                """);
        assertEquals("person@example.test", request.email);
        assertEquals("Owner", request.fullName);
        assertEquals("private-test-password", new String(request.password));
        assertFalse(request.promoteExisting); assertFalse(request.resetPassword); assertFalse(request.inspect);
        request.clearPassword();
        assertTrue(new String(request.password).chars().allMatch(character -> character == 0));
    }

    @Test void inspectionIsReadOnlyAndCannotCarryMutationFlagsOrPassword() {
        var request = OwnerSetupCommand.parseRequest("{\"email\":\"owner@example.test\",\"inspect\":true}");
        assertTrue(request.inspect); assertEquals(0, request.password.length);
        assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.parseRequest(
                "{\"email\":\"owner@example.test\",\"inspect\":true,\"promoteExisting\":true}"));
        assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.parseRequest(
                "{\"email\":\"owner@example.test\",\"inspect\":true,\"password\":\"private-test-password\"}"));
    }

    @Test void validatesExplicitBooleanFlagsAndRejectsMalformedOrMissingIdentity() {
        for (String input : new String[]{"null", "[]", "{}", "{\"email\":null}", "{\"email\":\"invalid\"}",
                "{\"email\":\"owner@example.test\",\"resetPassword\":\"true\"}",
                "{\"email\":\"owner@example.test\",\"fullName\":\"Owner\\nName\"}"}) {
            assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.parseRequest(input));
        }
        var request = OwnerSetupCommand.parseRequest("{\"email\":\"owner@example.test\",\"promoteExisting\":true,\"resetPassword\":true,\"password\":\"private-test-password\"}");
        assertTrue(request.promoteExisting); assertTrue(request.resetPassword); request.clearPassword();
    }

    @Test void passwordPolicyPreventsBcryptTruncationAndControlCharacters() {
        OwnerSetupCommand.validatePassword("a".repeat(72));
        OwnerSetupCommand.validatePassword("ấ".repeat(24)); // 72 UTF-8 bytes
        for (String value : new String[]{"too-short", " ".repeat(12), "a".repeat(73), "ấ".repeat(25), "long-enough-password\n"}) {
            assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.validatePassword(value));
        }
        String hash = BCrypt.hashpw("private-test-password", BCrypt.gensalt(12));
        assertTrue(hash.startsWith("$2a$12$") || hash.startsWith("$2b$12$"));
        assertTrue(BCrypt.checkpw("private-test-password", hash));
        assertFalse(BCrypt.checkpw("another-test-password", hash));
    }

    @Test void restrictsProvisioningToExplicitLoopbackDatabaseByDefault() {
        OwnerSetupCommand.validateDatabase("jdbc:postgresql://127.0.0.1:15433/wedding_invitation", false);
        OwnerSetupCommand.validateDatabase("jdbc:postgresql://localhost:15433/wedding_invitation?currentSchema=setup_qa", false);
        for (String url : new String[]{"jdbc:postgresql://production.example:5432/wedding_invitation",
                "jdbc:postgresql://127.0.0.1:5432/wedding_invitation", "jdbc:postgresql://user:secret@localhost:15433/wedding_invitation",
                "jdbc:postgresql:wedding_invitation", "jdbc:h2:mem:setup", "jdbc:postgresql://localhost:15433/"}) {
            assertThrows(IllegalArgumentException.class, () -> OwnerSetupCommand.validateDatabase(url, false));
        }
        OwnerSetupCommand.validateDatabase("jdbc:postgresql://reviewed.example:5432/wedding_invitation", true);
    }

    @Test void refusesRemoteBeforeReadingSecretsOrOpeningDatabaseAndDoesNotLogUrl() {
        var output = new ByteArrayOutputStream(); var errors = new ByteArrayOutputStream();
        int code = OwnerSetupCommand.run(new String[0], new ByteArrayInputStream(new byte[0]),
                new PrintStream(output), new PrintStream(errors), Map.of("DB_URL", "jdbc:postgresql://remote.example:5432/db?password=must-not-print"));
        assertEquals(2, code); assertEquals("", output.toString(StandardCharsets.UTF_8));
        assertFalse(errors.toString(StandardCharsets.UTF_8).contains("must-not-print"));
        assertFalse(errors.toString(StandardCharsets.UTF_8).contains("remote.example"));
    }

    @Test void rejectsOversizedOrInvalidStdinWithoutEchoingRequest() {
        var output = new ByteArrayOutputStream(); var errors = new ByteArrayOutputStream();
        int code = OwnerSetupCommand.run(new String[0], new ByteArrayInputStream("x".repeat(32769).getBytes(StandardCharsets.UTF_8)),
                new PrintStream(output), new PrintStream(errors), Map.of());
        assertEquals(2, code); assertEquals("", output.toString(StandardCharsets.UTF_8));
        output.reset(); errors.reset();
        code = OwnerSetupCommand.run(new String[0], new ByteArrayInputStream("{\"password\":\"never-echo-this\"".getBytes(StandardCharsets.UTF_8)),
                new PrintStream(output), new PrintStream(errors), Map.of());
        assertEquals(2, code); assertFalse(errors.toString(StandardCharsets.UTF_8).contains("never-echo-this"));
    }
}
