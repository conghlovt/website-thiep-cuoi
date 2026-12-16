package vn.thiepcuoi.guest;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.MapPropertySource;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import vn.thiepcuoi.common.config.SecurityConfig;
import vn.thiepcuoi.common.exception.GlobalExceptionHandler;
import vn.thiepcuoi.common.security.JwtAuthenticationFilter;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.guest.controller.GuestController;
import vn.thiepcuoi.guest.controller.PublicGuestController;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.guest.service.GuestService;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

/** Real filters/controller/service; only persistence is mocked. Database flows are tested separately. */
class GuestControllerSecurityTest {
    final UUID owner = UUID.randomUUID(), invitationId = UUID.randomUUID(), guestId = UUID.randomUUID();
    AnnotationConfigWebApplicationContext context;
    MockMvc mvc;
    GuestRepository guests;
    WeddingInvitationRepository invitations;
    String base;

    @Configuration @EnableWebMvc @Import({SecurityConfig.class, GuestController.class, PublicGuestController.class, GlobalExceptionHandler.class})
    static class Config {
        @Bean JwtService jwt() { return mock(JwtService.class); }
        @Bean UserRepository users() { return mock(UserRepository.class); }
        @Bean JwtAuthenticationFilter filter(JwtService jwt, UserRepository users) { return new JwtAuthenticationFilter(jwt, users, org.mockito.Mockito.mock(vn.thiepcuoi.common.security.RevokedCustomerTokens.class)); }
        @Bean GuestRepository guests() { return mock(GuestRepository.class); }
        @Bean WeddingInvitationRepository invitations() { return mock(WeddingInvitationRepository.class); }
        @Bean GuestService guestService(GuestRepository guests, WeddingInvitationRepository invitations) { return new GuestService(guests, invitations, mock(vn.thiepcuoi.plan.PlanEntitlementService.class)); }
    }

    @BeforeEach void setup() {
        context = new AnnotationConfigWebApplicationContext(); context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("guest-security", Map.of("app.cors.allowed-origins", "http://localhost:5183")));
        context.register(Config.class); context.refresh();
        mvc = MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
        guests = context.getBean(GuestRepository.class); invitations = context.getBean(WeddingInvitationRepository.class);
        var user = new UserEntity(); user.setId(owner); user.setRole("USER");
        when(context.getBean(UserRepository.class).findById(owner)).thenReturn(Optional.of(user));
        var jwt = context.getBean(JwtService.class); when(jwt.validateToken("owner-token")).thenReturn(true); when(jwt.extractUserId("owner-token")).thenReturn(owner);
        base = "/api/v1/invitations/" + invitationId + "/guests";
    }
    @AfterEach void close() { if (context != null) context.close(); }
    void owned() {
        var invitation = new WeddingInvitationEntity(); invitation.setId(invitationId); invitation.setUserId(owner); invitation.setPublished(true);
        when(invitations.findByIdAndUserId(invitationId, owner)).thenReturn(Optional.of(invitation));
        when(invitations.findOwnedForGuestUpdate(invitationId, owner)).thenReturn(Optional.of(invitation));
        when(guests.findByInvitationIdOrderByCreatedAtAsc(invitationId)).thenReturn(List.of());
        when(guests.save(any())).thenAnswer(call -> {
            GuestEntity guest = call.getArgument(0); if (guest.getId() == null) guest.setId(UUID.randomUUID());
            if (guest.getInviteToken() == null) guest.setInviteToken("newrandomtoken01234567890123456789"); return guest;
        });
    }

    @Test void anonymousAllPrivateGuestOperationsDeniedBeforeBusinessRead() throws Exception {
        assertEquals(401, mvc.perform(get(base)).andReturn().getResponse().getStatus());
        for (String suffix : List.of("/imports/preview", "/imports", "/" + guestId + "/revoke", "/" + guestId + "/regenerate")) {
            assertEquals(401, mvc.perform(post(base + suffix).contentType(MediaType.APPLICATION_JSON).content("{\"rows\":[]}")).andReturn().getResponse().getStatus());
        }
        assertEquals(401, mvc.perform(put(base + "/" + guestId).contentType(MediaType.APPLICATION_JSON).content("{\"guestName\":\"Guest\"}")).andReturn().getResponse().getStatus());
        assertEquals(401, mvc.perform(patch(base + "/" + guestId + "/sent").contentType(MediaType.APPLICATION_JSON).content("{\"sent\":true}")).andReturn().getResponse().getStatus());
        verifyNoInteractions(guests, invitations);
    }

    @Test void foreignInvitationImportOrEditReturns404WithoutGuestAccess() throws Exception {
        var imported = mvc.perform(post(base + "/imports").header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"rows\":[{\"guestName\":\"Guest\"}]}")).andReturn().getResponse();
        assertEquals(404, imported.getStatus(), imported.getContentAsString());
        assertEquals(404, mvc.perform(put(base + "/" + guestId).header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"guestName\":\"Guest\"}")).andReturn().getResponse().getStatus());
        verifyNoInteractions(guests);
    }

    @Test void previewReturnsRowErrorsButInvalidImportReturns400AndCreatesNothing() throws Exception {
        owned(); String payload = "{\"rows\":[{\"guestName\":\"Valid\"},{\"guestName\":\"\"}]}";
        var preview = mvc.perform(post(base + "/imports/preview").header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON).content(payload)).andReturn().getResponse();
        assertEquals(200, preview.getStatus(), preview.getContentAsString());
        assertTrue(preview.getContentAsString().contains("\"validCount\":1")); assertTrue(preview.getContentAsString().contains("\"rowNumber\":2"));
        var imported = mvc.perform(post(base + "/imports").header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON).content(payload)).andReturn().getResponse();
        assertEquals(400, imported.getStatus(), imported.getContentAsString()); verify(guests, never()).save(any());
    }

    @Test void validImportCreatesOneRecordAndSkipsRepeatedRow() throws Exception {
        owned(); var response = mvc.perform(post(base + "/imports").header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"rows\":[{\"guestName\":\"Guest A\"},{\"guestName\":\"Guest A\"}]}"))
                .andReturn().getResponse();
        assertEquals(201, response.getStatus(), response.getContentAsString()); assertTrue(response.getContentAsString().contains("\"skippedCount\":1"));
        assertTrue(response.getContentAsString().contains("\"linkRevokedAt\":null")); assertTrue(response.getContentAsString().contains("\"lastOpenedAt\":null"));
        verify(guests, times(1)).save(any());
    }

    @Test void missingSentBooleanRejectedAndCrossInvitationGuestCannotRotate() throws Exception {
        owned();
        assertEquals(400, mvc.perform(patch(base + "/" + guestId + "/sent").header("Authorization", "Bearer owner-token")
                .contentType(MediaType.APPLICATION_JSON).content("{}")).andReturn().getResponse().getStatus());
        assertEquals(404, mvc.perform(post(base + "/" + guestId + "/regenerate").header("Authorization", "Bearer owner-token")).andReturn().getResponse().getStatus());
        verify(guests, never()).save(any());
    }

    @Test void revokedPublicLinkReturns404AndNeverIncrementsCount() throws Exception {
        owned(); var invitation = new WeddingInvitationEntity(); invitation.setId(invitationId); invitation.setPublished(true);
        when(invitations.findBySlug("published")).thenReturn(Optional.of(invitation));
        var guest = new GuestEntity(); guest.setInvitationId(invitationId); guest.setLinkRevokedAt(java.time.Instant.now());
        when(guests.findByInviteToken("revokedtoken012345678901234567890")).thenReturn(Optional.of(guest));
        assertEquals(404, mvc.perform(get("/api/v1/invitations/public/published/guest/revokedtoken012345678901234567890")).andReturn().getResponse().getStatus());
        verify(guests, never()).recordOpen(any(), any(), any());
    }
}
