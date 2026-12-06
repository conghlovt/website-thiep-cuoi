package vn.thiepcuoi.invitation.dto;

import java.time.Instant;
import java.util.UUID;
import vn.thiepcuoi.invitation.entity.InvitationRevisionEntity;

public record InvitationRevisionResponse(UUID id, long revision, String reason, long sizeBytes, Instant capturedAt) {
    public static InvitationRevisionResponse from(InvitationRevisionEntity record) {
        return new InvitationRevisionResponse(record.getId(),record.getDraftRevision(),record.getReason(),record.getSizeBytes(),record.getCreatedAt());
    }
}
