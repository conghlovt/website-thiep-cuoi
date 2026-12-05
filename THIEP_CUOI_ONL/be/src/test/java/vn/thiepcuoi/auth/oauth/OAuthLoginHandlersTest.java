package vn.thiepcuoi.auth.oauth;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OAuthLoginHandlersTest {
    private final OAuthProperties properties = new OAuthProperties(null, null, null);
    private final OAuthAccountService accounts = mock(OAuthAccountService.class);
    private final OAuthHandoff handoff = new OAuthHandoff();
    private final OAuthLoginHandlers handlers = new OAuthLoginHandlers(properties, accounts, handoff);

    @Test void successRedirectHasNoCredentialAndStoresOnlyPendingIdentity() throws Exception {
        var request = new MockHttpServletRequest(); var response = new MockHttpServletResponse();
        var principal = mock(OAuth2User.class); var id = UUID.randomUUID();
        when(accounts.resolveUser("google", principal)).thenReturn(id);
        handlers.onAuthenticationSuccess(request, response, new OAuth2AuthenticationToken(principal, List.of(), "google"));
        assertEquals("http://localhost:5183/dang-nhap?oauth=success", response.getRedirectedUrl());
        assertEquals(id, handoff.consume(request)); verify(accounts, never()).complete(any());
        assertEquals("no-referrer", response.getHeader("Referrer-Policy"));
    }

    @Test void upstreamMessageCannotBecomeRedirectOrExposeTokens() throws Exception {
        var response = new MockHttpServletResponse();
        handlers.onAuthenticationFailure(new MockHttpServletRequest(), response,
                new OAuth2AuthenticationException(new OAuth2Error("untrusted&token=secret", "raw provider secret", null)));
        assertEquals("http://localhost:5183/dang-nhap?oauth=error&reason=oauth_failed", response.getRedirectedUrl());
        assertFalse(response.getRedirectedUrl().contains("secret"));
    }

    @Test void deniedConsentAndMissingStateUseFiniteActionableReasons() {
        assertEquals("access_denied", OAuthLoginHandlers.reason(new OAuth2AuthenticationException(new OAuth2Error("access_denied"))));
        assertEquals("session_expired", OAuthLoginHandlers.reason(new OAuth2AuthenticationException(new OAuth2Error("authorization_request_not_found"))));
        assertEquals("session_expired", OAuthLoginHandlers.reason(new OAuth2AuthenticationException(new OAuth2Error("invalid_state_parameter"))));
    }
}
