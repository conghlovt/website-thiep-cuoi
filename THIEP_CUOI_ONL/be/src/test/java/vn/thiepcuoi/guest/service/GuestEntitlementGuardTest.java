package vn.thiepcuoi.guest.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import vn.thiepcuoi.guest.dto.*;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GuestEntitlementGuardTest {
    final UUID owner=UUID.randomUUID(),id=UUID.randomUUID(),guestId=UUID.randomUUID();
    final GuestRepository guests=mock(GuestRepository.class);
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final PlanEntitlementService plans=mock(PlanEntitlementService.class);
    final GuestService service=new GuestService(guests,invitations,plans);
    GuestEntity guest;
    @BeforeEach void setup() {
        var invitation=new WeddingInvitationEntity();invitation.setId(id);invitation.setUserId(owner);invitation.setPublished(true);
        when(invitations.findByIdAndUserId(id,owner)).thenReturn(Optional.of(invitation));
        when(invitations.findOwnedForGuestUpdate(id,owner)).thenReturn(Optional.of(invitation));
        when(invitations.findBySlug("shared-link")).thenReturn(Optional.of(invitation));
        guest=new GuestEntity();guest.setId(guestId);guest.setInvitationId(id);guest.setGuestName("Guest");guest.setSalutation("Ban");
        guest.setInviteToken("strong_token_01234567890123456789");guest.setOpenCount(12);guest.setLastOpenedAt(Instant.now());guest.setGroupName("Historical private group");
        when(guests.findByInvitationIdOrderByCreatedAtAsc(id)).thenReturn(List.of(guest));
        when(guests.findByIdAndInvitationId(guestId,id)).thenReturn(Optional.of(guest));
    }
    @Test void guestCreationChecksQuotaUnderInvitationLockBeforeWriting() {
        doThrow(new AccessDeniedException("quota")).when(plans).requireGuests(owner,id,1);
        assertThrows(AccessDeniedException.class,()->service.createGuest(owner,id,new CreateGuestRequest("Guest","Ban",null)));
        var sequence=inOrder(invitations,plans);sequence.verify(invitations).findOwnedForGuestUpdate(id,owner);sequence.verify(plans).requireGuests(owner,id,1);
        verifyNoInteractions(guests);
    }
    @Test void nonVipProjectionDoesNotDisclosePrivateTokensAnalyticsOrGroups() {
        when(plans.current(owner)).thenReturn(Map.of("features",Map.of("guest.link.personal",false)));
        var value=service.getGuests(owner,id).getFirst();
        assertNull(value.inviteToken());assertNull(value.openCount());assertNull(value.lastOpenedAt());assertNull(value.groupName());
        assertEquals("Historical private group",guest.getGroupName());assertEquals(12,guest.getOpenCount());
    }
    @Test void importAndExportPermissionsCannotBeBypassedThroughDirectServiceCalls() {
        doThrow(new AccessDeniedException("import")).when(plans).requireFeature(owner,"guest.import.excel");
        doThrow(new AccessDeniedException("export")).when(plans).requireFeature(owner,"guest.export.excel");
        var request=new GuestImportRequest(List.of(new CreateGuestRequest("Guest","Ban",null)));
        assertThrows(AccessDeniedException.class,()->service.previewImport(owner,id,request));
        assertThrows(AccessDeniedException.class,()->service.importGuests(owner,id,request));
        assertThrows(AccessDeniedException.class,()->service.exportGuests(owner,id));
        verifyNoInteractions(guests);
    }
    @Test void personalLinkResolutionRequiresBothActivePackageAndPersonalFeature() {
        doThrow(new AccessDeniedException("vip")).when(plans).requireFeature(owner,"guest.link.personal");
        assertThrows(AccessDeniedException.class,()->service.resolvePublicGuest("shared-link",guest.getInviteToken()));
        verify(plans).requirePublic(owner);verifyNoInteractions(guests);
    }
    @Test void expiredPersonalLinksNeverRevealRecipientOrCountOpen() {
        doThrow(new AccessDeniedException("expired")).when(plans).requirePublic(owner);
        assertThrows(AccessDeniedException.class,()->service.resolvePublicGuest("shared-link",guest.getInviteToken()));
        verifyNoInteractions(guests);
    }
    @Test void bulkLinksAreFeatureGuardedStableAndBoundToTheOwnedInvitation() {
        when(plans.current(owner)).thenReturn(Map.of("features",Map.of("guest.link.personal",true)));
        var result=service.bulkLinks(owner,id,List.of(guestId,guestId));
        assertEquals(1,result.size());assertEquals(guest.getInviteToken(),result.getFirst().inviteToken());
        verify(plans).requireFeature(owner,"guest.link.bulk");verify(guests,never()).save(any());
        assertThrows(vn.thiepcuoi.common.exception.ResourceNotFoundException.class,()->service.bulkLinks(owner,id,List.of(UUID.randomUUID())));
    }
    @Test void groupingIsRejectedWithoutDestroyingHistoricalStoredValues() {
        assertThrows(vn.thiepcuoi.common.exception.BusinessValidationException.class,()->service.updateGuest(owner,id,guestId,new CreateGuestRequest("Guest","Ban","New group")));
        verify(guests,never()).save(any());assertEquals("Historical private group",guest.getGroupName());
    }
}
