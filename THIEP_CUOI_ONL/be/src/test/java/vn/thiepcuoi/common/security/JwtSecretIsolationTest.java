package vn.thiepcuoi.common.security;

import org.junit.jupiter.api.Test;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class JwtSecretIsolationTest {
    @Test void tokenSignedByAnotherEnvironmentCannotAuthenticate() {
        var first=new JwtService("qa-environment-one-signing-key-for-this-test-only",60000);
        var second=new JwtService("qa-environment-two-signing-key-for-this-test-only",60000);
        UUID id=UUID.randomUUID();String token=first.generateToken(id,"qa@example.invalid","USER");
        assertTrue(first.validateToken(token));assertFalse(second.validateToken(token));assertEquals(id,first.extractUserId(token));
    }
}
