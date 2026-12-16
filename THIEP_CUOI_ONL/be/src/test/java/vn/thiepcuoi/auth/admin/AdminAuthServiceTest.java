package vn.thiepcuoi.auth.admin;

import org.junit.jupiter.api.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.Instant;
import java.util.*;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class AdminAuthServiceTest {
    private final AdminAuthRepository repository=mock(AdminAuthRepository.class);
    private final AdminAuditService audit=mock(AdminAuditService.class);
    private final PasswordEncoder passwords=mock(PasswordEncoder.class);
    private final AdminCrypto crypto=new AdminCrypto(Base64.getEncoder().encodeToString(new byte[32]));
    private final AdminRateLimiter limiter=new AdminRateLimiter();
    private final UUID user=UUID.randomUUID(),id=UUID.randomUUID();
    private final String token=AdminCrypto.token();
    private AdminAuthService service;
    @BeforeEach void setup() { when(passwords.encode(anyString())).thenReturn("timing-hash"); service=new AdminAuthService(repository,crypto,limiter,audit,passwords); }
    private AdminAuthRepository.Session session(String state,boolean active,String role) {
        Instant now=Instant.now(); return new AdminAuthRepository.Session(id,user,state,now.minusSeconds(5),now,now.plusSeconds(300),null,new AdminAuthRepository.Account(user,"owner@example.invalid","Owner","hash",role,active?"ACTIVE":"LOCKED"));
    }
    private void pending() { when(repository.session(AdminCrypto.hash(token),true)).thenReturn(Optional.of(session("PENDING",true,"OWNER"))); }
    @Test void customerOrLockedCredentialsCannotCreateOwnerSession() {
        when(passwords.matches("password","hash")).thenReturn(true);
        for(var account:List.of(session("PENDING",true,"USER").account(),session("PENDING",false,"OWNER").account())) {
            when(repository.accountByEmail("owner@example.invalid")).thenReturn(Optional.of(account));
            assertEquals(401,assertThrows(AdminAuthFailure.class,()->service.login("OWNER@example.invalid","password","ip",null)).status());
        }
        verify(repository,never()).createSession(any(),any(),any(),any(),any()); verify(audit,times(2)).failure(user,"LOGIN_FAILURE");
    }
    @Test void verifiedPasswordCreatesOnlyPendingHashedSession() {
        when(repository.accountByEmail("owner@example.invalid")).thenReturn(Optional.of(session("PENDING",true,"OWNER").account())); when(passwords.matches("password","hash")).thenReturn(true);
        var issued=service.login(" OWNER@example.invalid ","password","ip",null);
        assertEquals("MFA_SETUP_REQUIRED",issued.session().state()); assertEquals(AdminCrypto.csrf(issued.token()),issued.session().csrfToken());
        verify(repository).createSession(any(),eq(user),eq(AdminCrypto.hash(issued.token())),any(),any());
    }
    @Test void missingOrAmbiguousIdentityHasGenericCredentialFailure() {
        when(repository.accountByEmail("owner@example.invalid")).thenReturn(Optional.empty());
        var failure=assertThrows(AdminAuthFailure.class,()->service.login("OWNER@example.invalid","password","ip",null));
        assertEquals(401,failure.status());
        verify(audit).failure(null,"LOGIN_FAILURE");
        verify(repository,never()).createSession(any(),any(),any(),any(),any());
    }
    @Test void activationRotatesCookieAndReturnsRecoveryCodesOnlyOnce() {
        pending(); String secret=AdminCrypto.secret(); long step=Instant.now().getEpochSecond()/30;
        when(repository.mfa(user,true)).thenReturn(Optional.of(new AdminAuthRepository.Mfa(user,crypto.encrypt(user,secret),false,-1,id)));
        var issued=service.verify(token,AdminCrypto.totp(secret,step),false);
        assertEquals("AUTHENTICATED",issued.session().state()); assertNotEquals(token,issued.token()); assertEquals(10,issued.recoveryCodes().size());
        verify(repository).activate(eq(id),eq(AdminCrypto.hash(issued.token())),any(),any()); verify(repository,times(10)).recovery(eq(user),anyString(),any()); verify(repository).acceptStep(user,step);
        when(repository.mfa(user,true)).thenReturn(Optional.of(new AdminAuthRepository.Mfa(user,crypto.encrypt(user,secret),true,step,null)));
        assertEquals(401,assertThrows(AdminAuthFailure.class,()->service.verify(token,AdminCrypto.totp(secret,step),false)).status());
    }
    @Test void recoveryRequiresEnabledMfaAndAtomicUnconsumedHash() {
        pending(); when(repository.mfa(user,true)).thenReturn(Optional.of(new AdminAuthRepository.Mfa(user,"encrypted",true,1,null)));
        when(repository.consumeRecovery(eq(user),eq(AdminCrypto.recoveryHash(user,"test-code")),any())).thenReturn(true,false);
        assertTrue(service.verify(token,"test-code",true).recoveryCodes().isEmpty());
        assertEquals(401,assertThrows(AdminAuthFailure.class,()->service.verify(token,"test-code",true)).status());
        verify(audit).failure(user,"RECOVERY_FAILURE");
    }
    @Test void pendingCannotOverwriteEnabledCredentialOrUseAnotherEnrollment() {
        pending(); when(repository.mfa(user,true)).thenReturn(Optional.of(new AdminAuthRepository.Mfa(user,"encrypted",true,1,null)));
        assertEquals(409,assertThrows(AdminAuthFailure.class,()->service.enroll(token)).status());
        when(repository.mfa(user,true)).thenReturn(Optional.of(new AdminAuthRepository.Mfa(user,"encrypted",false,-1,UUID.randomUUID())));
        assertEquals(409,assertThrows(AdminAuthFailure.class,()->service.verify(token,"123456",false)).status());
        verify(repository,never()).acceptStep(any(),anyLong());
    }
    @Test void currentRoleLockDeletionAndExpiryInvalidateSession() {
        for(var s:List.of(session("AUTHENTICATED",false,"OWNER"),session("AUTHENTICATED",true,"USER"))) {
            when(repository.session(AdminCrypto.hash(token),false)).thenReturn(Optional.of(s)); assertTrue(service.context(token).isEmpty());
        }
        var original=session("AUTHENTICATED",true,"OWNER");
        when(repository.session(AdminCrypto.hash(token),false)).thenReturn(Optional.of(new AdminAuthRepository.Session(id,user,"AUTHENTICATED",Instant.now().minusSeconds(500),Instant.now(),Instant.now().minusSeconds(1),null,original.account())));
        assertTrue(service.context(token).isEmpty()); when(repository.session(AdminCrypto.hash(token),false)).thenReturn(Optional.empty()); assertTrue(service.context(token).isEmpty());
        assertTrue(service.context("not-a-session").isEmpty()); verify(repository,never()).seen(any(),any());
    }
    @Test void logoutAllRequiresActiveSecondFactorSession() {
        when(repository.session(AdminCrypto.hash(token),false)).thenReturn(Optional.of(session("PENDING",true,"OWNER")));
        assertEquals(401,assertThrows(AdminAuthFailure.class,()->service.logout(token,true)).status());
        when(repository.session(AdminCrypto.hash(token),false)).thenReturn(Optional.of(session("AUTHENTICATED",true,"OWNER")));
        when(repository.mfa(user,false)).thenReturn(Optional.of(new AdminAuthRepository.Mfa(user,"encrypted",true,1,null)));
        service.logout(token,true); verify(repository).revokeAll(eq(user),any()); verify(repository).audit(user,"LOGOUT_ALL","SUCCESS");
        verify(repository,never()).session(anyString(),eq(true));
    }
}
