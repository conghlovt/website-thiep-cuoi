package vn.thiepcuoi.template.dto;

import java.util.UUID;

public record WeddingTemplateResponse(
        UUID id,
        String slug,
        String code,
        String originalSlug,
        String name,
        String description,
        String source,
        String eventType,
        String styleCategory,
        String colorCode,
        String colorLabel,
        String tier,
        String thumbnailUrl,
        String previewUrl,
        boolean isNew,
        boolean isFeatured,
        boolean isBilingual,
        int usageCount
) {
}
