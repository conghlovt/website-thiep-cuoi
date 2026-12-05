package vn.thiepcuoi.auth.oauth;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;

@Component
public class OAuthLoginHandlers implements AuthenticationSuccessHandler, AuthenticationFailureHandler {
    private static final Set<String> REASONS = Set.of("access_denied", "provider_unavailable",
            "email_required", "email_unverified", "email_conflict", "session_expired", "oauth_failed");
    private final OAuthProperties properties;
    private final OAuthAccountService accounts;
    private final OAuthHandoff handoff;

    public OAuthLoginHandlers(OAuthProperties properties, OAuthAccountService accounts, OAuthHandoff handoff) {
        this.properties = properties; this.accounts = accounts; this.handoff = handoff;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        try {
            if (!(authentication instanceof OAuth2AuthenticationToken oauth)) throw OAuthAccountService.error("oauth_failed");
            var userId = accounts.resolveUser(oauth.getAuthorizedClientRegistrationId(), oauth.getPrincipal());
            // Session fixation protection has rotated the id before this handler.
            handoff.stage(request, userId);
            noStore(response);
            response.sendRedirect(properties.successUrl());
        } catch (Exception failure) {
            // Never serialize upstream messages, claims, codes, or tokens into URLs.
            fail(request, response, reason(failure));
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
            AuthenticationException exception) throws IOException {
        fail(request, response, reason(exception));
    }

    void fail(HttpServletRequest request, HttpServletResponse response, String reason) throws IOException {
        handoff.clear(request);
        var session = request.getSession(false);
        if (session != null) { try { session.invalidate(); } catch (IllegalStateException ignored) { } }
        SecurityContextHolder.clearContext();
        noStore(response);
        response.sendRedirect(properties.failureUrl(REASONS.contains(reason) ? reason : "oauth_failed"));
    }

    static String reason(Exception failure) {
        if (failure instanceof OAuth2AuthenticationException oauth) {
            String code = oauth.getError().getErrorCode();
            if (REASONS.contains(code)) return code;
            if ("authorization_request_not_found".equals(code) || "invalid_state_parameter".equals(code)) return "session_expired";
        }
        return "oauth_failed";
    }

    private static void noStore(HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("Pragma", "no-cache");
        response.setHeader("Referrer-Policy", "no-referrer");
    }
}
