package vn.thiepcuoi.auth.admin;

import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class AdminCryptoTest {
    private static final String KEY=Base64.getEncoder().encodeToString(new byte[32]);
    @Test void publishedRfc6238Sha1VectorAndReplayWindow() {
        String secret="GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
        assertEquals("287082",AdminCrypto.totp(secret,1));
        assertEquals(1,AdminCrypto.matchingStep(secret,"287082",Instant.ofEpochSecond(59),-1));
        assertEquals(-1,AdminCrypto.matchingStep(secret,"287082",Instant.ofEpochSecond(59),1));
        assertEquals(1,AdminCrypto.matchingStep(secret,"287082",Instant.ofEpochSecond(60),-1));
        assertEquals(-1,AdminCrypto.matchingStep(secret,"287082",Instant.ofEpochSecond(90),-1));
        for(String invalid:List.of("", " 287082", "28708", "abcdef")) assertEquals(-1,AdminCrypto.matchingStep(secret,invalid,Instant.ofEpochSecond(59),-1));
    }
    @Test void encryptedCredentialsRequireKeyAndCorrectAccountAndUniqueNonce() {
        var crypto=new AdminCrypto(KEY); UUID user=UUID.randomUUID(); String secret=AdminCrypto.secret();
        String first=crypto.encrypt(user,secret),second=crypto.encrypt(user,secret);
        assertNotEquals(first,second); assertFalse(first.contains(secret)); assertEquals(secret,crypto.decrypt(user,first));
        assertEquals(503,assertThrows(AdminAuthFailure.class,()->crypto.decrypt(UUID.randomUUID(),first)).status());
        byte[] other=new byte[32]; Arrays.fill(other,(byte)1);
        assertEquals(503,assertThrows(AdminAuthFailure.class,()->new AdminCrypto(Base64.getEncoder().encodeToString(other)).decrypt(user,first)).status());
        assertThrows(AdminAuthFailure.class,()->crypto.decrypt(user,first.substring(0,first.length()-3)+"AAA"));
    }
    @Test void missingOrInvalidConfigurationHasNoFallback() {
        for(String key:List.of("", "notbase64",Base64.getEncoder().encodeToString(new byte[16]))) assertEquals(503,assertThrows(AdminAuthFailure.class,()->new AdminCrypto(key).requireConfigured()).status());
    }
    @Test void randomSessionsAndOneUseRecoveryMaterialAreDomainBound() {
        String token=AdminCrypto.token(); assertTrue(token.matches("[A-Za-z0-9_-]{43}"));
        assertNotEquals(token,AdminCrypto.token()); assertEquals(64,AdminCrypto.hash(token).length());
        assertNotEquals(AdminCrypto.hash(token),AdminCrypto.csrf(token));
        assertTrue(AdminCrypto.same(AdminCrypto.csrf(token),AdminCrypto.csrf(token))); assertFalse(AdminCrypto.same(null,null));
        UUID user=UUID.randomUUID(); String code=AdminCrypto.recoveryCode();
        assertEquals(AdminCrypto.recoveryHash(user,code),AdminCrypto.recoveryHash(user,code.toLowerCase(Locale.ROOT).replace("-","")));
        assertNotEquals(AdminCrypto.recoveryHash(user,code),AdminCrypto.recoveryHash(UUID.randomUUID(),code));
        assertFalse(AdminCrypto.recoveryHash(user,code).contains(code));
    }
    @Test void rateWindowsExpireAndDoNotRetainUnboundedIdentityKeys() {
        var limiter=new AdminRateLimiter(); Instant now=Instant.parse("2026-12-07T00:00:00Z");
        limiter.take("email:test",2,60,now); limiter.take("email:test",2,60,now);
        var failure=assertThrows(AdminAuthFailure.class,()->limiter.take("email:test",2,60,now));
        assertEquals(429,failure.status()); assertEquals(60,failure.retryAfter());
        limiter.take("email:test",2,60,now.plusSeconds(60)); limiter.clear("email:test"); limiter.take("email:test",1,60,now.plusSeconds(61));
        var bounded=new AdminRateLimiter(); for(int i=0;i<4096;i++) bounded.take("id:"+i,2,60,now);
        assertEquals(429,assertThrows(AdminAuthFailure.class,()->bounded.take("new",2,60,now)).status());
        bounded.take("new",2,60,now.plusSeconds(60));
    }
}
