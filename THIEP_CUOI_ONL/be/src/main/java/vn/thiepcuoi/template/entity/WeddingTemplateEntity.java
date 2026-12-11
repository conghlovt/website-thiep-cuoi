package vn.thiepcuoi.template.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import vn.thiepcuoi.template.TemplateBrand;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "wedding_templates")
public class WeddingTemplateEntity {
    @Column(name="admin_status",nullable=false)
    private String adminStatus="PUBLISHED";
    public String getAdminStatus(){return adminStatus;}
    public void setAdminStatus(String value){adminStatus=value;}
    @Column(name="admin_generated",nullable=false)
    private boolean adminGenerated;
    public boolean isAdminGenerated(){return adminGenerated;}

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "slug", nullable = false, unique = true, length = 120)
    private String slug;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "style_category", nullable = false, length = 50)
    private String styleCategory;

    @Column(name = "color_code", nullable = false, length = 30)
    private String colorCode;

    @Column(name = "color_label", nullable = false, length = 60)
    private String colorLabel;

    @Column(name = "thumbnail_url", nullable = false, length = 500)
    private String thumbnailUrl;

    @Column(name = "preview_url", nullable = false, length = 500)
    private String previewUrl;

    @Column(name = "is_new", nullable = false)
    private boolean isNew;

    @Column(name = "is_featured", nullable = false)
    private boolean isFeatured;

    @Column(name = "is_bilingual", nullable = false)
    private boolean isBilingual;

    @Column(name = "usage_count", nullable = false)
    private int usageCount;

    @Column(name = "source", nullable = false, length = 30)
    private String source;

    @Column(name = "event_type", nullable = false, length = 30)
    private String eventType;

    @Column(name = "original_slug", length = 150)
    private String originalSlug;

    @Column(name = "code", length = 30)
    private String code;

    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String editorManifest;
    @Column(length = 120)
    private String editorManifestVersion;

    public String getEditorManifest(){return editorManifest;}
    public void setEditorManifest(String value){editorManifest=value;}
    public String getEditorManifestVersion(){return editorManifestVersion;}
    public void setEditorManifestVersion(String value){editorManifestVersion=value;}

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID();
        }
        this.source = TemplateBrand.canonicalSource(this.source);
        if (this.eventType == null) {
            this.eventType = "WEDDING";
        }
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public String getOriginalSlug() {
        return originalSlug;
    }

    public void setOriginalSlug(String originalSlug) {
        this.originalSlug = originalSlug;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStyleCategory() {
        return styleCategory;
    }

    public void setStyleCategory(String styleCategory) {
        this.styleCategory = styleCategory;
    }

    public String getColorCode() {
        return colorCode;
    }

    public void setColorCode(String colorCode) {
        this.colorCode = colorCode;
    }

    public String getColorLabel() {
        return colorLabel;
    }

    public void setColorLabel(String colorLabel) {
        this.colorLabel = colorLabel;
    }

    public String getThumbnailUrl() {
        return thumbnailUrl;
    }

    public void setThumbnailUrl(String thumbnailUrl) {
        this.thumbnailUrl = thumbnailUrl;
    }

    public String getPreviewUrl() {
        return previewUrl;
    }

    public void setPreviewUrl(String previewUrl) {
        this.previewUrl = previewUrl;
    }

    public boolean isNew() {
        return isNew;
    }

    public void setNew(boolean aNew) {
        isNew = aNew;
    }

    public boolean isFeatured() {
        return isFeatured;
    }

    public void setFeatured(boolean featured) {
        isFeatured = featured;
    }

    public boolean isBilingual() {
        return isBilingual;
    }

    public void setBilingual(boolean bilingual) {
        isBilingual = bilingual;
    }

    public int getUsageCount() {
        return usageCount;
    }

    public void setUsageCount(int usageCount) {
        this.usageCount = usageCount;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}

