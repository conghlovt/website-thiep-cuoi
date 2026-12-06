package vn.thiepcuoi.invitation.dto;

import java.time.Instant;
import java.util.UUID;

public record InvitationResponse(
        UUID id,
        UUID templateId,
        String slug,
        String groomName,
        String brideName,
        String groomShortName,
        String brideShortName,
        String groomBirthOrder,
        String brideBirthOrder,
        boolean brideFirst,
        String groomParents,
        String brideParents,
        Instant weddingDate,
        String lunarDateLabel,
        String venueName,
        String venueAddress,
        String mapUrl,
        String storyContent,
        String invitationMessage,
        String musicUrl,
        String musicTrackId,
        String envelopeGreeting,
        String thankYouNote,
        String primaryColor,
        String secondaryColor,
        String editorData,
        boolean isPublished,
        boolean allowSearchIndex,
        int viewCount,
        Instant updatedAt,
        UUID userId,
        long draftRevision,
        Long publishedRevision,
        Instant publishedAt,
        String publishedSnapshot
) {
}
