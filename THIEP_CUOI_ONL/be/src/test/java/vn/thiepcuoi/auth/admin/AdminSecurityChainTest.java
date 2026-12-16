package vn.thiepcuoi.auth.admin;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.*;
import org.springframework.context.annotation.*;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.GlobalExceptionHandler;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class AdminSecurityChainTest {
    @Configuration @EnableWebMvc @EnableWebSecurity @Import({AdminSecurityConfig.class,AdminAuthController.class,AdminAuthAdvice.class,GlobalExceptionHandler.class})
    static class Config { @Bean AdminAuthService service() { return mock(AdminAuthService.class); } @Bean ObjectMapper json() { return new ObjectMapper(); } }
    private AnnotationConfigWebApplicationContext context;
    private MockMvc mvc;
    private AdminAuthService service;
    private static final String ORIGIN="http://localhost:5184",TOKEN=AdminCrypto.token();
    @BeforeEach void setup() {
        context=new AnnotationConfigWebApplicationContext();context.setServletContext(new MockServletContext());context.register(Config.class);context.refresh();
        mvc=MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();service=context.getBean(AdminAuthService.class);
    }
    @AfterEach void close() { context.close(); }
    @Test void customerJwtCannotBypassOwnerCookieChain() throws Exception {
        assertEquals(401,mvc.perform(get("/api/v1/admin/dashboard").header("Authorization","Bearer customer-jwt")).andReturn().getResponse().getStatus());
        verify(service,never()).dashboard(any());
    }
    @Test void sessionReadDoesNotExposeUserToOtherApplicationOrigin() throws Exception {
        var response=mvc.perform(get("/api/v1/admin-auth/session").header("Origin","http://localhost:5183")).andReturn().getResponse();
        assertEquals(403,response.getStatus()); assertTrue(response.getContentType().contains("application/json"));
        verifyNoInteractions(service);
    }
    @Test void passwordLoginRequiresExactOriginAndJson() throws Exception {
        for(String origin:List.of("http://evil.example","http://localhost:5183")) assertEquals(403,mvc.perform(post("/api/v1/admin-auth/login").header("Origin",origin).contentType("application/json").content("{}" )).andReturn().getResponse().getStatus());
        assertEquals(403,mvc.perform(post("/api/v1/admin-auth/login").contentType("application/json").content("{}")).andReturn().getResponse().getStatus());
        assertEquals(415,mvc.perform(post("/api/v1/admin-auth/login").header("Origin",ORIGIN).contentType("text/plain").content("{}")).andReturn().getResponse().getStatus());
        verify(service,never()).login(any(),any(),any(),any());
    }
    @Test void successfulPasswordSetsOpaqueSecureHttpOnlyCookieWithNoTokenInBody() throws Exception {
        UUID user=UUID.randomUUID(); var view=new AdminAuthService.SessionView("MFA_SETUP_REQUIRED",new AdminAuthService.User(user,"owner@example.invalid","Owner","OWNER"),AdminCrypto.csrf(TOKEN),Instant.now().plusSeconds(300));
        when(service.login(eq("owner@example.invalid"),eq("password"),any(),isNull())).thenReturn(new AdminAuthService.Issued(TOKEN,view,List.of()));
        var response=mvc.perform(post("/api/v1/admin-auth/login").header("Origin",ORIGIN).contentType("application/json").content("{\"email\":\"owner@example.invalid\",\"password\":\"password\"}")).andReturn().getResponse();
        assertEquals(200,response.getStatus()); String cookie=response.getHeader("Set-Cookie");assertNotNull(cookie);
        for(String flag:List.of("HttpOnly","Secure","SameSite=Strict","Path=/api/v1")) assertTrue(cookie.contains(flag));
        assertFalse(response.getContentAsString().contains(TOKEN));assertTrue(response.getContentAsString().contains("MFA_SETUP_REQUIRED"));
    }
    @Test void pendingSessionNeedsCsrfAndStillCannotReadDashboard() throws Exception {
        var now=Instant.now();UUID user=UUID.randomUUID();
        when(service.context(TOKEN)).thenReturn(Optional.of(new AdminAuthRepository.Session(UUID.randomUUID(),user,"PENDING",now,now,now.plusSeconds(300),null,new AdminAuthRepository.Account(user,"owner@example.invalid","Owner","hash","OWNER","ACTIVE"))));
        var cookie=new Cookie(AdminAuthController.COOKIE,TOKEN);
        assertEquals(403,mvc.perform(post("/api/v1/admin-auth/mfa/enroll").cookie(cookie).header("Origin",ORIGIN)).andReturn().getResponse().getStatus());
        assertEquals(401,mvc.perform(get("/api/v1/admin/dashboard").cookie(cookie)).andReturn().getResponse().getStatus());
        when(service.enroll(TOKEN)).thenReturn(new AdminAuthService.Enrollment("test-secret","otpauth://test"));
        assertEquals(200,mvc.perform(post("/api/v1/admin-auth/mfa/enroll").cookie(cookie).header("Origin",ORIGIN).header("X-Admin-CSRF",AdminCrypto.csrf(TOKEN))).andReturn().getResponse().getStatus());
        verify(service,never()).dashboard(any());
    }
    @Test void rateFailureHasRetryAfterAndNoSensitiveError() throws Exception {
        when(service.login(any(),any(),any(),any())).thenThrow(new AdminAuthFailure(429,"Quá nhiều lần thử.",60));
        var response=mvc.perform(post("/api/v1/admin-auth/login").header("Origin",ORIGIN).contentType("application/json").content("{\"email\":\"owner@example.invalid\",\"password\":\"password\"}")).andReturn().getResponse();
        assertEquals(429,response.getStatus());assertEquals("60",response.getHeader("Retry-After"));assertFalse(response.getContentAsString().contains("password"));
    }
}
