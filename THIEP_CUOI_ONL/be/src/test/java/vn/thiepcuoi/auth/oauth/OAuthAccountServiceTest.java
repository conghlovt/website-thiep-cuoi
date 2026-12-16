package vn.thiepcuoi.auth.oauth;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import vn.thiepcuoi.auth.service.AuthService;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OAuthAccountServiceTest {
    private final OAuthIdentityRepository identities = mock(OAuthIdentityRepository.class);
    private final UserRepository users = mock(UserRepository.class);
    private final PasswordEncoder passwords = mock(PasswordEncoder.class);
    private final OAuthAccountService service = new OAuthAccountService(identities, users, passwords, mock(JwtService.class), mock(AuthService.class));

    @Test void completionCannotMintTokenForLockedDeletedOrInactiveRoleAccount() {
        var jwt = mock(JwtService.class);
        var auth = mock(AuthService.class);
        var completion = new OAuthAccountService(identities, users, passwords, jwt, auth);
        var id = UUID.randomUUID();
        var account = new UserEntity(); account.setId(id); account.setRole("USER"); account.setAccountStatus("LOCKED");
        when(users.findById(id)).thenReturn(Optional.of(account));
        assertEquals("session_expired", assertThrows(OAuth2AuthenticationException.class,
                () -> completion.complete(id)).getError().getErrorCode());
        account.setAccountStatus("ACTIVE"); account.setRole("ADMIN");
        assertThrows(OAuth2AuthenticationException.class, () -> completion.complete(id));
        when(users.findById(id)).thenReturn(Optional.empty());
        assertThrows(OAuth2AuthenticationException.class, () -> completion.complete(id));
        verifyNoInteractions(jwt, auth);
    }

    @Test void completionMintsTokenOnlyForTheCurrentActiveCustomer() {
        var jwt = mock(JwtService.class);
        var auth = mock(AuthService.class);
        var completion = new OAuthAccountService(identities, users, passwords, jwt, auth);
        var id = UUID.randomUUID();
        var account = new UserEntity(); account.setId(id); account.setEmail("active@example.invalid"); account.setRole("USER");
        when(users.findById(id)).thenReturn(Optional.of(account));
        completion.complete(id);
        verify(jwt).generateToken(id, "active@example.invalid", "USER");
        verify(auth).toUserResponse(account);
    }

    private OidcUser google(String subject, String email, boolean verified) {
        var principal = mock(OidcUser.class);
        when(principal.getSubject()).thenReturn(subject); when(principal.getEmailVerified()).thenReturn(verified);
        when(principal.getAttribute("email")).thenReturn(email); when(principal.getAttribute("name")).thenReturn("Khách Lovea");
        return principal;
    }

    @Test void repeatedSubjectKeepsExistingIdentityEvenWhenEmailChanges() {
        var id = UUID.randomUUID();
        when(identities.findByProviderAndSubject("google", "stable-subject")).thenReturn(Optional.of(new OAuthIdentity("google", "stable-subject", id)));
        assertEquals(id, service.resolveUser("google", google("stable-subject", "changed@example.test", true)));
        verifyNoInteractions(users, passwords); verify(identities, never()).saveAndFlush(any());
    }

    @Test void existingEmailCannotTakeOverAnUnlinkedAccount() {
        when(users.existsByEmail("existing@example.test")).thenReturn(true);
        var error = assertThrows(OAuth2AuthenticationException.class, () -> service.resolveUser("google", google("new-subject", "existing@example.test", true)));
        assertEquals("email_conflict", error.getError().getErrorCode());
        verify(users, never()).saveAndFlush(any()); verify(identities, never()).saveAndFlush(any());
    }

    @Test void unverifiedGoogleEmailCannotCreateAnAccount() {
        var error = assertThrows(OAuth2AuthenticationException.class, () -> service.resolveUser("google", google("sub", "person@example.test", false)));
        assertEquals("email_unverified", error.getError().getErrorCode()); verifyNoInteractions(users, passwords);
    }

    @Test void removedFacebookProviderCannotResolveOrCreateAnyAccount() {
        var principal = new DefaultOAuth2User(List.of(new SimpleGrantedAuthority("USER")),
                Map.of("id", "fb-subject", "name", "Lovea", "email", "person@example.test"), "id");
        var error = assertThrows(OAuth2AuthenticationException.class, () -> service.resolveUser("facebook", principal));
        assertEquals("oauth_failed", error.getError().getErrorCode()); verifyNoInteractions(identities, users, passwords);
    }

    @Test void googleRequiresAnOidcPrincipalBeforeResolvingAnAccount() {
        var principal = new DefaultOAuth2User(List.of(new SimpleGrantedAuthority("USER")),
                Map.of("id", "unverified-subject", "email", "person@example.test"), "id");
        var error = assertThrows(OAuth2AuthenticationException.class, () -> service.resolveUser("google", principal));
        assertEquals("oauth_failed", error.getError().getErrorCode()); verifyNoInteractions(identities, users, passwords);
    }

    @Test void newVerifiedIdentityCreatesFreeUserAndProviderMappingTogether() {
        var id = UUID.randomUUID(); when(passwords.encode(any())).thenReturn("unusable-random-hash");
        when(users.saveAndFlush(any())).thenAnswer(invocation -> { UserEntity user = invocation.getArgument(0); user.setId(id); return user; });
        assertEquals(id, service.resolveUser("google", google("new-sub", " User@Example.Test ", true)));
        verify(users).saveAndFlush(argThat(user -> user.getEmail().equals("user@example.test") && user.getRole().equals("USER") && user.getPlanTier().equals("FREE") && user.getPasswordHash().equals("unusable-random-hash")));
        verify(identities).saveAndFlush(argThat(identity -> identity.getUserId().equals(id) && identity.getSubject().equals("new-sub") && identity.getProvider().equals("google")));
    }

    @Test void generatedUnusablePasswordIsAcceptedByTheRealBcryptEncoder() {
        var encoder = new BCryptPasswordEncoder(4);
        var realPasswordService = new OAuthAccountService(identities, users, encoder, mock(JwtService.class), mock(AuthService.class));
        when(users.saveAndFlush(any())).thenAnswer(invocation -> { UserEntity user = invocation.getArgument(0); user.setId(UUID.randomUUID()); return user; });
        assertNotNull(realPasswordService.resolveUser("google", google("bcrypt-sub", "bcrypt@example.test", true)));
        verify(users).saveAndFlush(argThat(user -> user.getPasswordHash().length() == 60 && !encoder.matches("bcrypt@example.test", user.getPasswordHash())));
    }

    @Test void verifiedGooglePhotoIsSavedWithTheNewAccount() {
        var photo = "https://lh3.googleusercontent.com/a/profile-photo=s96-c";
        var principal = google("photo-sub", "photo@example.test", true);
        when(principal.getAttribute("picture")).thenReturn(photo);
        when(users.saveAndFlush(any())).thenAnswer(invocation -> { UserEntity user = invocation.getArgument(0); user.setId(UUID.randomUUID()); return user; });
        assertNotNull(service.resolveUser("google", principal));
        verify(users).saveAndFlush(argThat(user -> photo.equals(user.getAvatarUrl())));
    }

    @Test void actualSpringOidcUserMergesThePhotoFromUserInfoAndPersistsIt() {
        var now = Instant.now();
        var token = new OidcIdToken("synthetic-test-token", now, now.plusSeconds(60), Map.of("sub", "real-principal"));
        var userInfo = new OidcUserInfo(Map.of("sub", "real-principal", "email", "profile@example.test", "email_verified", true,
                "name", "QA profile", "picture", "https://lh3.googleusercontent.com/a/qa-photo=s96-c"));
        var principal = new DefaultOidcUser(List.of(new SimpleGrantedAuthority("USER")), token, userInfo);
        when(users.saveAndFlush(any())).thenAnswer(invocation -> { UserEntity user = invocation.getArgument(0); user.setId(UUID.randomUUID()); return user; });
        assertNotNull(service.resolveUser("google", principal));
        verify(users).saveAndFlush(argThat(user -> "https://lh3.googleusercontent.com/a/qa-photo=s96-c".equals(user.getAvatarUrl())));
    }

    @Test void invalidOrNonGooglePhotosDoNotBlockAccountCreation() {
        var rejected = List.of(
                "http://lh3.googleusercontent.com/a/photo",
                "https://googleusercontent.com.example.test/a/photo",
                "https://example.test/a/photo",
                "https://user@lh3.googleusercontent.com/a/photo",
                "https://lh3.googleusercontent.com:8443/a/photo",
                "https://lh3.googleusercontent.com/a/photo#fragment",
                "data:image/svg+xml,invalid",
                "not a URL",
                "https://lh3.googleusercontent.com/" + "x".repeat(2048));
        when(users.saveAndFlush(any())).thenAnswer(invocation -> { UserEntity user = invocation.getArgument(0); user.setId(UUID.randomUUID()); return user; });
        for (var photo : rejected) {
            var principal = google("safe-sub", "safe@example.test", true);
            when(principal.getAttribute("picture")).thenReturn(photo);
            assertNotNull(service.resolveUser("google", principal));
        }
        verify(users, times(rejected.size())).saveAndFlush(argThat(user -> user.getAvatarUrl() == null));
    }

    @Test void nonStringPhotoMetadataIsIgnored() {
        var principal = google("typed-sub", "typed@example.test", true);
        when(principal.getAttribute("picture")).thenReturn(Map.of("url", "https://lh3.googleusercontent.com/a/photo"));
        when(users.saveAndFlush(any())).thenAnswer(invocation -> { UserEntity user = invocation.getArgument(0); user.setId(UUID.randomUUID()); return user; });
        assertNotNull(service.resolveUser("google", principal));
        verify(users).saveAndFlush(argThat(user -> user.getAvatarUrl() == null));
    }

    @Test void repeatedGoogleLoginRefreshesOnlyThePhotoForTheExistingSubject() {
        UUID id = UUID.randomUUID();
        var user = new UserEntity(); user.setId(id); user.setAvatarUrl("https://lh3.googleusercontent.com/a/old");
        user.setEmail("original@example.test"); user.setFullName("Tên người dùng"); user.setPlanTier("PREMIUM");
        when(identities.findByProviderAndSubject("google", "existing-photo")).thenReturn(Optional.of(new OAuthIdentity("google", "existing-photo", id)));
        when(users.findById(id)).thenReturn(Optional.of(user));
        var principal = google("existing-photo", "changed@example.test", true);
        when(principal.getAttribute("picture")).thenReturn("https://lh3.googleusercontent.com/a/new");
        assertEquals(id, service.resolveUser("google", principal));
        assertEquals("https://lh3.googleusercontent.com/a/new", user.getAvatarUrl());
        assertEquals("original@example.test", user.getEmail()); assertEquals("Tên người dùng", user.getFullName()); assertEquals("PREMIUM", user.getPlanTier());
        verify(users).save(user); verify(users, never()).saveAndFlush(any()); verifyNoInteractions(passwords);
    }

    @Test void rejectedPhotoOnRepeatedLoginDoesNotClearExistingAccountPhoto() {
        UUID id = UUID.randomUUID();
        when(identities.findByProviderAndSubject("google", "existing-photo")).thenReturn(Optional.of(new OAuthIdentity("google", "existing-photo", id)));
        var principal = google("existing-photo", "existing@example.test", true);
        when(principal.getAttribute("picture")).thenReturn("javascript:invalid");
        assertEquals(id, service.resolveUser("google", principal));
        verifyNoInteractions(users, passwords);
    }

    @Test void unchangedPhotoDoesNotIssueAnAccountWrite() {
        UUID id = UUID.randomUUID();
        var user = new UserEntity(); user.setId(id); user.setAvatarUrl("https://lh3.googleusercontent.com/a/same");
        when(identities.findByProviderAndSubject("google", "existing-photo")).thenReturn(Optional.of(new OAuthIdentity("google", "existing-photo", id)));
        when(users.findById(id)).thenReturn(Optional.of(user));
        var principal = google("existing-photo", "existing@example.test", true);
        when(principal.getAttribute("picture")).thenReturn(user.getAvatarUrl());
        assertEquals(id, service.resolveUser("google", principal));
        verify(users, never()).save(any()); verifyNoInteractions(passwords);
    }
}
