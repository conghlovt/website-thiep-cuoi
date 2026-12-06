package vn.thiepcuoi.template.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.response.PagedResponse;
import vn.thiepcuoi.template.TemplateBrand;
import vn.thiepcuoi.template.dto.WeddingTemplateResponse;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.mapper.WeddingTemplateMapper;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;

import java.util.List;

@Service
public class WeddingTemplateService {

    private static final int MAX_PAGE_SIZE = 50;

    private final WeddingTemplateRepository templateRepository;
    private final WeddingTemplateMapper templateMapper;

    public WeddingTemplateService(
            WeddingTemplateRepository templateRepository,
            WeddingTemplateMapper templateMapper
    ) {
        this.templateRepository = templateRepository;
        this.templateMapper = templateMapper;
    }

    @Transactional(readOnly = true)
    public PagedResponse<WeddingTemplateResponse> getTemplates(
            String source,
            String eventType,
            String style,
            String tier,
            String color,
            String keyword,
            int page,
            int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(
                safePage,
                safeSize,
                Sort.by(Sort.Direction.DESC, "isFeatured", "usageCount").and(Sort.by("id"))
        );

        String pattern = null;
        String cleanKeyword = normalizeFilter(keyword);
        if (cleanKeyword != null) {
            pattern = "%" + cleanKeyword.toLowerCase() + "%";
        }

        String sourceFilter = normalizeFilter(source);
        Page<WeddingTemplateEntity> entityPage = templateRepository.searchTemplates(
                sourceFilter == null ? null : TemplateBrand.canonicalSource(sourceFilter),
                normalizeFilter(eventType),
                normalizeFilter(style),
                normalizeFilter(tier),
                normalizeFilter(color),
                pattern,
                pageable
        );

        List<WeddingTemplateResponse> items = entityPage.getContent().stream()
                .map(templateMapper::toResponse)
                .toList();

        return new PagedResponse<>(
                items,
                entityPage.getNumber(),
                entityPage.getSize(),
                entityPage.getTotalElements(),
                entityPage.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public WeddingTemplateResponse getTemplateBySlug(String slug) {
        WeddingTemplateEntity entity = templateRepository.findBySlug(slug)
                .or(() -> templateRepository.findByCode(slug))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mẫu thiệp với mã/slug: " + slug));
        return templateMapper.toResponse(entity);
    }

    private String normalizeFilter(String value) {
        if (value == null || value.isBlank() || "ALL".equalsIgnoreCase(value.trim())) {
            return null;
        }
        return value.trim();
    }
}
