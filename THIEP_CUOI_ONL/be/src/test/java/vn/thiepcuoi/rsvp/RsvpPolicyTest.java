package vn.thiepcuoi.rsvp;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.rsvp.dto.SubmitRsvpRequest;
import vn.thiepcuoi.rsvp.entity.GuestResponseEntity;
import vn.thiepcuoi.rsvp.repository.GuestResponseRepository;
import vn.thiepcuoi.rsvp.service.RsvpService;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RsvpPolicyTest {
    final UUID invitationId=UUID.randomUUID(),owner=UUID.randomUUID(),guestId=UUID.randomUUID(),responseId=UUID.randomUUID();
    final ObjectMapper json=new ObjectMapper();
    final GuestResponseRepository responses=mock(GuestResponseRepository.class);
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final GuestRepository guests=mock(GuestRepository.class);
    final vn.thiepcuoi.plan.PlanEntitlementService plans=mock(vn.thiepcuoi.plan.PlanEntitlementService.class);
    final RsvpService service=new RsvpService(responses,invitations,guests,json,plans);
    WeddingInvitationEntity invitation;
    @BeforeEach void setup() {
        invitation=new WeddingInvitationEntity();invitation.setUserId(owner);invitation.setPublished(true);
        ReflectionTestUtils.setField(invitation,"id",invitationId);
        when(invitations.findById(invitationId)).thenReturn(Optional.of(invitation));
        when(invitations.findByIdAndUserId(invitationId,owner)).thenReturn(Optional.of(invitation));
        when(responses.save(any())).thenAnswer(call -> {GuestResponseEntity value=call.getArgument(0);ReflectionTestUtils.setField(value,"id",responseId);return value;});
        policy(Map.of());
    }
    void policy(Map<String,Object> settings) {
        invitation.setPublishedSnapshot(json.writeValueAsString(Map.of("editorData",json.writeValueAsString(Map.of("settings",settings)))));
    }
    SubmitRsvpRequest request(String status,int count,String token,String event,boolean wishOnly) {
        return new SubmitRsvpRequest(invitationId,null,"Guest QA",status,count,false,"Private note","Real wish",null,token,event,wishOnly);
    }
    @Test void policyReadsFrozenPublicSettingsInsteadOfDraft() {
        invitation.setEditorData("{\"settings\":{\"rsvpEnabled\":false}}");
        assertEquals("ATTENDING",service.submitRsvp(request("ATTENDING",2,null,null,false)).attendanceStatus());
        verify(responses).save(any());
    }
    @Test void nativeFormPayloadPersistsAttendanceAndOptionalFields() {
        var payload = new SubmitRsvpRequest(invitationId, null, "  Native guest  ", "ATTENDING", 3,
                true, "  Vegetarian  ", "  Congratulations  ", "  First dance  ", null, null, false);
        var result = service.submitRsvp(payload);
        assertEquals("Native guest", result.respondentName());
        assertEquals(3, result.attendeeCount());
        assertTrue(result.needsShuttle());
        assertEquals("Vegetarian", result.dietaryNote());
        assertEquals("Congratulations", result.wishMessage());
        assertEquals("First dance", result.songRequest());
        assertEquals("RSVP", result.responseKind());
    }
    @Test void expiredPublicPackageRejectsRsvpAndPublicWishesBeforeAccessingResponses() {
        doThrow(new org.springframework.security.access.AccessDeniedException("expired")).when(plans).requirePublic(owner);
        assertThrows(org.springframework.security.access.AccessDeniedException.class,()->service.submitRsvp(request("ATTENDING",1,null,null,false)));
        assertThrows(org.springframework.security.access.AccessDeniedException.class,()->service.getPublicWishes(invitationId));
        verifyNoInteractions(responses);
    }
    @Test void personalRsvpTokenRequiresVipBeforeGuestLookup() {
        doThrow(new org.springframework.security.access.AccessDeniedException("vip")).when(plans).requireFeature(owner,"guest.link.personal");
        assertThrows(org.springframework.security.access.AccessDeniedException.class,()->service.submitRsvp(request("ATTENDING",1,"abcdefghijklmnop1234567890abcdef",null,false)));
        verifyNoInteractions(guests,responses);
    }
    @Test void disabledAndExpiredRsvpRejectWithoutCreatingRows() {
        policy(Map.of("rsvpEnabled",false));assertThrows(BusinessValidationException.class,()->service.submitRsvp(request("ATTENDING",1,null,null,false)));
        policy(Map.of("rsvpDeadline","2000-01-01"));assertThrows(BusinessValidationException.class,()->service.submitRsvp(request("ATTENDING",1,null,null,false)));
        verifyNoInteractions(responses);
    }
    @Test void tokenLinksOnlyTheRecipientOfThisPublishedInvitation() {
        var guest=new GuestEntity();guest.setInvitationId(invitationId);ReflectionTestUtils.setField(guest,"id",guestId);
        when(guests.findByInviteToken("abcdefghijklmnop1234567890abcdef")).thenReturn(Optional.of(guest));
        var result=service.submitRsvp(request("DECLINED",6,"abcdefghijklmnop1234567890abcdef",null,false));
        assertEquals(guestId,result.guestId());assertEquals(0,result.attendeeCount());
        guest.setInvitationId(UUID.randomUUID());assertThrows(ResourceNotFoundException.class,()->service.submitRsvp(request("ATTENDING",1,"abcdefghijklmnop1234567890abcdef",null,false)));
        verify(responses,times(1)).save(any());
    }
    @Test void arbitraryGuestIdsCannotForgeARecipient() {
        var forged=new SubmitRsvpRequest(invitationId,guestId,"Guest QA","ATTENDING",1,false,null,null,null,null,null,false);
        assertThrows(BusinessValidationException.class,()->service.submitRsvp(forged));verifyNoInteractions(responses);
    }
    @Test void revokedGuestTokenCannotSubmitRsvpOrWishes() {
        var guest = new GuestEntity(); guest.setInvitationId(invitationId); guest.setLinkRevokedAt(java.time.Instant.now());
        when(guests.findByInviteToken("abcdefghijklmnop1234567890abcdef")).thenReturn(Optional.of(guest));
        assertThrows(ResourceNotFoundException.class, () -> service.submitRsvp(request("ATTENDING", 1, "abcdefghijklmnop1234567890abcdef", null, false)));
        assertThrows(ResourceNotFoundException.class, () -> service.submitRsvp(request("NONE", 0, "abcdefghijklmnop1234567890abcdef", null, true)));
        verifyNoInteractions(responses);
    }
    @Test void eventsMustExistInThePublishedDocument() {
        policy(Map.of("sharedData",Map.of("events",List.of(Map.of("id","ceremony","title","Ceremony")))));
        assertEquals("ceremony",service.submitRsvp(request("ATTENDING",3,null,"ceremony",false)).eventId());
        assertThrows(BusinessValidationException.class,()->service.submitRsvp(request("ATTENDING",3,null,"other",false)));
    }
    @Test void standaloneWishDoesNotInventAttendanceAndCanBeModerated() {
        policy(Map.of("rsvpEnabled",false,"wishModeration",true));
        var result=service.submitRsvp(request("NONE",0,null,null,true));
        assertEquals("WISH",result.responseKind());assertEquals("PENDING",result.wishStatus());assertEquals(0,result.attendeeCount());
        assertThrows(BusinessValidationException.class,()->service.submitRsvp(request("ATTENDING",1,null,null,true)));
    }
    @Test void hiddenPublishedEventCannotReceiveRsvpEvenIfDraftShowsIt() {
        policy(Map.of("sharedData",Map.of("events",List.of(Map.of("id","hidden","isVisible",false),Map.of("id","visible","isVisible",true)))));
        invitation.setEditorData("{\"settings\":{\"sharedData\":{\"events\":[{\"id\":\"hidden\",\"isVisible\":true}]}}}");
        assertThrows(BusinessValidationException.class,()->service.submitRsvp(request("ATTENDING",1,null,"hidden",false)));
        verifyNoInteractions(responses);
        assertEquals("visible",service.submitRsvp(request("ATTENDING",1,null,"visible",false)).eventId());
    }
    @Test void privateDraftVisibilityCannotChangeAnAlreadyPublishedEvent() {
        policy(Map.of("sharedData",Map.of("events",List.of(Map.of("id","public-event")))));
        invitation.setEditorData("{\"settings\":{\"sharedData\":{\"events\":[{\"id\":\"public-event\",\"isVisible\":false}]}}}");
        assertEquals("public-event",service.submitRsvp(request("ATTENDING",1,null,"public-event",false)).eventId());
    }
    @Test void publicWishesIncludeOnlyApprovedNonemptyContent() {
        GuestResponseEntity visible=new GuestResponseEntity();visible.setRespondentName("Visible");visible.setWishMessage("Visible wish");
        GuestResponseEntity pending=new GuestResponseEntity();pending.setWishMessage("Pending wish");pending.setWishStatus("PENDING");
        GuestResponseEntity hidden=new GuestResponseEntity();hidden.setWishMessage("Hidden wish");hidden.setWishStatus("HIDDEN");
        when(responses.findAllByInvitationIdOrderByCreatedAtDesc(invitationId)).thenReturn(List.of(visible,pending,hidden));
        assertEquals(1,service.getPublicWishes(invitationId).size());
        policy(Map.of("wishesEnabled",false));assertTrue(service.getPublicWishes(invitationId).isEmpty());
    }
    @Test void onlyOwnerCanModerateAndDeletingWishKeepsAttendance() {
        GuestResponseEntity response=new GuestResponseEntity();response.setInvitationId(invitationId);response.setAttendanceStatus("ATTENDING");response.setAttendeeCount(4);response.setWishMessage("Wish");
        when(responses.findByIdAndInvitationId(responseId,invitationId)).thenReturn(Optional.of(response));
        assertThrows(ResourceNotFoundException.class,()->service.moderateWish(UUID.randomUUID(),invitationId,responseId,"VISIBLE"));
        service.moderateWish(owner,invitationId,responseId,"HIDDEN");assertEquals("HIDDEN",response.getWishStatus());
        service.removeWish(owner,invitationId,responseId);assertNull(response.getWishMessage());assertEquals(4,response.getAttendeeCount());assertEquals("ATTENDING",response.getAttendanceStatus());
    }
    @Test void futureDeadlineAndMidnightRemainValidWhileBadTimezonesFail() {
        policy(Map.of("rsvpDeadline","2200-01-01","sharedData",Map.of("timezone","Asia/Tokyo")));
        assertEquals(1,service.submitRsvp(request("ATTENDING",1,null,null,false)).attendeeCount());
        policy(Map.of("rsvpDeadline","2200-01-01","sharedData",Map.of("timezone","Invalid/Zone")));
        assertThrows(BusinessValidationException.class,()->service.submitRsvp(request("ATTENDING",1,null,null,false)));
    }
}
