package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.media.repository.EditorMediaRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CanvasEngineCompatibilityTest {
    @Test void advancedGeometryCannotBypassAuthorizationByOmittingModeFlag() {
        String old="{\"settings\":{},\"designState\":{\"title\":{\"text\":\"Old\",\"left\":10}}}";
        assertFalse(versions.requiresAdvancedCustomization("{\"settings\":{},\"designState\":{\"title\":{\"text\":\"New\",\"left\":10}}}",old));
        assertTrue(versions.requiresAdvancedCustomization("{\"settings\":{},\"designState\":{\"title\":{\"left\":11}}}",old));
        assertTrue(versions.requiresAdvancedCustomization("{\"settings\":{},\"designState\":{\"title\":{\"hidden\":true}}}",null));
        assertFalse(versions.requiresAdvancedCustomization("{\"settings\":{},\"designState\":{\"title\":{\"text\":\"New\",\"imageUrl\":\"/media/test.jpg\"}}}",null));
    }
    private final ObjectMapper json = new ObjectMapper();
    private final WeddingTemplateRepository templates = mock(WeddingTemplateRepository.class);
    private final UserRepository users = mock(UserRepository.class);
    private final InvitationVersions versions = new InvitationVersions(json, users, templates, mock(EditorMediaRepository.class));
    private WeddingInvitationEntity invitation;

    @BeforeEach void setUp() {
        invitation = new WeddingInvitationEntity();
        invitation.setUserId(UUID.randomUUID()); invitation.setTemplateId(UUID.randomUUID());
        invitation.setGroomName("QA Groom"); invitation.setBrideName("QA Bride");
        invitation.setWeddingDate(Instant.parse("2030-06-08T03:00:00Z")); invitation.setDocumentSchemaVersion(2);
        var template = new WeddingTemplateEntity();
        template.setEditorManifestVersion("qa-brand-v1");
        template.setEditorManifest("{\"templateId\":\"cl-qa-brand\",\"nodes\":[]}");
        when(templates.findById(invitation.getTemplateId())).thenReturn(Optional.of(template));
        var owner = new UserEntity(); owner.setPlanTier("PREMIUM");
        when(users.findById(invitation.getUserId())).thenReturn(Optional.of(owner));
    }

    private String document(String engine, boolean giftEnabled) {
        return json.writeValueAsString(Map.of("engine", engine, "schemaVersion", 2,
                "sourceTemplateId", "cl-qa-brand", "manifestVersion", "qa-brand-v1",
                "settings", Map.of("giftEnabled", giftEnabled, "qrBankAccounts", List.of(),
                        "sharedData", Map.of("brideName", "QA Bride", "groomName", "QA Groom", "weddingDate", "2030-06-08", "events", List.of())),
                "designState", Map.of()));
    }

    @Test void currentAndSavedLegacyEnginesBothValidateWithoutRewritingDocuments() {
        for (String engine : List.of(CanvasDocumentEngine.CURRENT, "CINELOVE_CANVAS_V1")) {
            String saved = document(engine, false);
            invitation.setEditorData(saved);
            assertTrue(versions.isCanvas(saved));
            assertDoesNotThrow(() -> versions.validateDraft(saved));
            assertDoesNotThrow(() -> versions.validatePublish(invitation, true));
            assertEquals(saved, invitation.getEditorData());
        }
    }

    @Test void retiredGiftSettingsDoNotBlockPublicationOfSavedDocuments() {
        for (String engine : List.of(CanvasDocumentEngine.CURRENT, "CINELOVE_CANVAS_V1")) {
            invitation.setEditorData(document(engine, true));
            assertDoesNotThrow(() -> versions.validatePublish(invitation, true));
        }
    }

    @Test void neitherEngineCanSkipRequiredCanvasStructure() {
        for (String engine : List.of(CanvasDocumentEngine.CURRENT, "CINELOVE_CANVAS_V1")) {
            assertThrows(BusinessValidationException.class,
                    () -> versions.validateDraft(json.writeValueAsString(Map.of("engine", engine, "settings", List.of(), "designState", Map.of()))));
            assertThrows(BusinessValidationException.class,
                    () -> versions.validateDraft(json.writeValueAsString(Map.of("engine", engine, "settings", Map.of()))));
        }
    }

    @Test void unknownEngineCannotDowngradeV2ToBypassPublicationValidation() {
        for (String engine : List.of("UNKNOWN", "LOVEA_CANVAS_V999", "CINELOVE_CANVAS_V1 ", "")) {
            String invalid = document(engine, true);
            assertFalse(versions.isCanvas(invalid));
            assertThrows(BusinessValidationException.class, () -> versions.validateDraft(invalid));
            for (int storedVersion : List.of(1, 2)) {
                invitation.setDocumentSchemaVersion(storedVersion);
                invitation.setEditorData(invalid);
                assertThrows(BusinessValidationException.class, () -> versions.validatePublish(invitation, true));
            }
        }
    }

    @Test void oldNonCanvasInvitationsRemainReadable() {
        String legacy = "{\"legacy\":\"keep-original-content\",\"revision\":7}";
        assertFalse(versions.isCanvas(legacy));
        assertDoesNotThrow(() -> versions.validateDraft(legacy));
    }
}
