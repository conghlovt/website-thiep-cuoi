package vn.thiepcuoi.auth.oauth;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.MapPropertySource;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextImpl;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import org.springframework.web.util.UriComponentsBuilder;
import vn.thiepcuoi.common.config.SecurityConfig;
import vn.thiepcuoi.common.security.JwtAuthenticationFilter;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;

class OAuthSecurityFlowTest {
    private AnnotationConfigWebApplicationContext context;
    private MockMvc mvc;

    @Configuration @EnableWebMvc @Import({SecurityConfig.class, OAuthSecurityConfig.class})
    static class TestConfig {
        @Bean OAuthClientRegistry clients(OAuthProperties properties) { return new OAuthClientRegistry(properties); }
        @Bean OAuthHandoff handoff() { return new OAuthHandoff(); }
        @Bean OAuthAccountService accounts() { return mock(OAuthAccountService.class); }
        @Bean OAuthLoginHandlers handlers(OAuthProperties properties, OAuthAccountService accounts, OAuthHandoff handoff) {
            return new OAuthLoginHandlers(properties, accounts, handoff);
        }
        @Bean JwtService jwt() { return mock(JwtService.class); }
        @Bean UserRepository users() { return mock(UserRepository.class); }
        @Bean JwtAuthenticationFilter jwtFilter(JwtService jwt, UserRepository users) { return new JwtAuthenticationFilter(jwt, users, org.mockito.Mockito.mock(vn.thiepcuoi.common.security.RevokedCustomerTokens.class)); }
        @Bean ProbeController probeController() { return new ProbeController(); }
    }
    @RestController static class ProbeController {
        @GetMapping("/api/private-oauth-test") public String privateApi() { return "authenticated"; }
    }

    @BeforeEach void setup() {
        context = new AnnotationConfigWebApplicationContext(); context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("oauth-test", Map.of(
                "app.cors.allowed-origins", "http://localhost:5183, https://lovea.example",
                "app.oauth.google.client-id", "test-google-client",
                "app.oauth.google.client-secret", "test-google-secret",
                "app.oauth.facebook.client-id", "removed-client",
                "app.oauth.facebook.client-secret", "removed-secret")));
        context.register(TestConfig.class); context.refresh();
        mvc = MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
    }
    @AfterEach void close() { if (context != null) context.close(); }

    private void authenticateBearer() {
        UUID id = UUID.randomUUID();
        UserEntity user = new UserEntity(); user.setId(id); user.setRole("USER");
        var jwt = context.getBean(JwtService.class);
        when(jwt.validateToken("valid-test-jwt")).thenReturn(true);
        when(jwt.extractUserId("valid-test-jwt")).thenReturn(id);
        when(context.getBean(UserRepository.class).findById(id)).thenReturn(Optional.of(user));
    }

    @Test void authorizationRedirectIncludesBoundStateNonceAndConfiguredCallback() throws Exception {
        var result = mvc.perform(get("/oauth2/authorization/google")).andReturn();
        assertEquals(302, result.getResponse().getStatus());
        var uri = UriComponentsBuilder.fromUriString(result.getResponse().getRedirectedUrl()).build();
        assertEquals("accounts.google.com", uri.getHost());
        assertFalse(uri.getQueryParams().getFirst("state").isBlank());
        assertFalse(uri.getQueryParams().getFirst("nonce").isBlank());
        assertEquals("code", uri.getQueryParams().getFirst("response_type"));
        assertEquals("http://localhost:5183/login/oauth2/code/google", URLDecoder.decode(uri.getQueryParams().getFirst("redirect_uri"), StandardCharsets.UTF_8));
        assertNotNull(result.getRequest().getSession(false));
    }

    @Test void wrongStateCannotReachAccountProvisioningOrTokenExchange() throws Exception {
        var start = mvc.perform(get("/oauth2/authorization/google")).andReturn();
        var session = (MockHttpSession) start.getRequest().getSession(false);
        var result = mvc.perform(get("/login/oauth2/code/google").session(session)
                .param("code", "untrusted-code").param("state", "wrong-state")).andReturn();
        assertEquals("http://localhost:5183/dang-nhap?oauth=error&reason=session_expired", result.getResponse().getRedirectedUrl());
        verifyNoInteractions(context.getBean(OAuthAccountService.class));
    }

    @Test void providerCancellationUsesFixedSafeCallback() throws Exception {
        var start = mvc.perform(get("/oauth2/authorization/google")).andReturn();
        String state = URLDecoder.decode(UriComponentsBuilder.fromUriString(start.getResponse().getRedirectedUrl()).build().getQueryParams().getFirst("state"), StandardCharsets.UTF_8);
        var result = mvc.perform(get("/login/oauth2/code/google")
                .session((MockHttpSession) start.getRequest().getSession(false))
                .param("error", "access_denied").param("error_description", "secret-upstream-text").param("state", state)).andReturn();
        assertEquals("http://localhost:5183/dang-nhap?oauth=error&reason=access_denied", result.getResponse().getRedirectedUrl());
        assertFalse(result.getResponse().getRedirectedUrl().contains("secret"));
        verifyNoInteractions(context.getBean(OAuthAccountService.class));
    }

    @Test void removedFacebookProviderRemainsUnavailableEvenWithLegacyConfiguration() throws Exception {
        var result = mvc.perform(get("/oauth2/authorization/facebook")).andReturn();
        assertEquals("http://localhost:5183/dang-nhap?oauth=error&reason=provider_unavailable", result.getResponse().getRedirectedUrl());
        assertNull(context.getBean(OAuthClientRegistry.class).findByRegistrationId("facebook"));
        verifyNoInteractions(context.getBean(OAuthAccountService.class));
    }

    @Test void removedFacebookCallbackCannotConsumeAnActiveGoogleAuthorization() throws Exception {
        var start = mvc.perform(get("/oauth2/authorization/google")).andReturn();
        String state = URLDecoder.decode(UriComponentsBuilder.fromUriString(start.getResponse().getRedirectedUrl())
                .build().getQueryParams().getFirst("state"), StandardCharsets.UTF_8);
        var result = mvc.perform(get("/login/oauth2/code/facebook")
                .session((MockHttpSession) start.getRequest().getSession(false))
                .param("code", "unused-code").param("state", state)).andReturn();
        assertEquals("http://localhost:5183/dang-nhap?oauth=error&reason=provider_unavailable", result.getResponse().getRedirectedUrl());
        verifyNoInteractions(context.getBean(OAuthAccountService.class));
    }

    @Test void oauthSessionDoesNotAuthenticateTheStatelessApiButBearerStillDoes() throws Exception {
        var session = new MockHttpSession();
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                new SecurityContextImpl(new UsernamePasswordAuthenticationToken("oauth-user", null, List.of())));
        assertEquals(401, mvc.perform(get("/api/private-oauth-test").session(session)).andReturn().getResponse().getStatus());
        authenticateBearer();
        assertEquals(200, mvc.perform(get("/api/private-oauth-test").header("Authorization", "Bearer valid-test-jwt"))
                .andReturn().getResponse().getStatus());
    }

    @Test void configuredHttpsOriginPassesCorsWhenProxyUsesAnHttpUpstreamHost() throws Exception {
        var preflight = mvc.perform(options("http://127.0.0.1:8093/api/v1/auth/oauth/exchange")
                .header("Origin", "https://lovea.example")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type")).andReturn();
        assertEquals(200, preflight.getResponse().getStatus());
        assertEquals("https://lovea.example", preflight.getResponse().getHeader("Access-Control-Allow-Origin"));
        assertEquals("true", preflight.getResponse().getHeader("Access-Control-Allow-Credentials"));
        assertTrue(preflight.getResponse().getHeader("Access-Control-Allow-Methods").contains("POST"));

        authenticateBearer();
        var response = mvc.perform(get("http://127.0.0.1:8093/api/private-oauth-test")
                .header("Origin", "https://lovea.example")
                .header("Authorization", "Bearer valid-test-jwt")).andReturn().getResponse();
        assertEquals(200, response.getStatus());
        assertEquals("authenticated", response.getContentAsString());
        assertEquals("https://lovea.example", response.getHeader("Access-Control-Allow-Origin"));
    }

    @Test void unconfiguredExternalOriginCannotPassOAuthExchangePreflight() throws Exception {
        var response = mvc.perform(options("http://127.0.0.1:8093/api/v1/auth/oauth/exchange")
                .header("Origin", "https://unconfigured.example")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type")).andReturn().getResponse();
        assertEquals(403, response.getStatus());
        assertNull(response.getHeader("Access-Control-Allow-Origin"));
        verifyNoInteractions(context.getBean(OAuthAccountService.class));
    }

    @Test void unconfiguredLocalPortCannotPassCors() throws Exception {
        var response = mvc.perform(options("http://127.0.0.1:8093/api/v1/auth/oauth/exchange")
                .header("Origin", "http://localhost:6300")
                .header("Access-Control-Request-Method", "POST")).andReturn().getResponse();
        assertEquals(403, response.getStatus());
        assertNull(response.getHeader("Access-Control-Allow-Origin"));
    }
}
