package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import vn.thiepcuoi.invitation.dto.*;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.mapper.WeddingInvitationMapper;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;

import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InvitationEntitlementGuardTest {
    @Test void sharingReadsOnlyPublicSnapshotWithoutCountingViews() {
        service.getPublicInvitationForShare("shared-link");
        verify(plans).requirePublic(owner);verify(versions).readPublic(invitation);
        verify(invitations,never()).incrementViews(any());
        invitation.setPublished(false);
        assertThrows(vn.thiepcuoi.common.exception.ResourceNotFoundException.class,()->service.getPublicInvitationForShare("shared-link"));
    }
    @Test void externalMusicCannotBypassSaveOrPublishPermission() {
        var request=mock(SaveInvitationRequest.class);when(request.editorData()).thenReturn("external-audio");
        when(versions.requiresExternalMusic("external-audio")).thenReturn(true);
        invitation.setEditorData("external-audio");
        doThrow(new AccessDeniedException("VIP required")).when(plans).requireFeature(owner,"media.music.external");
        assertThrows(AccessDeniedException.class,()->service.saveDraft(owner,id,request));
        assertThrows(AccessDeniedException.class,()->service.publishInvitation(owner,id,new PublishInvitationRequest(0L,true)));
        verify(invitations,never()).save(any());
    }
    final UUID owner=UUID.randomUUID(),id=UUID.randomUUID();
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final WeddingTemplateRepository templates=mock(WeddingTemplateRepository.class);
    final InvitationVersions versions=mock(InvitationVersions.class);
    final InvitationRevisionStore history=mock(InvitationRevisionStore.class);
    final PlanEntitlementService plans=mock(PlanEntitlementService.class);
    final WeddingInvitationService service=new WeddingInvitationService(invitations,new WeddingInvitationMapper(),templates,versions,history,plans);
    WeddingInvitationEntity invitation;
    @BeforeEach void setup() {
        invitation=new WeddingInvitationEntity();invitation.setId(id);invitation.setUserId(owner);invitation.setSlug("shared-link");
        invitation.setTemplateId(UUID.randomUUID());invitation.setPublished(true);
        when(invitations.findByIdAndUserId(id,owner)).thenReturn(Optional.of(invitation));
        when(invitations.findBySlug("shared-link")).thenReturn(Optional.of(invitation));
        when(invitations.save(any())).thenAnswer(call->call.getArgument(0));
    }
    @Test void publishedQuotaDoesNotBlockCreatingDrafts() {
        var template=new vn.thiepcuoi.template.entity.WeddingTemplateEntity();template.setId(UUID.randomUUID());template.setAdminStatus("PUBLISHED");
        when(templates.findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED")).thenReturn(Optional.of(template));
        when(templates.findById(template.getId())).thenReturn(Optional.of(template));
        assertDoesNotThrow(()->service.createInvitation(owner,mock(CreateInvitationRequest.class)));
        assertDoesNotThrow(()->service.saveDraft(owner,null,mock(SaveInvitationRequest.class)));
        verify(plans,times(2)).requireCreate(owner);
        verify(invitations,times(2)).save(any());
    }
    @Test void basicAutosaveDoesNotRequireCreateQuotaOrPaidFeature() {
        service.saveDraft(owner,id,mock(SaveInvitationRequest.class));
        verify(plans,never()).requireCreate(any());verify(plans,never()).requireFeature(any(),any());
        verify(invitations).save(invitation);
    }
    @Test void expiredPublicPackageCannotReadSnapshotOrIncrementViews() {
        doThrow(new AccessDeniedException("expired")).when(plans).requirePublic(owner);
        assertThrows(AccessDeniedException.class,()->service.getPublicInvitationBySlug("shared-link"));
        verify(versions,never()).readPublic(any());verify(invitations,never()).incrementViews(any());
    }
    @Test void publishStartsPackageBeforePersistingAndRepublishKeepsFirstTimestamp() {
        Instant original=Instant.parse("2026-12-01T00:00:00Z");invitation.setPublishedAt(original);invitation.setPublished(false);
        service.publishInvitation(owner,id,new PublishInvitationRequest(0L,true));
        var sequence=inOrder(versions,plans,invitations);
        sequence.verify(versions).validatePublish(invitation,true);
        sequence.verify(plans).requirePublishSlot(owner,id);
        sequence.verify(plans).firstPublish(owner);
        sequence.verify(invitations).save(invitation);
        assertEquals(original,invitation.getPublishedAt());
    }
    @Test void republishingDoesNotConsumeAnotherInvitationSlot() {
        service.publishInvitation(owner,id,new PublishInvitationRequest(0L,true));
        verify(plans).requirePublishSlot(owner,id);
        verify(plans,never()).firstPublish(any());
    }
    @Test void slugPermissionCannotBeBypassedByCallingSaveDirectly() {
        var request=mock(SaveInvitationRequest.class);when(request.slug()).thenReturn("new-link");
        doThrow(new AccessDeniedException("slug")).when(plans).requireSlug(owner,"shared-link","new-link");
        assertThrows(AccessDeniedException.class,()->service.saveDraft(owner,id,request));
        verify(invitations,never()).save(any());assertEquals("shared-link",invitation.getSlug());
    }
    @Test void unauthorizedHistoryAndRestoreNeverReadPrivateSnapshots() {
        doThrow(new AccessDeniedException("history")).when(plans).requireFeature(owner,"version.history");
        doThrow(new AccessDeniedException("restore")).when(plans).requireFeature(owner,"version.restore");
        assertThrows(AccessDeniedException.class,()->service.getRevisions(owner,id));
        assertThrows(AccessDeniedException.class,()->service.getRevision(owner,id,UUID.randomUUID()));
        assertThrows(AccessDeniedException.class,()->service.restoreRevision(owner,id,UUID.randomUUID(),0L));
        verifyNoInteractions(history);
    }
    @Test void limitedHistoryIsBoundedWithoutDeletingStoredRecoveryPoints() {
        var rows=new ArrayList<InvitationRevisionResponse>();
        for(int index=0;index<15;index++)rows.add(new InvitationRevisionResponse(UUID.randomUUID(),15-index,"saved",10,Instant.EPOCH));
        when(history.list(owner,id)).thenReturn(rows);
        when(plans.current(owner)).thenReturn(Map.of("features",Map.of("version.restore",false)));
        assertEquals(rows.subList(0,10),service.getRevisions(owner,id));
        assertThrows(vn.thiepcuoi.common.exception.ResourceNotFoundException.class,()->service.getRevision(owner,id,rows.get(14).id()));
        verify(history,never()).read(any(),any(),any());
    }
    @Test void explicitAdvancedCustomizationIsBackendAuthorized() {
        var request=mock(SaveInvitationRequest.class);when(request.editorData()).thenReturn("advanced");
        when(versions.requiresAdvancedCustomization(eq("advanced"),any())).thenReturn(true);
        doThrow(new AccessDeniedException("advanced")).when(plans).requireFeature(owner,"invitation.customization.advanced");
        assertThrows(AccessDeniedException.class,()->service.saveDraft(owner,id,request));
        verify(invitations,never()).save(any());
    }
}
