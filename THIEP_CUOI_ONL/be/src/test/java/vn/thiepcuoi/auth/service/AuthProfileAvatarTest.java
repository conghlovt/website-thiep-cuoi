package vn.thiepcuoi.auth.service;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.auth.oauth.OAuthIdentityRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthProfileAvatarTest {
    @Test void currentUserIncludesPersistedAvatarAndSupportsExistingEmailAccountsWithoutOne() {
        UserRepository users = mock(UserRepository.class);
        var identities = mock(OAuthIdentityRepository.class);
        var service = new AuthService(users, mock(PasswordEncoder.class), mock(JwtService.class), identities);
        UUID id = UUID.randomUUID();
        UserEntity user = new UserEntity(); user.setId(id); user.setEmail("profile@example.test"); user.setFullName("Khách Lovea");
        when(users.findById(id)).thenReturn(Optional.of(user));
        assertNull(service.getCurrentUser(id).avatarUrl());
        assertFalse(service.getCurrentUser(id).googleLinked());
        user.setAvatarUrl("https://lh3.googleusercontent.com/a/profile");
        var response = service.getCurrentUser(id);
        assertEquals(user.getAvatarUrl(), response.avatarUrl());
        assertEquals(user.getEmail(), response.email()); assertEquals(id, response.id());
        verify(users, never()).save(any());
    }

    @Test void existingGoogleIdentityWithoutAnAvatarStillExposesTheRefreshCapability() {
        UserRepository users = mock(UserRepository.class);
        var identities = mock(OAuthIdentityRepository.class);
        var service = new AuthService(users, mock(PasswordEncoder.class), mock(JwtService.class), identities);
        UUID id = UUID.randomUUID();
        var user = new UserEntity(); user.setId(id); user.setEmail("profile@example.test");
        when(users.findById(id)).thenReturn(Optional.of(user));
        when(identities.existsByUserIdAndProvider(id, "google")).thenReturn(true);
        var profile = service.getCurrentUser(id);
        assertTrue(profile.googleLinked());
        assertNull(profile.avatarUrl());
        verify(users, never()).save(any());
    }

    @Test void aStoredPhotoDoesNotFalselyMarkAnEmailOnlyAccountAsGoogleLinked() {
        UserRepository users = mock(UserRepository.class);
        var identities = mock(OAuthIdentityRepository.class);
        var service = new AuthService(users, mock(PasswordEncoder.class), mock(JwtService.class), identities);
        UUID id = UUID.randomUUID();
        var user = new UserEntity(); user.setId(id); user.setAvatarUrl("https://lh3.googleusercontent.com/a/profile");
        when(users.findById(id)).thenReturn(Optional.of(user));
        assertFalse(service.getCurrentUser(id).googleLinked());
        verify(identities).existsByUserIdAndProvider(id, "google");
    }
}
