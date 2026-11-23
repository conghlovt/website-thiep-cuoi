package vn.thiepcuoi.template.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.common.response.PagedResponse;
import vn.thiepcuoi.template.dto.WeddingTemplateResponse;
import vn.thiepcuoi.template.service.WeddingTemplateService;

@RestController
@RequestMapping("/api/v1/templates")
public class WeddingTemplateController {

    private final WeddingTemplateService templateService;

    public WeddingTemplateController(WeddingTemplateService templateService) {
        this.templateService = templateService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<WeddingTemplateResponse>>> listTemplates(
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) String style,
            @RequestParam(required = false) String tier,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size
    ) {
        PagedResponse<WeddingTemplateResponse> result = templateService.getTemplates(
                source, eventType, style, tier, color, keyword, page, size
        );
        return ResponseEntity.ok(ApiResponse.ok(result, "Lấy danh sách mẫu thiệp thành công"));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ApiResponse<WeddingTemplateResponse>> getTemplateBySlug(@PathVariable String slug) {
        WeddingTemplateResponse response = templateService.getTemplateBySlug(slug);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lấy chi tiết mẫu thiệp thành công"));
    }
}
