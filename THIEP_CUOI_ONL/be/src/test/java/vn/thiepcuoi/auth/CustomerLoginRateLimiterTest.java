package vn.thiepcuoi.auth;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import vn.thiepcuoi.auth.controller.AuthController;
import vn.thiepcuoi.auth.dto.LoginRequest;
import vn.thiepcuoi.auth.service.AuthService;
import vn.thiepcuoi.auth.service.CustomerLoginRateLimiter;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.common.security.RevokedCustomerTokens;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class CustomerLoginRateLimiterTest {
    @Test void tooManyAttemptsNeverReachPasswordVerification() {
        var auth = mock(AuthService.class);
        var limiter = mock(CustomerLoginRateLimiter.class);
        var request = mock(HttpServletRequest.class);
        when(request.getRemoteAddr()).thenReturn("127.0.0.1");
        when(limiter.allow("user@example.test", "127.0.0.1")).thenReturn(false);
        var result = new AuthController(auth, limiter, mock(JwtService.class), mock(RevokedCustomerTokens.class)).login(new LoginRequest("user@example.test", "wrong"), request);
        assertEquals(429, result.getStatusCode().value());
        assertEquals("900", result.getHeaders().getFirst("Retry-After"));
        verifyNoInteractions(auth);
    }

    @Test void exhaustedIpDoesNotAllocateAccountBucket() {
        var jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject(anyString(), eq(Integer.class), any(Object.class))).thenReturn(31);
        var limiter = new CustomerLoginRateLimiter(jdbc);
        assertFalse(limiter.allow("user@example.test", "127.0.0.1"));
        verify(jdbc, times(1)).queryForObject(anyString(), eq(Integer.class), any(Object.class));
    }
}
