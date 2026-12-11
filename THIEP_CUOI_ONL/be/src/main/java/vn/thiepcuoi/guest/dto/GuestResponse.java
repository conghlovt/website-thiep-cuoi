package vn.thiepcuoi.guest.dto;

import vn.thiepcuoi.guest.entity.GuestEntity;

import java.time.Instant;
import java.util.UUID;

public record GuestResponse(
        UUID id,
        UUID invitationId,
        String guestName,
        String salutation,
        String groupName,
        String inviteToken,
        boolean isSent,
        Integer openCount,
        Instant createdAt,
        Instant linkRevokedAt,
        Instant lastOpenedAt
) {
    public static GuestResponse fromEntity(GuestEntity entity) {
        return fromEntity(entity,true);
    }
    public static GuestResponse fromEntity(GuestEntity entity,boolean personalLinks) {
        return new GuestResponse(
                entity.getId(),
                entity.getInvitationId(),
                entity.getGuestName(),
                entity.getSalutation(),
                null,
                personalLinks ? entity.getInviteToken() : null,
                entity.isSent(),
                personalLinks ? entity.getOpenCount() : null,
                entity.getCreatedAt(),
                personalLinks ? entity.getLinkRevokedAt() : null,
                personalLinks ? entity.getLastOpenedAt() : null
        );
    }
}

