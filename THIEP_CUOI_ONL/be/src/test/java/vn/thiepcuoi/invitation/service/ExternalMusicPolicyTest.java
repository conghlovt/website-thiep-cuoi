package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import static org.junit.jupiter.api.Assertions.*;

class ExternalMusicPolicyTest {
    final InvitationVersions versions = new InvitationVersions(new ObjectMapper(), null, null, null);
    @Test void originalAndBuiltInAudioRemainAvailable() {
        assertFalse(versions.requiresExternalMusic(null));
        assertFalse(versions.requiresExternalMusic("{\"settings\":{\"audioUrl\":\"\"}}"));
        assertFalse(versions.requiresExternalMusic("{\"settings\":{\"audioUrl\":\"/audio/perfect-ed-sheeran.mp3\"}}"));
    }
    @Test void uploadedRemoteAndDisguisedPathsRequireVip() {
        for (String url : java.util.List.of("https://example.com/music.mp3", "/api/v1/media/00000000-0000-4000-8000-000000000126/content", "/audio/../private.mp3", "/audio/perfect-ed-sheeran.mp3?url=other", "data:audio/mpeg;base64,QQ==")) {
            assertTrue(versions.requiresExternalMusic("{\"settings\":{\"audioKey\":\"template-default\",\"audioUrl\":\"" + url + "\"}}"), url);
        }
    }
}
