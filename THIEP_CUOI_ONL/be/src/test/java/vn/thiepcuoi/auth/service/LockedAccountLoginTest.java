package vn.thiepcuoi.auth.service;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import vn.thiepcuoi.auth.dto.LoginRequest;
import vn.thiepcuoi.auth.oauth.OAuthIdentityRepository;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class LockedAccountLoginTest {
    @Test void correctPasswordCannotMintTokenForLockedAccount() {
        var users = mock(UserRepository.class);
        var passwords = mock(PasswordEncoder.class);
        var jwt = mock(JwtService.class);
        var identities = mock(OAuthIdentityRepository.class);
        var account = new UserEntity(); account.setId(UUID.randomUUID()); account.setRole("USER");
        account.setAccountStatus("LOCKED"); account.setPasswordHash("test-password-hash");
        when(users.findByEmail("locked@example.invalid")).thenReturn(Optional.of(account));
        when(passwords.matches("correct-test-password", "test-password-hash")).thenReturn(true);
        var auth = new AuthService(users, passwords, jwt, identities);
        assertThrows(BusinessValidationException.class,
                () -> auth.login(new LoginRequest("locked@example.invalid", "correct-test-password")));
        verifyNoInteractions(jwt, identities);
    }
}
