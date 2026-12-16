package vn.thiepcuoi.guest.service;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.AuthenticationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.dto.CreateGuestRequest;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.guest.entity.GuestEntity;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GuestOwnershipTest {
    final GuestRepository guests=mock(GuestRepository.class);
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final GuestService service=new GuestService(guests,invitations,mock(vn.thiepcuoi.plan.PlanEntitlementService.class));
    @Test void missingOwnerCannotReadGuestList(){assertThrows(AuthenticationException.class,()->service.getGuests(null,UUID.randomUUID()));verifyNoInteractions(guests,invitations);}
    @Test void wrongOwnerCannotReadGuestList(){assertThrows(ResourceNotFoundException.class,()->service.getGuests(UUID.randomUUID(),UUID.randomUUID()));verifyNoInteractions(guests);}
    @Test void wrongOwnerCannotAddGuest(){assertThrows(ResourceNotFoundException.class,()->service.createGuest(UUID.randomUUID(),UUID.randomUUID(),new CreateGuestRequest("Guest","Bạn",null)));verifyNoInteractions(guests);}
    @Test void wrongOwnerCannotDeleteGuest(){assertThrows(ResourceNotFoundException.class,()->service.deleteGuest(UUID.randomUUID(),UUID.randomUUID(),UUID.randomUUID()));verifyNoInteractions(guests);}
    @Test void malformedPublicTokenDoesNotQueryDatabase(){assertThrows(ResourceNotFoundException.class,()->service.resolvePublicGuest("slug","../invalid"));verifyNoInteractions(guests,invitations);}
    @Test void tokenCannotCrossInvitationBoundary(){
        var invitation=new WeddingInvitationEntity();invitation.setId(UUID.randomUUID());invitation.setPublished(true);
        var guest=new GuestEntity();guest.setInvitationId(UUID.randomUUID());
        when(invitations.findBySlug("slug")).thenReturn(Optional.of(invitation));when(guests.findByInviteToken("opaque-token-12345678901234567890")).thenReturn(Optional.of(guest));
        assertThrows(ResourceNotFoundException.class,()->service.resolvePublicGuest("slug","opaque-token-12345678901234567890"));
    }
    @Test void hiddenInvitationDoesNotRevealRecipient(){
        var invitation=new WeddingInvitationEntity();invitation.setId(UUID.randomUUID());invitation.setPublished(false);
        when(invitations.findBySlug("slug")).thenReturn(Optional.of(invitation));
        assertThrows(ResourceNotFoundException.class,()->service.resolvePublicGuest("slug","opaque-token-12345678901234567890"));verifyNoInteractions(guests);
    }
    @Test void validTokenReturnsOnlyRecipientContext(){
        var invitation=new WeddingInvitationEntity();invitation.setId(UUID.randomUUID());invitation.setPublished(true);
        var guest=new GuestEntity();guest.setInvitationId(invitation.getId());guest.setGuestName("Guest <safe>");guest.setSalutation("Bạn");
        when(invitations.findBySlug("slug")).thenReturn(Optional.of(invitation));when(guests.findByInviteToken("opaque-token-12345678901234567890")).thenReturn(Optional.of(guest));
        when(guests.recordOpen(any(),anyString(),any())).thenReturn(1);
        var response=service.resolvePublicGuest("slug","opaque-token-12345678901234567890");
        assertEquals("Bạn Guest <safe>",response.greeting());assertEquals(3,response.getClass().getRecordComponents().length);
    }
}
