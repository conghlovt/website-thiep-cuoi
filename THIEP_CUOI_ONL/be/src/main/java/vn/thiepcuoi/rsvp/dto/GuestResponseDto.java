package vn.thiepcuoi.rsvp.dto;

import java.time.Instant;
import java.util.UUID;

public record GuestResponseDto(
        UUID id,
        UUID invitationId,
        UUID guestId,
        String respondentName,
        String attendanceStatus,
        int attendeeCount,
        boolean needsShuttle,
        String dietaryNote,
        String wishMessage,
        String songRequest,
        Instant createdAt,
        String eventId,
        String responseKind,
        String wishStatus
) {
}

