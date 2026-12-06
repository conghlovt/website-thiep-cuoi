package vn.thiepcuoi.template.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;

import java.util.Optional;
import java.util.UUID;

public interface WeddingTemplateRepository extends JpaRepository<WeddingTemplateEntity, UUID> {

    Optional<WeddingTemplateEntity> findBySlug(String slug);
    Optional<WeddingTemplateEntity> findByCode(String code);
    Optional<WeddingTemplateEntity> findByOriginalSlug(String originalSlug);
    Optional<WeddingTemplateEntity> findFirstByOrderByCreatedAtAscIdAsc();

    @Query("""
            SELECT t FROM WeddingTemplateEntity t
            WHERE (:source IS NULL OR t.source = :source
                   OR (:source = 'LOVEA' AND t.source IN ('CINELOVE', 'CHUNGDOI')))
              AND (:eventType IS NULL OR t.eventType = :eventType)
              AND (:style IS NULL OR t.styleCategory = :style)
              AND (:tier IS NULL OR t.tier = :tier)
              AND (:color IS NULL OR t.colorLabel = :color)
              AND (CAST(:pattern AS string) IS NULL OR LOWER(t.name) LIKE CAST(:pattern AS string)
                   OR LOWER(t.code) LIKE CAST(:pattern AS string)
                   OR LOWER(t.slug) LIKE CAST(:pattern AS string))
            """)
    Page<WeddingTemplateEntity> searchTemplates(
            @Param("source") String source,
            @Param("eventType") String eventType,
            @Param("style") String style,
            @Param("tier") String tier,
            @Param("color") String color,
            @Param("pattern") String pattern,
            Pageable pageable
    );
}
