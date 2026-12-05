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
        int openCount,
        Instant createdAt
) {
    public static GuestResponse fromEntity(GuestEntity entity) {
        return new GuestResponse(
                entity.getId(),
                entity.getInvitationId(),
                entity.getGuestName(),
                entity.getSalutation(),
                entity.getGroupName(),
                entity.getInviteToken(),
                entity.isSent(),
                entity.getOpenCount(),
                entity.getCreatedAt()
        );
    }
}

