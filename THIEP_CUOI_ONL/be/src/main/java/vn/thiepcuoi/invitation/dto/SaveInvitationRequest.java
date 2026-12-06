package vn.thiepcuoi.invitation.dto;

import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record SaveInvitationRequest(
        String templateId,

        @Size(max = 150)
        String slug,

        @Size(max = 120)
        String groomName,

        @Size(max = 120)
        String brideName,

        @Size(max = 60)
        String groomShortName,

        @Size(max = 60)
        String brideShortName,

        @Size(max = 60)
        String groomBirthOrder,

        @Size(max = 60)
        String brideBirthOrder,

        Boolean brideFirst,

        @Size(max = 255)
        String groomParents,

        @Size(max = 255)
        String brideParents,

        Instant weddingDate,

        @Size(max = 120)
        String lunarDateLabel,

        @Size(max = 255)
        String venueName,

        String venueAddress,

        @Size(max = 500)
        String mapUrl,

        @Size(max = 100)
        String musicTrackId,

        @Size(max = 100)
        String envelopeGreeting,

        String thankYouNote,

        @Size(max = 16777216) String editorData,

        Boolean isPublished,
        @jakarta.validation.constraints.Min(0) Long expectedRevision
) {
}

