package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.invitation.dto.InvitationDraftSnapshot;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import java.time.Instant;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class InvitationDraftSnapshotTest {
    @Test void jsonRoundTripPreservesNullsLocalesFutureDateAndCompleteDocument() {
        var source=new WeddingInvitationEntity();source.setTemplateId(UUID.randomUUID());source.setSlug("own-slug");
        source.setGroomName("Long Groom");source.setBrideName("Bride");source.setWeddingDate(Instant.parse("2200-01-01T00:00:00Z"));
        source.setActiveLocales("[\"vi\",\"en\"]");source.setStoryContent("Full story\nSecond line");source.setDocumentSchemaVersion(2);
        source.setEditorData("{\"sourceTemplateId\":\"own-template\",\"designState\":{\"photo\":{\"crop\":{\"x\":0.4}}},\"settings\":{\"giftEnabled\":false,\"qrBankAccounts\":[{\"accountNumber\":\"private-value\"}]}}");
        var json=new ObjectMapper();var snapshot=InvitationDraftSnapshot.from(source);
        var restored=json.readValue(json.writeValueAsString(snapshot),InvitationDraftSnapshot.class);
        assertEquals(snapshot,restored);assertNull(restored.musicTrackId());assertNull(restored.groomShortName());
        assertEquals(source.getEditorData(),restored.editorData());assertEquals(source.getActiveLocales(),restored.activeLocales());
    }
    @Test void applyingSnapshotCannotChangePublicLifecycleOwnerIdentityOrMetrics() {
        var source=new WeddingInvitationEntity();source.setTemplateId(UUID.randomUUID());source.setGroomName("Restore Groom");source.setDocumentSchemaVersion(1);
        var destination=new WeddingInvitationEntity();UUID owner=UUID.randomUUID(),id=UUID.randomUUID();
        destination.setId(id);destination.setUserId(owner);destination.setSlug("keep-public-slug");destination.setPublished(true);
        destination.setPublishedRevision(8L);destination.setPublishedSnapshot("frozen-public-document");destination.setViewCount(23);destination.setDraftRevision(9);destination.setDocumentSchemaVersion(2);
        InvitationDraftSnapshot.from(source).applyTo(destination);
        assertEquals("Restore Groom",destination.getGroomName());assertEquals(owner,destination.getUserId());assertEquals(id,destination.getId());
        assertTrue(destination.isPublished());assertEquals(8L,destination.getPublishedRevision());assertEquals("frozen-public-document",destination.getPublishedSnapshot());
        assertEquals("keep-public-slug",destination.getSlug());assertEquals(23,destination.getViewCount());assertEquals(9,destination.getDraftRevision());assertEquals(2,destination.getDocumentSchemaVersion());
    }
}
