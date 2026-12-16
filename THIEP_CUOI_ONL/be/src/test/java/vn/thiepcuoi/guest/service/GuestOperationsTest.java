package vn.thiepcuoi.guest.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.dto.*;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;

import java.time.Instant;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GuestOperationsTest {
    final UUID owner = UUID.randomUUID(), invitationId = UUID.randomUUID(), guestId = UUID.randomUUID();
    final GuestRepository guests = mock(GuestRepository.class);
    final WeddingInvitationRepository invitations = mock(WeddingInvitationRepository.class);
    final vn.thiepcuoi.plan.PlanEntitlementService plans=mock(vn.thiepcuoi.plan.PlanEntitlementService.class);
    final GuestService service = new GuestService(guests, invitations,plans);
    GuestEntity guest;

    @BeforeEach void setup() {
        when(plans.current(any())).thenReturn(Map.of("features",Map.of("guest.link.personal",true)));
        var invitation = new WeddingInvitationEntity(); invitation.setId(invitationId); invitation.setPublished(true);
        when(invitations.findByIdAndUserId(invitationId, owner)).thenReturn(Optional.of(invitation));
        when(invitations.findOwnedForGuestUpdate(invitationId, owner)).thenReturn(Optional.of(invitation));
        when(invitations.findBySlug("published-slug")).thenReturn(Optional.of(invitation));
        guest = new GuestEntity(); guest.setId(guestId); guest.setInvitationId(invitationId);
        guest.setGuestName("Nguyễn An"); guest.setSalutation("Bạn"); guest.setGroupName("Gia đình");
        guest.setInviteToken("originaltoken01234567890123456789"); guest.setSent(true); guest.setOpenCount(4);
        when(guests.findByIdAndInvitationId(guestId, invitationId)).thenReturn(Optional.of(guest));
        when(guests.findByInvitationIdOrderByCreatedAtAsc(invitationId)).thenReturn(List.of(guest));
        when(guests.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test void previewNormalizesUnicodeSkipsExistingAndInFileDuplicatesAndDoesNotWrite() {
        var preview = service.previewImport(owner, invitationId, new GuestImportRequest(List.of(
                new CreateGuestRequest("  Nguyễn   An  ", "Bạn", null),
                new CreateGuestRequest("Bình", "Chị", null),
                new CreateGuestRequest("bình", "chị", null))));
        assertEquals(1, preview.validCount()); assertEquals(2, preview.duplicateCount());
        assertEquals("Nguyễn An", preview.rows().get(0).guestName());
        assertTrue(preview.rows().get(0).duplicate()); assertTrue(preview.rows().get(2).duplicate());
        verify(guests, never()).save(any()); verify(invitations, never()).findOwnedForGuestUpdate(any(), any());
    }

    @Test void importOnlyCreatesValidNewRowsUnderOwnedInvitationLock() {
        var result = service.importGuests(owner, invitationId, new GuestImportRequest(List.of(
                new CreateGuestRequest("Nguyễn An", "Bạn", null),
                new CreateGuestRequest(" Bình ", "", ""), new CreateGuestRequest("Bình", null, null))));
        assertEquals(1, result.created().size()); assertEquals(2, result.skippedCount());
        assertEquals("Bình", result.created().get(0).guestName()); assertEquals("Bạn", result.created().get(0).salutation());
        assertNull(result.created().get(0).groupName());
        var sequence = inOrder(invitations, guests);
        sequence.verify(invitations).findOwnedForGuestUpdate(invitationId, owner);
        sequence.verify(guests).findByInvitationIdOrderByCreatedAtAsc(invitationId);
        sequence.verify(guests).save(any());
    }

    @Test void anyInvalidRowPreventsEveryWriteAndPreviewRetainsSpecificErrors() {
        var input = new GuestImportRequest(Arrays.asList(new CreateGuestRequest("Valid", "Bạn", ""),
                new CreateGuestRequest("Bad\nName", "Bạn", ""), null,
                new CreateGuestRequest("a".repeat(151), "Bạn", "")));
        var preview = service.previewImport(owner, invitationId, input);
        assertFalse(preview.rows().get(1).errors().isEmpty()); assertFalse(preview.rows().get(2).errors().isEmpty());
        assertFalse(preview.rows().get(3).errors().isEmpty());
        assertThrows(BusinessValidationException.class, () -> service.importGuests(owner, invitationId, input));
        verify(guests, never()).save(any());
    }

    @Test void emptyMissingAndOversizedListsAreRejectedWithoutLoadingGuests() {
        for (var input : Arrays.asList(null, new GuestImportRequest(null), new GuestImportRequest(List.of()),
                new GuestImportRequest(Collections.nCopies(501, new CreateGuestRequest("Guest", "Bạn", ""))))) {
            assertThrows(BusinessValidationException.class, () -> service.importGuests(owner, invitationId, input));
        }
        verifyNoInteractions(guests);
    }

    @Test void manualHomonymsAreAllowedAndNormalized() {
        var input = new CreateGuestRequest(" Nguyễn   An ", "Bạn", null);
        service.createGuest(owner, invitationId, input); service.createGuest(owner, invitationId, input);
        verify(guests, times(2)).save(argThat(value -> value.getGuestName().equals("Nguyễn An")));
        verify(guests, never()).findByInvitationIdOrderByCreatedAtAsc(any());
    }

    @Test void editingKeepsGuestIdentityTokenRsvpReferenceAndCounters() {
        var result = service.updateGuest(owner, invitationId, guestId, new CreateGuestRequest("An mới", "Anh", null));
        assertEquals(guestId, result.id()); assertEquals(guest.getInviteToken(), result.inviteToken());
        assertEquals(4, result.openCount()); assertTrue(result.isSent()); assertEquals("An mới", result.guestName());
    }

    @Test void revokeIsIdempotentAndRegenerationKeepsIdentityHistoryButResetsSent() {
        service.revokeLink(owner, invitationId, guestId); Instant revoked = guest.getLinkRevokedAt();
        assertNotNull(revoked); service.revokeLink(owner, invitationId, guestId); assertEquals(revoked, guest.getLinkRevokedAt());
        String old = guest.getInviteToken(); var result = service.regenerateLink(owner, invitationId, guestId);
        assertNotEquals(old, result.inviteToken()); assertTrue(result.inviteToken().matches("[A-Za-z0-9_-]{32}"));
        assertNull(result.linkRevokedAt()); assertEquals(guestId, result.id()); assertEquals(4, result.openCount()); assertFalse(result.isSent());
    }

    @Test void sentIsExplicitAndRequiresBoolean() {
        assertFalse(service.markSent(owner, invitationId, guestId, false).isSent());
        assertTrue(service.markSent(owner, invitationId, guestId, true).isSent());
        assertThrows(BusinessValidationException.class, () -> service.markSent(owner, invitationId, guestId, null));
    }

    @Test void foreignInvitationAndCrossInvitationGuestCannotBeMutated() {
        UUID foreign = UUID.randomUUID();
        assertThrows(ResourceNotFoundException.class, () -> service.importGuests(owner, foreign, new GuestImportRequest(List.of(new CreateGuestRequest("Guest", "Bạn", "")))));
        assertThrows(ResourceNotFoundException.class, () -> service.updateGuest(owner, invitationId, foreign, new CreateGuestRequest("Guest", "Bạn", "")));
        verify(guests, never()).save(any());
    }

    @Test void validPublicResolutionAtomicallyRecordsOpenAndLeaksNoPrivateTracking() {
        when(guests.findByInviteToken(guest.getInviteToken())).thenReturn(Optional.of(guest));
        when(guests.recordOpen(eq(guestId), eq(guest.getInviteToken()), any())).thenReturn(1);
        var result = service.resolvePublicGuest("published-slug", guest.getInviteToken());
        assertEquals("Bạn Nguyễn An", result.greeting()); assertEquals(3, result.getClass().getRecordComponents().length);
        verify(guests).recordOpen(eq(guestId), eq(guest.getInviteToken()), any());
    }

    @Test void revokedAndConcurrentRevocationNeverRevealRecipientOrRecordAnOpen() {
        when(guests.findByInviteToken(guest.getInviteToken())).thenReturn(Optional.of(guest));
        guest.setLinkRevokedAt(Instant.now());
        assertThrows(ResourceNotFoundException.class, () -> service.resolvePublicGuest("published-slug", guest.getInviteToken()));
        verify(guests, never()).recordOpen(any(), any(), any());
        guest.setLinkRevokedAt(null); // A concurrent rotation/revoke makes the conditional atomic update affect no row.
        assertThrows(ResourceNotFoundException.class, () -> service.resolvePublicGuest("published-slug", guest.getInviteToken()));
    }
}
