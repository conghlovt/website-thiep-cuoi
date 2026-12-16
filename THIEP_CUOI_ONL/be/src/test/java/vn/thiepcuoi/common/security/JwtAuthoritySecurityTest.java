package vn.thiepcuoi.common.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.MapPropertySource;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import vn.thiepcuoi.common.config.SecurityConfig;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class JwtAuthoritySecurityTest {
    private static final String KEY = "authority-security-test-only-signing-key-do-not-use-in-production";
    private AnnotationConfigWebApplicationContext context;
    private MockMvc mvc;
    private UserRepository users;
    private JwtService jwt;

    @Configuration @EnableWebMvc @Import(SecurityConfig.class)
    static class TestConfig {
        @Bean UserRepository users() { return mock(UserRepository.class); }
        @Bean JwtService jwt() { return new JwtService(KEY, 60000); }
        @Bean RevokedCustomerTokens revokedTokens() { return mock(RevokedCustomerTokens.class); }
        @Bean JwtAuthenticationFilter jwtFilter(JwtService jwt, UserRepository users, RevokedCustomerTokens revokedTokens) {
            return new JwtAuthenticationFilter(jwt, users, revokedTokens);
        }
        @Bean ProbeController probe() { return new ProbeController(); }
    }

    @RestController
    public static class ProbeController {
        @GetMapping("/api/v1/admin/probe") public String admin() { return "owner-data"; }
        @GetMapping("/api/v1/private/probe") public String customer() { return "customer-data"; }
        @GetMapping("/api/v1/private/owner-method") @PreAuthorize("hasRole('OWNER')")
        public String ownerMethod() { return "method-authorized"; }
        @PostMapping({"/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/oauth/exchange", "/api/v1/guest-responses"})
        public String publicEntry() { return "public-entry"; }
        @GetMapping("/api/v1/auth/oauth/providers") public String providers() { return "public-providers"; }
        @GetMapping({"/api/v1/auth/me", "/api/v1/auth/future-private", "/api/v1/guest-responses/future-private"})
        public String futurePrivate() { return "private-data"; }
    }

    @BeforeEach void setup() {
        context = new AnnotationConfigWebApplicationContext();
        context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("authority-test",
                Map.of("app.cors.allowed-origins", "https://control.lovea.example, http://localhost:5184")));
        context.register(TestConfig.class); context.refresh();
        mvc = MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
        users = context.getBean(UserRepository.class); jwt = context.getBean(JwtService.class);
    }

    @AfterEach void close() { if (context != null) context.close(); }

    private UserEntity account(String role) {
        var user = new UserEntity(); user.setId(UUID.randomUUID()); user.setRole(role);
        when(users.findById(user.getId())).thenReturn(Optional.of(user));
        return user;
    }

    private int status(String path, String token) throws Exception {
        return mvc.perform(get(path).header("Authorization", "Bearer " + token)).andReturn().getResponse().getStatus();
    }

    @Test void anonymousAdminReadIsDeniedBeforeLoadingAccounts() throws Exception {
        assertEquals(401, mvc.perform(get("/api/v1/admin/probe")).andReturn().getResponse().getStatus());
        verifyNoInteractions(users);
    }

    @Test void revokedTokenIsRejectedButAnotherSessionRemainsValid() throws Exception {
        var customer = account("USER");
        var first = jwt.generateToken(customer.getId(), "one@example.invalid", "USER");
        var second = jwt.generateToken(customer.getId(), "one@example.invalid", "USER");
        assertNotEquals(first, second);
        when(context.getBean(RevokedCustomerTokens.class).isRevoked(first)).thenReturn(true);
        assertEquals(401, status("/api/v1/private/probe", first));
        assertEquals(200, status("/api/v1/private/probe", second));
    }

    @Test void databaseRoleWinsOverSignedRoleClaimAndMethodSecurityIsEnabled() throws Exception {
        var customer = account("USER");
        var customerToken = jwt.generateToken(customer.getId(), "customer@example.invalid", "OWNER");
        assertEquals(200, status("/api/v1/private/probe", customerToken));
        assertEquals(403, status("/api/v1/admin/probe", customerToken));
        assertEquals(403, status("/api/v1/private/owner-method", customerToken));

        var owner = account("OWNER");
        var ownerToken = jwt.generateToken(owner.getId(), "owner@example.invalid", "USER");
        assertEquals(200, status("/api/v1/admin/probe", ownerToken));
        assertEquals(200, status("/api/v1/private/owner-method", ownerToken));
    }

    @Test void sameTokenLosesAuthorityImmediatelyAfterRoleRemovalLockOrDeletion() throws Exception {
        var owner = account("OWNER");
        var token = jwt.generateToken(owner.getId(), "owner@example.invalid", "OWNER");
        assertEquals(200, status("/api/v1/admin/probe", token));
        owner.setRole("USER");
        assertEquals(403, status("/api/v1/admin/probe", token));
        owner.setAccountStatus("LOCKED");
        assertEquals(401, status("/api/v1/private/probe", token));
        when(users.findById(owner.getId())).thenReturn(Optional.empty());
        assertEquals(401, status("/api/v1/private/probe", token));
    }

    @Test void inactiveExpansionAndUnknownRolesCannotAuthenticate() throws Exception {
        for (String role : new String[]{"ADMIN", "SUPPORT", "PARTNER", "GUEST", "owner", "UNKNOWN", null}) {
            var account = account(role);
            assertEquals(401, status("/api/v1/private/probe",
                    jwt.generateToken(account.getId(), "role@example.invalid", "OWNER")), String.valueOf(role));
        }
    }

    @Test void invalidSignaturesExpiredTokensAndMalformedSignedSubjectsDoNotBecomeServerErrors() throws Exception {
        for (String subject : new String[]{"not-a-uuid", "1-1-1-1-1", "0000000-00000-0000-0000-000000000000", null}) {
            var builder = Jwts.builder().claim("role", "OWNER")
                    .expiration(new Date(System.currentTimeMillis() + 60000));
            if (subject != null) builder.subject(subject);
            var token = builder.signWith(Keys.hmacShaKeyFor(KEY.getBytes(StandardCharsets.UTF_8))).compact();
            assertEquals(401, status("/api/v1/admin/probe", token), String.valueOf(subject));
        }
        var otherEnvironment = new JwtService("another-environment-test-only-signing-key-1234567890", 60000);
        assertEquals(401, status("/api/v1/admin/probe", otherEnvironment.generateToken(UUID.randomUUID(), "a@example.invalid", "OWNER")));
        var expired = new JwtService(KEY, -60000);
        assertEquals(401, status("/api/v1/admin/probe", expired.generateToken(UUID.randomUUID(), "a@example.invalid", "OWNER")));
        verifyNoInteractions(users);
    }

    @Test void onlyConfiguredOriginsPassPreflightIncludingOnTheAdminRoute() throws Exception {
        var allowed = mvc.perform(options("/api/v1/admin/probe").header("Origin", "https://control.lovea.example")
                .header("Access-Control-Request-Method", "GET")).andReturn().getResponse();
        assertEquals(200, allowed.getStatus());
        assertEquals("https://control.lovea.example", allowed.getHeader("Access-Control-Allow-Origin"));
        for (String origin : new String[]{"http://localhost:6300", "http://127.0.0.1:5184", "http://192.168.1.50:5184", "http://10.0.0.3:5184", "https://control.lovea.example.attacker.invalid"}) {
            var response = mvc.perform(options("/api/v1/admin/probe").header("Origin", origin)
                    .header("Access-Control-Request-Method", "GET")).andReturn().getResponse();
            assertEquals(403, response.getStatus(), origin);
            assertNull(response.getHeader("Access-Control-Allow-Origin"));
        }
        verifyNoInteractions(users);
    }

    @Test void publicAuthAndGuestEntriesDoNotExposeMeOrFuturePaths() throws Exception {
        for (String path : new String[]{"/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/oauth/exchange", "/api/v1/guest-responses"}) {
            var response = mvc.perform(post(path)).andReturn().getResponse();
            assertEquals(200, response.getStatus(), path);
            assertEquals("public-entry", response.getContentAsString());
            assertEquals(401, mvc.perform(get(path)).andReturn().getResponse().getStatus(), path + " GET");
        }
        assertEquals(200, mvc.perform(get("/api/v1/auth/oauth/providers")).andReturn().getResponse().getStatus());
        for (String path : new String[]{"/api/v1/auth/me", "/api/v1/auth/future-private", "/api/v1/guest-responses/future-private"}) {
            assertEquals(401, mvc.perform(get(path)).andReturn().getResponse().getStatus(), path);
            assertEquals(401, mvc.perform(post(path)).andReturn().getResponse().getStatus(), path + " POST");
        }
        verifyNoInteractions(users);
    }
}
