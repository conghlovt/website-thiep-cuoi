package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.mapper.WeddingInvitationMapper;
import vn.thiepcuoi.media.entity.EditorMedia;
import vn.thiepcuoi.media.repository.EditorMediaRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InvitationGiftSafetyTest {
    final ObjectMapper json = new ObjectMapper();
    final UserRepository users = mock(UserRepository.class);
    final WeddingTemplateRepository templates = mock(WeddingTemplateRepository.class);
    final EditorMediaRepository media = mock(EditorMediaRepository.class);
    final InvitationVersions versions = new InvitationVersions(json, users, templates, media);
    final UUID owner = UUID.randomUUID(), asset = UUID.randomUUID(), template = UUID.randomUUID();

    WeddingInvitationEntity invitation(boolean confirmed) {
        var entity = new WeddingInvitationEntity(); entity.setId(UUID.randomUUID()); entity.setUserId(owner); entity.setTemplateId(template);
        entity.setGroomName("Groom"); entity.setBrideName("Bride"); entity.setWeddingDate(Instant.parse("2030-01-01T00:00:00Z"));
        entity.setEditorData("{\"engine\":\"CINELOVE_CANVAS_V1\",\"settings\":{\"giftConfigVersion\":1,\"giftEnabled\":true,\"giftConfirmed\":" + confirmed + ",\"qrBankAccounts\":[{\"role\":\"groom\",\"qrImageUrl\":\"/api/v1/media/" + asset + "/content\",\"accountNumber\":\"private\"}]},\"designState\":{}}");
        when(users.findById(owner)).thenReturn(Optional.of(new UserEntity()));
        when(templates.findById(template)).thenReturn(Optional.of(new WeddingTemplateEntity()));
        return entity;
    }
    @Test void confirmedOwnedQrIsPublishedWithoutPrivateAccountFields() {
        var entity = invitation(true);
        when(media.findByIdAndOwnerId(asset, owner)).thenReturn(Optional.of(mock(EditorMedia.class)));
        versions.validatePublish(entity, true);
        var snapshot = json.readTree(versions.freeze(new WeddingInvitationMapper().toResponse(entity)));
        var settings = json.readTree(snapshot.path("editorData").asString()).path("settings");
        assertTrue(settings.path("giftEnabled").asBoolean());
        assertEquals("/api/v1/media/" + asset + "/content", settings.path("qrBankAccounts").get(0).path("qrImageUrl").asString());
        assertFalse(snapshot.toString().contains("private"));
    }
    @Test void partialSecondAccountIsPrivateAndCannotReplaceTheOnlyQr() {
        var entity = invitation(true);
        when(media.findByIdAndOwnerId(asset, owner)).thenReturn(Optional.of(mock(EditorMedia.class)));
        entity.setEditorData(entity.getEditorData().replace("}]", "},{\"role\":\"bride\",\"accountNumber\":\"incomplete\"}]"));
        versions.validatePublish(entity, true);
        var snapshot = json.readTree(versions.freeze(new WeddingInvitationMapper().toResponse(entity)));
        assertFalse(snapshot.toString().contains("incomplete"));
        assertEquals(1, json.readTree(snapshot.path("editorData").asString()).path("settings").path("qrBankAccounts").size());
        entity.setEditorData(entity.getEditorData().replace("/api/v1/media/" + asset + "/content", ""));
        assertThrows(BusinessValidationException.class, () -> versions.validatePublish(entity, true));
    }
    @Test void unconfirmedOrForeignQrCannotBePublished() {
        var unconfirmed = invitation(false);
        when(media.findByIdAndOwnerId(asset, owner)).thenReturn(Optional.of(mock(EditorMedia.class)));
        assertThrows(BusinessValidationException.class, () -> versions.validatePublish(unconfirmed, true));
        var foreign = invitation(true);
        when(media.findByIdAndOwnerId(asset, owner)).thenReturn(Optional.empty());
        assertThrows(AccessDeniedException.class, () -> versions.validatePublish(foreign, true));
    }
    @Test void escapedForeignMediaReferenceCannotBePublished() {
        var foreign = invitation(true);
        String escapedSlash = String.valueOf((char) 92) + "u002f";
        foreign.setEditorData(foreign.getEditorData().replace("/", escapedSlash));
        when(media.findByIdAndOwnerId(asset, owner)).thenReturn(Optional.empty());
        assertThrows(AccessDeniedException.class, () -> versions.validatePublish(foreign, true));
    }
}
