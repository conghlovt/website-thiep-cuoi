package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import vn.thiepcuoi.invitation.mapper.WeddingInvitationMapper;
import vn.thiepcuoi.invitation.dto.CreateInvitationRequest;
import vn.thiepcuoi.invitation.dto.SaveInvitationRequest;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class WeddingInvitationServiceTest {
    private WeddingTemplateRepository templates;
    private WeddingInvitationService service;
    private WeddingInvitationRepository invitations;
    private WeddingTemplateEntity template;

    @BeforeEach void setup() {
        templates = mock(WeddingTemplateRepository.class);
        invitations = mock(WeddingInvitationRepository.class);
        service = new WeddingInvitationService(invitations,
                mock(WeddingInvitationMapper.class), templates, mock(InvitationVersions.class), mock(InvitationRevisionStore.class), mock(vn.thiepcuoi.plan.PlanEntitlementService.class));
        template = new WeddingTemplateEntity();
        template.setId(UUID.randomUUID());
    }

    @Test void uuidUsesDirectLookup() {
        when(templates.existsById(template.getId())).thenReturn(true);
        assertEquals(template.getId(), service.resolveTemplateId(template.getId().toString()));
        verify(templates, never()).findFirstByOrderByCreatedAtAscIdAsc();
        verify(templates, never()).findAll();
    }

    @ParameterizedTest @ValueSource(strings = {"slug", "code", "original"})
    void explicitIdentifiersAvoidFallback(String kind) {
        String value = "c42";
        switch (kind) {
            case "slug" -> when(templates.findBySlug(value)).thenReturn(Optional.of(template));
            case "code" -> when(templates.findByCode(value)).thenReturn(Optional.of(template));
            default -> when(templates.findByOriginalSlug(value)).thenReturn(Optional.of(template));
        }
        assertEquals(template.getId(), service.resolveTemplateId(value));
        verify(templates, never()).findFirstByOrderByCreatedAtAscIdAsc();
        verify(templates, never()).findAll();
    }

    @Test void unknownIdentifierNeverSubstitutesAnotherTemplate() {
        assertNull(service.resolveTemplateId("missing"));
        verify(templates, never()).findFirstByOrderByCreatedAtAscIdAsc();
        verify(templates, never()).findAll();
    }

    @Test void emptyCatalogAndBlankIdentifierRemainNullable() {
        assertNull(service.resolveTemplateId("missing"));
        assertNull(service.resolveTemplateId(" "));
        assertNull(service.resolveTemplateId(null));
        verify(templates, never()).findFirstByOrderByCreatedAtAscIdAsc();
        verify(templates, never()).findAll();
    }

    @Test void createWithoutIdentifierUsesBoundedDefault() {
        when(templates.findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED")).thenReturn(Optional.of(template));
        when(templates.findById(template.getId())).thenReturn(Optional.of(template));
        service.createInvitation(UUID.randomUUID(), mock(CreateInvitationRequest.class));
        verify(invitations).save(argThat(invitation -> template.getId().equals(invitation.getTemplateId())));
        verify(templates).findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED");
        verify(templates, never()).findAll();
    }

    @Test void newDraftWithoutIdentifierUsesBoundedDefault() {
        when(templates.findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED")).thenReturn(Optional.of(template));
        service.saveDraft(UUID.randomUUID(), null, mock(SaveInvitationRequest.class));
        verify(invitations).save(argThat(invitation -> template.getId().equals(invitation.getTemplateId())));
        verify(templates).findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED");
        verify(templates, never()).findAll();
    }

    @Test void createWithEmptyCatalogRetainsValidationError() {
        assertThrows(BusinessValidationException.class,
                () -> service.createInvitation(UUID.randomUUID(), mock(CreateInvitationRequest.class)));
        verify(invitations, never()).save(any());
        verify(templates, never()).findAll();
    }

    @Test void hiddenTemplateCannotBeSelectedForANewCustomerInvitation() {
        template.setAdminStatus("HIDDEN");
        when(templates.existsById(template.getId())).thenReturn(true);
        when(templates.findById(template.getId())).thenReturn(Optional.of(template));
        var request=mock(CreateInvitationRequest.class);
        when(request.templateId()).thenReturn(template.getId().toString());
        assertThrows(BusinessValidationException.class,()->service.createInvitation(UUID.randomUUID(),request));
        verify(invitations,never()).save(any());
    }
}
