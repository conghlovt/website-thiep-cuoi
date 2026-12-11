package vn.thiepcuoi.invitation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "wedding_invitations")
public class WeddingInvitationEntity {
    @Column(name="admin_archived",nullable=false)
    private boolean adminArchived;
    @Column(name="admin_publish_error",length=1000)
    private String adminPublishError;
    public boolean isAdminArchived(){return adminArchived;}
    public void setAdminArchived(boolean value){adminArchived=value;}
    public void setAdminPublishError(String value){adminPublishError=value;}
    @Column(nullable = false)
    private int documentSchemaVersion = 1;
    public int getDocumentSchemaVersion(){return documentSchemaVersion;}
    public void setDocumentSchemaVersion(int version){documentSchemaVersion=version;}

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "template_id", nullable = false)
    private UUID templateId;

    @Column(name = "slug", nullable = false, unique = true, length = 150)
    private String slug;

    @Column(name = "groom_name", nullable = false, length = 120)
    private String groomName;

    @Column(name = "bride_name", nullable = false, length = 120)
    private String brideName;

    @Column(name = "groom_parents", length = 255)
    private String groomParents;

    @Column(name = "bride_parents", length = 255)
    private String brideParents;

    @Column(name = "wedding_date", nullable = false)
    private Instant weddingDate;

    @Column(name = "lunar_date_label", length = 120)
    private String lunarDateLabel;

    @Column(name = "venue_name", nullable = false, length = 255)
    private String venueName;

    @Column(name = "venue_address", nullable = false, columnDefinition = "TEXT")
    private String venueAddress;

    @Column(name = "map_url", length = 500)
    private String mapUrl;

    @Column(name = "story_content", columnDefinition = "TEXT")
    private String storyContent;

    @Column(name = "invitation_message", nullable = false, columnDefinition = "TEXT")
    private String invitationMessage;

    @Column(name = "music_url", length = 500)
    private String musicUrl;

    @Column(name = "primary_color", nullable = false, length = 20)
    private String primaryColor;

    @Column(name = "secondary_color", nullable = false, length = 20)
    private String secondaryColor;

    @Column(name = "is_published", nullable = false)
    private boolean isPublished;

    @Column(name = "allow_search_index", nullable = false)
    private boolean allowSearchIndex;

    @Column(name = "view_count", nullable = false)
    private int viewCount;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "editor_data", columnDefinition = "jsonb")
    private String editorData;

    @Column(name = "groom_short_name", length = 60)
    private String groomShortName;

    @Column(name = "bride_short_name", length = 60)
    private String brideShortName;

    @Column(name = "groom_birth_order", length = 60)
    private String groomBirthOrder;

    @Column(name = "bride_birth_order", length = 60)
    private String brideBirthOrder;

    @Column(name = "bride_first", nullable = false)
    private boolean brideFirst;

    @Column(name = "music_track_id", length = 100)
    private String musicTrackId;

    @Column(name = "envelope_greeting", length = 100)
    private String envelopeGreeting;

    @Column(name = "thank_you_note", columnDefinition = "TEXT")
    private String thankYouNote;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "active_locales", columnDefinition = "jsonb")
    private String activeLocales;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "draft_revision", nullable = false)
    private long draftRevision;

    @Column(name = "published_revision")
    private Long publishedRevision;

    @Column(name = "published_at")
    private Instant publishedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "published_snapshot", columnDefinition = "jsonb")
    private String publishedSnapshot;

    @jakarta.persistence.Version
    @Column(name = "lock_version", nullable = false)
    private long lockVersion;

    public long getDraftRevision() { return draftRevision; }
    public void setDraftRevision(long value) { draftRevision = value; }
    public Long getPublishedRevision() { return publishedRevision; }
    public void setPublishedRevision(Long value) { publishedRevision = value; }
    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant value) { publishedAt = value; }
    public String getPublishedSnapshot() { return publishedSnapshot; }
    public void setPublishedSnapshot(String value) { publishedSnapshot = value; }

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID();
        }
        if (this.activeLocales == null) {
            this.activeLocales = "[\"vi\"]";
        }
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public UUID getTemplateId() {
        return templateId;
    }

    public void setTemplateId(UUID templateId) {
        this.templateId = templateId;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getGroomName() {
        return groomName;
    }

    public void setGroomName(String groomName) {
        this.groomName = groomName;
    }

    public String getBrideName() {
        return brideName;
    }

    public void setBrideName(String brideName) {
        this.brideName = brideName;
    }

    public String getGroomParents() {
        return groomParents;
    }

    public void setGroomParents(String groomParents) {
        this.groomParents = groomParents;
    }

    public String getBrideParents() {
        return brideParents;
    }

    public void setBrideParents(String brideParents) {
        this.brideParents = brideParents;
    }

    public Instant getWeddingDate() {
        return weddingDate;
    }

    public void setWeddingDate(Instant weddingDate) {
        this.weddingDate = weddingDate;
    }

    public String getLunarDateLabel() {
        return lunarDateLabel;
    }

    public void setLunarDateLabel(String lunarDateLabel) {
        this.lunarDateLabel = lunarDateLabel;
    }

    public String getVenueName() {
        return venueName;
    }

    public void setVenueName(String venueName) {
        this.venueName = venueName;
    }

    public String getVenueAddress() {
        return venueAddress;
    }

    public void setVenueAddress(String venueAddress) {
        this.venueAddress = venueAddress;
    }

    public String getMapUrl() {
        return mapUrl;
    }

    public void setMapUrl(String mapUrl) {
        this.mapUrl = mapUrl;
    }

    public String getStoryContent() {
        return storyContent;
    }

    public void setStoryContent(String storyContent) {
        this.storyContent = storyContent;
    }

    public String getInvitationMessage() {
        return invitationMessage;
    }

    public void setInvitationMessage(String invitationMessage) {
        this.invitationMessage = invitationMessage;
    }

    public String getMusicUrl() {
        return musicUrl;
    }

    public void setMusicUrl(String musicUrl) {
        this.musicUrl = musicUrl;
    }

    public String getPrimaryColor() {
        return primaryColor;
    }

    public void setPrimaryColor(String primaryColor) {
        this.primaryColor = primaryColor;
    }

    public String getSecondaryColor() {
        return secondaryColor;
    }

    public void setSecondaryColor(String secondaryColor) {
        this.secondaryColor = secondaryColor;
    }

    public boolean isPublished() {
        return isPublished;
    }

    public void setPublished(boolean published) {
        isPublished = published;
    }

    public boolean isAllowSearchIndex() {
        return allowSearchIndex;
    }

    public void setAllowSearchIndex(boolean allowSearchIndex) {
        this.allowSearchIndex = allowSearchIndex;
    }

    public int getViewCount() {
        return viewCount;
    }

    public void setViewCount(int viewCount) {
        this.viewCount = viewCount;
    }

    public String getEditorData() {
        return editorData;
    }

    public void setEditorData(String editorData) {
        this.editorData = editorData;
    }

    public String getGroomShortName() {
        return groomShortName;
    }

    public void setGroomShortName(String groomShortName) {
        this.groomShortName = groomShortName;
    }

    public String getBrideShortName() {
        return brideShortName;
    }

    public void setBrideShortName(String brideShortName) {
        this.brideShortName = brideShortName;
    }

    public String getGroomBirthOrder() {
        return groomBirthOrder;
    }

    public void setGroomBirthOrder(String groomBirthOrder) {
        this.groomBirthOrder = groomBirthOrder;
    }

    public String getBrideBirthOrder() {
        return brideBirthOrder;
    }

    public void setBrideBirthOrder(String brideBirthOrder) {
        this.brideBirthOrder = brideBirthOrder;
    }

    public boolean isBrideFirst() {
        return brideFirst;
    }

    public void setBrideFirst(boolean brideFirst) {
        this.brideFirst = brideFirst;
    }

    public String getMusicTrackId() {
        return musicTrackId;
    }

    public void setMusicTrackId(String musicTrackId) {
        this.musicTrackId = musicTrackId;
    }

    public String getEnvelopeGreeting() {
        return envelopeGreeting;
    }

    public void setEnvelopeGreeting(String envelopeGreeting) {
        this.envelopeGreeting = envelopeGreeting;
    }

    public String getThankYouNote() {
        return thankYouNote;
    }

    public void setThankYouNote(String thankYouNote) {
        this.thankYouNote = thankYouNote;
    }

    public String getActiveLocales() {
        return activeLocales;
    }

    public void setActiveLocales(String activeLocales) {
        this.activeLocales = activeLocales;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}

