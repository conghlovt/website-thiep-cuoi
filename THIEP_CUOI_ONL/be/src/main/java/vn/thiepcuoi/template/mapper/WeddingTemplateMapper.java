package vn.thiepcuoi.template.mapper;

import org.springframework.stereotype.Component;
import vn.thiepcuoi.template.TemplateBrand;
import vn.thiepcuoi.template.dto.WeddingTemplateResponse;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;

@Component
public class WeddingTemplateMapper {

    public WeddingTemplateResponse toResponse(WeddingTemplateEntity entity) {
        return new WeddingTemplateResponse(
                entity.getId(),
                entity.getSlug(),
                entity.getCode() != null ? entity.getCode() : "",
                entity.getOriginalSlug() != null ? entity.getOriginalSlug() : entity.getSlug(),
                entity.getName(),
                entity.getDescription(),
                TemplateBrand.canonicalSource(entity.getSource()),
                entity.getEventType() != null ? entity.getEventType() : "WEDDING",
                entity.getStyleCategory(),
                entity.getColorCode(),
                entity.getColorLabel(),
                entity.getTier(),
                entity.getThumbnailUrl(),
                entity.getPreviewUrl(),
                entity.isNew(),
                entity.isFeatured(),
                entity.isBilingual(),
                entity.getUsageCount()
        );
    }
}
