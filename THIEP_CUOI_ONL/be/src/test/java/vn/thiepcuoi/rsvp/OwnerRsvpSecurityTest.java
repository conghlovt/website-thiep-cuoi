package vn.thiepcuoi.rsvp;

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
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.security.JwtAuthenticationFilter;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.rsvp.controller.RsvpController;
import vn.thiepcuoi.rsvp.entity.GuestResponseEntity;
import vn.thiepcuoi.rsvp.repository.GuestResponseRepository;
import vn.thiepcuoi.rsvp.service.RsvpService;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

class OwnerRsvpSecurityTest {
    private static final UUID INVITATION = UUID.randomUUID();
    private static final UUID OWNER = UUID.randomUUID();
    private static final UUID OTHER = UUID.randomUUID();
    private AnnotationConfigWebApplicationContext context;
    private MockMvc mvc;

    @Configuration @EnableWebMvc @Import({SecurityConfig.class, RsvpController.class, GlobalExceptionHandler.class})
    static class TestConfig {
        @Bean JwtService jwt() { return mock(JwtService.class); }
        @Bean UserRepository users() { return mock(UserRepository.class); }
        @Bean JwtAuthenticationFilter jwtFilter(JwtService jwt, UserRepository users) { return new JwtAuthenticationFilter(jwt, users, org.mockito.Mockito.mock(vn.thiepcuoi.common.security.RevokedCustomerTokens.class)); }
        @Bean GuestResponseRepository responses() { return mock(GuestResponseRepository.class); }
        @Bean WeddingInvitationRepository invitations() { return mock(WeddingInvitationRepository.class); }
        @Bean RsvpService rsvp(GuestResponseRepository responses, WeddingInvitationRepository invitations) {
            return new RsvpService(responses, invitations, mock(vn.thiepcuoi.guest.repository.GuestRepository.class), new tools.jackson.databind.ObjectMapper(), mock(vn.thiepcuoi.plan.PlanEntitlementService.class));
        }
    }

    @BeforeEach void setup() {
        context = new AnnotationConfigWebApplicationContext(); context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("owner-rsvp", Map.of(
                "app.cors.allowed-origins", "http://localhost:5183")));
        context.register(TestConfig.class); context.refresh();
        mvc = MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
        var jwt = context.getBean(JwtService.class);
        when(jwt.validateToken("owner-test-token")).thenReturn(true); when(jwt.extractUserId("owner-test-token")).thenReturn(OWNER);
        when(jwt.validateToken("other-test-token")).thenReturn(true); when(jwt.extractUserId("other-test-token")).thenReturn(OTHER);
        for (UUID id : List.of(OWNER, OTHER)) {
            var account = new UserEntity(); account.setId(id); account.setRole("USER");
            when(context.getBean(UserRepository.class).findById(id)).thenReturn(Optional.of(account));
        }
        var invitations = context.getBean(WeddingInvitationRepository.class);
        var invitation = new WeddingInvitationEntity(); invitation.setUserId(OWNER);
        invitation.setPublished(true);
        when(invitations.findById(INVITATION)).thenReturn(Optional.of(invitation));
        when(invitations.findByIdAndUserId(INVITATION, OWNER)).thenReturn(Optional.of(invitation));
        GuestResponseEntity response = new GuestResponseEntity(); response.setInvitationId(INVITATION); response.setGuestId(UUID.randomUUID());
        response.setRespondentName("Khách kiểm tra"); response.setAttendanceStatus("ATTENDING"); response.setAttendeeCount(3);
        response.setNeedsShuttle(true); response.setDietaryNote("private dietary note"); response.setSongRequest("private song request");
        response.setWishMessage("Chúc hai bạn hạnh phúc");
        when(context.getBean(GuestResponseRepository.class).findAllByInvitationIdOrderByCreatedAtDesc(INVITATION)).thenReturn(List.of(response));
    }
    @AfterEach void close() { if (context != null) context.close(); }

    @Test void unauthenticatedPrivateReadIsDeniedBeforeLoadingAnyResponses() throws Exception {
        assertEquals(401, mvc.perform(get("/api/v1/invitations/" + INVITATION + "/rsvp")).andReturn().getResponse().getStatus());
        verifyNoInteractions(context.getBean(GuestResponseRepository.class), context.getBean(WeddingInvitationRepository.class));
    }

    @Test void ownerCanReadPrivateAttendanceAndLogisticalNotes() throws Exception {
        var response = mvc.perform(get("/api/v1/invitations/" + INVITATION + "/rsvp")
                .header("Authorization", "Bearer owner-test-token")).andReturn().getResponse();
        assertEquals(200, response.getStatus());
        assertTrue(response.getContentAsString().contains("private dietary note"));
        assertTrue(response.getContentAsString().contains("\"attendeeCount\":3"));
        verify(context.getBean(WeddingInvitationRepository.class)).findByIdAndUserId(INVITATION, OWNER);
    }

    @Test void anotherUserCannotReadOrEnumeratePrivateResponses() throws Exception {
        var response = mvc.perform(get("/api/v1/invitations/" + INVITATION + "/rsvp")
                .header("Authorization", "Bearer other-test-token")).andReturn().getResponse();
        assertEquals(404, response.getStatus());
        assertFalse(response.getContentAsString().contains("private dietary note"));
        verify(context.getBean(GuestResponseRepository.class), never()).findAllByInvitationIdOrderByCreatedAtDesc(any());
    }

    @Test void publicWishesSerializeOnlyPublicGreetingFields() throws Exception {
        var response = mvc.perform(get("/api/v1/invitations/" + INVITATION + "/rsvp/public")).andReturn().getResponse();
        assertEquals(200, response.getStatus());
        String json = response.getContentAsString();
        assertTrue(json.contains("\"respondentName\"")); assertTrue(json.contains("\"wishMessage\"")); assertTrue(json.contains("\"createdAt\""));
        for (var privateField : List.of("guestId", "invitationId", "attendanceStatus", "attendeeCount", "needsShuttle", "dietaryNote", "songRequest")) {
            assertFalse(json.contains("\"" + privateField + "\""), privateField + " is not public wish data");
        }
        assertFalse(json.contains("private dietary note"));
    }

    @Test void publicGuestSubmissionRemainsAvailableWithoutLogin() throws Exception {
        when(context.getBean(WeddingInvitationRepository.class).existsById(INVITATION)).thenReturn(true);
        when(context.getBean(GuestResponseRepository.class).save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        String json = """
                {"invitationId":"%s","respondentName":"Khách kiểm tra","attendanceStatus":"ATTENDING","attendeeCount":2,"needsShuttle":false,"wishMessage":"Chúc mừng"}
                """.formatted(INVITATION);
        var response=mvc.perform(post("/api/v1/guest-responses").contentType(MediaType.APPLICATION_JSON).content(json)).andReturn().getResponse();
        assertEquals(201, response.getStatus(), response.getContentAsString());
        verify(context.getBean(WeddingInvitationRepository.class), never()).findByIdAndUserId(any(), any());
    }

    @Test void serviceAlsoRejectsMissingOwnerBeforeReadingResponses() {
        assertThrows(ResourceNotFoundException.class, () -> context.getBean(RsvpService.class).getResponsesByInvitation(null, INVITATION));
        verifyNoInteractions(context.getBean(GuestResponseRepository.class));
    }
    @Test void anonymousGuestsCanSubmitThroughTheInvitationRoute() throws Exception {
        when(context.getBean(GuestResponseRepository.class).save(any())).thenAnswer(call -> call.getArgument(0));
        var payload="""
            {"invitationId":"%s","respondentName":"Guest route QA","attendanceStatus":"DECLINED","attendeeCount":0,"needsShuttle":false}
            """.formatted(INVITATION);
        var response=mvc.perform(post("/api/v1/invitations/"+INVITATION+"/rsvp").contentType(MediaType.APPLICATION_JSON).content(payload)).andReturn().getResponse();
        assertEquals(201,response.getStatus(),response.getContentAsString());assertTrue(response.getContentAsString().contains("\"attendeeCount\":0"));
    }
    @Test void mismatchedPathAndBodyCannotSubmitToAnotherInvitation() throws Exception {
        var payload="""
            {"invitationId":"%s","respondentName":"Guest route QA","attendanceStatus":"ATTENDING","attendeeCount":1,"needsShuttle":false}
            """.formatted(UUID.randomUUID());
        assertEquals(400,mvc.perform(post("/api/v1/invitations/"+INVITATION+"/rsvp").contentType(MediaType.APPLICATION_JSON).content(payload)).andReturn().getResponse().getStatus());
        verifyNoInteractions(context.getBean(GuestResponseRepository.class));
    }
    @Test void optionalShuttleAndWishFlagsCanBeOmittedByOlderClients() throws Exception {
        when(context.getBean(GuestResponseRepository.class).save(any())).thenAnswer(call -> call.getArgument(0));
        var payload="""
            {"invitationId":"%s","respondentName":"Legacy guest QA","attendanceStatus":"ATTENDING","attendeeCount":1}
            """.formatted(INVITATION);
        var response=mvc.perform(post("/api/v1/invitations/"+INVITATION+"/rsvp").contentType(MediaType.APPLICATION_JSON).content(payload)).andReturn().getResponse();
        assertEquals(201,response.getStatus(),response.getContentAsString());assertTrue(response.getContentAsString().contains("\"needsShuttle\":false"));
    }
}
