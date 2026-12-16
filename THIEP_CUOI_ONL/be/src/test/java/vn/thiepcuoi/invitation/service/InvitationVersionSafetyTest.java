package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.exception.RevisionConflictException;
import vn.thiepcuoi.invitation.dto.PublishInvitationRequest;
import vn.thiepcuoi.invitation.dto.SaveInvitationRequest;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.mapper.WeddingInvitationMapper;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InvitationVersionSafetyTest {
    final ObjectMapper json = new ObjectMapper();
    final WeddingInvitationRepository invitations = mock(WeddingInvitationRepository.class);
    final WeddingTemplateRepository templates = mock(WeddingTemplateRepository.class);
    final UserRepository users = mock(UserRepository.class);
    final InvitationVersions versions = new InvitationVersions(json, users, templates, mock(vn.thiepcuoi.media.repository.EditorMediaRepository.class));
    final InvitationRevisionStore history = mock(InvitationRevisionStore.class);
    final WeddingInvitationService service = new WeddingInvitationService(invitations, new WeddingInvitationMapper(), templates, versions, history, mock(vn.thiepcuoi.plan.PlanEntitlementService.class));
    final UUID owner = UUID.randomUUID();
    WeddingInvitationEntity invitation;

    @BeforeEach void setup() {
        invitation = new WeddingInvitationEntity();
        invitation.setId(UUID.randomUUID());
        invitation.setUserId(owner);
        invitation.setTemplateId(UUID.randomUUID());
        invitation.setSlug("our-wedding");
        invitation.setGroomName("Groom");
        invitation.setBrideName("Bride");
        invitation.setWeddingDate(Instant.parse("2029-12-28T03:30:00Z"));
        invitation.setVenueName("Our venue");
        invitation.setVenueAddress("Our address");
        invitation.setInvitationMessage("Our invitation");
        invitation.setDraftRevision(1);
        invitation.setEditorData("{\"engine\":\"CINELOVE_CANVAS_V1\",\"revision\":1,\"settings\":{\"giftEnabled\":false,\"qrBankAccounts\":[{\"accountNumber\":\"0123456789\"}]},\"designState\":{}}");
        when(invitations.findByIdAndUserId(invitation.getId(), owner)).thenReturn(Optional.of(invitation));
        when(invitations.save(any())).thenAnswer(call -> call.getArgument(0));
        var template = new WeddingTemplateEntity(); template.setId(invitation.getTemplateId());
        when(templates.findById(template.getId())).thenReturn(Optional.of(template));
        var user = new UserEntity(); user.setPlanTier("PREMIUM");
        when(users.findById(owner)).thenReturn(Optional.of(user));
    }

    @Test void wrongOwnerNeverCreatesReplacementIdentity() {
        assertThrows(ResourceNotFoundException.class, () -> service.saveDraft(UUID.randomUUID(), invitation.getId(), mock(SaveInvitationRequest.class)));
        verify(invitations, never()).save(any());
    }
    @Test void removedGiftFeatureCannotBlockPublication() {
        invitation.setEditorData("{\"engine\":\"CINELOVE_CANVAS_V1\",\"settings\":{\"giftEnabled\":true,\"giftConfirmed\":true,\"qrBankAccounts\":[]},\"designState\":{}}");
        var published=service.publishInvitation(owner,invitation.getId(),new PublishInvitationRequest(1L,true));
        var settings=json.readTree(json.readTree(published.publishedSnapshot()).path("editorData").asString()).path("settings");
        assertFalse(settings.path("giftEnabled").asBoolean());
        assertTrue(settings.path("qrBankAccounts").isEmpty());
    }
    @Test void retiredGiftAccountDetailsAreNotPublished() {
        invitation.setEditorData("{\"engine\":\"CINELOVE_CANVAS_V1\",\"settings\":{\"giftEnabled\":true,\"giftConfirmed\":true,\"qrBankAccounts\":[{\"bankName\":\"QA\",\"accountHolder\":\"QA\",\"accountNumber\":\"666600001111\",\"transferNote\":\""+"x".repeat(26)+"\"}]},\"designState\":{}}");
        var published=service.publishInvitation(owner,invitation.getId(),new PublishInvitationRequest(1L,true));
        assertFalse(published.publishedSnapshot().contains("666600001111"));
    }

    @Test void principalIsMandatoryEvenForDirectServiceCalls() {
        assertThrows(AuthenticationException.class, () -> service.saveDraft(null, null, mock(SaveInvitationRequest.class)));
        verify(invitations, never()).save(any());
    }

    @Test void staleDraftCannotOverwriteLatestVersion() {
        var request = mock(SaveInvitationRequest.class); when(request.expectedRevision()).thenReturn(0L);
        assertThrows(RevisionConflictException.class, () -> service.saveDraft(owner, invitation.getId(), request));
        verify(invitations, never()).save(any());
    }

    @Test void publishingFreeAccountCanUseEveryPublishedTemplate() {
        var free = new UserEntity(); free.setPlanTier("FREE"); when(users.findById(owner)).thenReturn(Optional.of(free));
        assertTrue(service.publishInvitation(owner, invitation.getId(), new PublishInvitationRequest(1L, true)).isPublished());
    }

    @Test void laterPrivateDraftNeverChangesPublicSnapshot() {
        var published = service.publishInvitation(owner, invitation.getId(), new PublishInvitationRequest(1L, true));
        String frozen = published.publishedSnapshot();
        var snapshot = json.readTree(frozen);
        assertFalse(snapshot.has("userId"));
        assertTrue(json.readTree(snapshot.path("editorData").asString()).path("settings").path("qrBankAccounts").isEmpty());
        var edit = mock(SaveInvitationRequest.class);
        when(edit.expectedRevision()).thenReturn(1L); when(edit.groomName()).thenReturn("Private new groom");
        when(edit.isPublished()).thenReturn(false);
        var draft = service.saveDraft(owner, invitation.getId(), edit);
        assertEquals(2, draft.draftRevision()); assertTrue(draft.isPublished());
        assertEquals(frozen, draft.publishedSnapshot());
        when(invitations.findBySlug("our-wedding")).thenReturn(Optional.of(invitation));
        var guest = service.getPublicInvitationBySlug("our-wedding");
        assertEquals("Groom", guest.groomName()); assertNull(guest.userId());
        assertEquals(1, guest.publishedRevision());
    }

    @Test void unpublishingRetainsBothVersionsButRemovesGuestAccess() {
        service.publishInvitation(owner, invitation.getId(), new PublishInvitationRequest(1L, true));
        service.unpublishInvitation(owner, invitation.getId(), new PublishInvitationRequest(1L, false));
        assertNotNull(invitation.getPublishedSnapshot());
        when(invitations.findBySlug("our-wedding")).thenReturn(Optional.of(invitation));
        assertThrows(ResourceNotFoundException.class, () -> service.getPublicInvitationBySlug("our-wedding"));
    }
    @Test void foreignOwnerCannotReadOrRestorePrivateHistory() {
        UUID foreign=UUID.randomUUID(),revision=UUID.randomUUID();
        assertThrows(ResourceNotFoundException.class,()->service.getRevisions(foreign,invitation.getId()));
        assertThrows(ResourceNotFoundException.class,()->service.getRevision(foreign,invitation.getId(),revision));
        assertThrows(ResourceNotFoundException.class,()->service.restoreRevision(foreign,invitation.getId(),revision,1L));
        verifyNoInteractions(history);
    }
    @Test void staleRestoreIsRejectedBeforeReadingSnapshot() {
        assertThrows(RevisionConflictException.class,()->service.restoreRevision(owner,invitation.getId(),UUID.randomUUID(),0L));
        verifyNoInteractions(history);verify(invitations,never()).save(any());
    }
    @Test void cloudRestoreCreatesNewDraftButKeepsFrozenPublicVersion() {
        var snapshot=vn.thiepcuoi.invitation.dto.InvitationDraftSnapshot.from(invitation);
        var published=service.publishInvitation(owner,invitation.getId(),new PublishInvitationRequest(1L,true));
        String frozen=published.publishedSnapshot();
        var edit=mock(SaveInvitationRequest.class);when(edit.expectedRevision()).thenReturn(1L);when(edit.groomName()).thenReturn("New private groom");
        service.saveDraft(owner,invitation.getId(),edit);
        UUID revision=UUID.randomUUID();when(history.read(owner,invitation.getId(),revision)).thenReturn(snapshot);when(templates.existsById(snapshot.templateId())).thenReturn(true);
        var restored=service.restoreRevision(owner,invitation.getId(),revision,2L);
        assertEquals(3,restored.draftRevision());assertEquals("Groom",restored.groomName());assertTrue(restored.isPublished());
        assertEquals(frozen,restored.publishedSnapshot());assertEquals(1,restored.publishedRevision());assertEquals("our-wedding",restored.slug());
        verify(history).capture(invitation,"before-restore");verify(history).capture(invitation,"restored");
    }
}
