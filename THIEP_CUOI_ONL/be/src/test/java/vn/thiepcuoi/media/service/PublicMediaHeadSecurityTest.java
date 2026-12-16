package vn.thiepcuoi.media.service;

import org.junit.jupiter.api.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import vn.thiepcuoi.common.config.SecurityConfig;
import vn.thiepcuoi.common.exception.GlobalExceptionHandler;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.security.JwtAuthenticationFilter;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.media.controller.MediaController;
import vn.thiepcuoi.user.repository.UserRepository;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class PublicMediaHeadSecurityTest {
    AnnotationConfigWebApplicationContext context;
    MockMvc mvc;
    @Configuration @EnableWebMvc @Import({SecurityConfig.class, MediaController.class, GlobalExceptionHandler.class})
    static class Config {
        @Bean JwtService jwt() { return mock(JwtService.class); }
        @Bean UserRepository users() { return mock(UserRepository.class); }
        @Bean JwtAuthenticationFilter jwtFilter(JwtService jwt, UserRepository users) { return new JwtAuthenticationFilter(jwt,users,org.mockito.Mockito.mock(vn.thiepcuoi.common.security.RevokedCustomerTokens.class)); }
        @Bean MediaService media() { return mock(MediaService.class); }
    }
    @BeforeEach void setup() {
        context=new AnnotationConfigWebApplicationContext();context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("media-head",Map.of("app.cors.allowed-origins","http://localhost:5183")));
        context.register(Config.class);context.refresh();
        mvc=MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
    }
    @AfterEach void close() { context.close(); }
    @Test void crawlerCanHeadTheSamePublishedImageItCanGet() throws Exception {
        UUID id=UUID.randomUUID();
        when(context.getBean(MediaService.class).content(id,null,null,false,false))
                .thenReturn(new MediaService.Content(new ByteArrayResource(new byte[]{1,2,3}),"image/jpeg",true,"wedding.jpg"));
        for(var request:List.of(get("/api/v1/media/"+id+"/content"),head("/api/v1/media/"+id+"/content"))) {
            var response=mvc.perform(request).andReturn().getResponse();
            assertEquals(200,response.getStatus());assertEquals("image/jpeg",response.getContentType());
        }
    }
    @Test void headStillUsesThePrivateMediaPolicy() throws Exception {
        UUID id=UUID.randomUUID();
        when(context.getBean(MediaService.class).content(id,null,null,false,false)).thenThrow(new ResourceNotFoundException("private"));
        assertEquals(404,mvc.perform(head("/api/v1/media/"+id+"/content")).andReturn().getResponse().getStatus());
        assertEquals(401,mvc.perform(head("/api/v1/media/"+id+"/original")).andReturn().getResponse().getStatus());
        assertEquals(401,mvc.perform(head("/api/v1/media")).andReturn().getResponse().getStatus());
    }
}
