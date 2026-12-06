package vn.thiepcuoi.invitation.mapper;

import org.springframework.stereotype.Component;
import vn.thiepcuoi.invitation.dto.InvitationResponse;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;

@Component
public class WeddingInvitationMapper {

    public InvitationResponse toResponse(WeddingInvitationEntity entity) {
        return new InvitationResponse(
                entity.getId(),
                entity.getTemplateId(),
                entity.getSlug(),
                entity.getGroomName(),
                entity.getBrideName(),
                entity.getGroomShortName() != null ? entity.getGroomShortName() : "",
                entity.getBrideShortName() != null ? entity.getBrideShortName() : "",
                entity.getGroomBirthOrder() != null ? entity.getGroomBirthOrder() : "",
                entity.getBrideBirthOrder() != null ? entity.getBrideBirthOrder() : "",
                entity.isBrideFirst(),
                entity.getGroomParents(),
                entity.getBrideParents(),
                entity.getWeddingDate(),
                entity.getLunarDateLabel(),
                entity.getVenueName(),
                entity.getVenueAddress(),
                entity.getMapUrl(),
                entity.getStoryContent(),
                entity.getInvitationMessage(),
                entity.getMusicUrl(),
                entity.getMusicTrackId() != null ? entity.getMusicTrackId() : "romantic-011",
                entity.getEnvelopeGreeting() != null ? entity.getEnvelopeGreeting() : "Kính Mời",
                entity.getThankYouNote() != null ? entity.getThankYouNote() : "",
                entity.getPrimaryColor(),
                entity.getSecondaryColor(),
                entity.getEditorData(),
                entity.isPublished(),
                entity.isAllowSearchIndex(),
                entity.getViewCount(),
                entity.getUpdatedAt(),
                entity.getUserId(),
                entity.getDraftRevision(),
                entity.getPublishedRevision(),
                entity.getPublishedAt(),
                entity.getPublishedSnapshot()
        );
    }
}
