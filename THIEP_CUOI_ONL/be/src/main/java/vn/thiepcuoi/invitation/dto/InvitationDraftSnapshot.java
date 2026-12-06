package vn.thiepcuoi.invitation.dto;

import java.time.Instant;
import java.util.UUID;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;

/** Raw editable fields, with no display fallbacks and no mutable public lifecycle. */
public record InvitationDraftSnapshot(UUID templateId, String slug, String groomName, String brideName,
        String groomShortName, String brideShortName, String groomBirthOrder, String brideBirthOrder,
        boolean brideFirst, String groomParents, String brideParents, Instant weddingDate, String lunarDateLabel,
        String venueName, String venueAddress, String mapUrl, String storyContent, String invitationMessage,
        String musicUrl, String musicTrackId, String envelopeGreeting, String thankYouNote, String primaryColor,
        String secondaryColor, String editorData, boolean allowSearchIndex, String activeLocales, int documentSchemaVersion) {
    public static InvitationDraftSnapshot from(WeddingInvitationEntity value) {
        return new InvitationDraftSnapshot(value.getTemplateId(),value.getSlug(),value.getGroomName(),value.getBrideName(),
            value.getGroomShortName(),value.getBrideShortName(),value.getGroomBirthOrder(),value.getBrideBirthOrder(),
            value.isBrideFirst(),value.getGroomParents(),value.getBrideParents(),value.getWeddingDate(),value.getLunarDateLabel(),
            value.getVenueName(),value.getVenueAddress(),value.getMapUrl(),value.getStoryContent(),value.getInvitationMessage(),
            value.getMusicUrl(),value.getMusicTrackId(),value.getEnvelopeGreeting(),value.getThankYouNote(),value.getPrimaryColor(),
            value.getSecondaryColor(),value.getEditorData(),value.isAllowSearchIndex(),value.getActiveLocales(),value.getDocumentSchemaVersion());
    }
    public void applyTo(WeddingInvitationEntity value) {
        value.setTemplateId(templateId);value.setGroomName(groomName);value.setBrideName(brideName);
        value.setGroomShortName(groomShortName);value.setBrideShortName(brideShortName);value.setGroomBirthOrder(groomBirthOrder);value.setBrideBirthOrder(brideBirthOrder);
        value.setBrideFirst(brideFirst);value.setGroomParents(groomParents);value.setBrideParents(brideParents);
        value.setWeddingDate(weddingDate);value.setLunarDateLabel(lunarDateLabel);value.setVenueName(venueName);value.setVenueAddress(venueAddress);
        value.setMapUrl(mapUrl);value.setStoryContent(storyContent);value.setInvitationMessage(invitationMessage);
        value.setMusicUrl(musicUrl);value.setMusicTrackId(musicTrackId);value.setEnvelopeGreeting(envelopeGreeting);value.setThankYouNote(thankYouNote);
        value.setPrimaryColor(primaryColor);value.setSecondaryColor(secondaryColor);value.setEditorData(editorData);
        value.setAllowSearchIndex(allowSearchIndex);value.setActiveLocales(activeLocales);
        value.setDocumentSchemaVersion(Math.max(value.getDocumentSchemaVersion(),documentSchemaVersion));
    }
}
