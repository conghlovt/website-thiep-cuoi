package vn.thiepcuoi.template.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.plan.PlanFeatureException;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import java.util.*;

@RestController
@RequestMapping("/api/v1/account/saved-templates")
public class SavedTemplateController {
    private final JdbcTemplate jdbc;
    private final WeddingTemplateRepository templates;
    public SavedTemplateController(JdbcTemplate jdbc, WeddingTemplateRepository templates) { this.jdbc=jdbc; this.templates=templates; }

    @GetMapping
    public ApiResponse<?> list(@AuthenticationPrincipal UUID user) {
        requireUser(user);
        return ApiResponse.ok(jdbc.queryForList("SELECT t.id,t.slug,t.original_slug,t.name,b.saved_at FROM saved_template_bookmarks b JOIN wedding_templates t ON t.id=b.template_id WHERE b.user_id=? ORDER BY b.saved_at DESC,t.id LIMIT 500",user),"Mẫu đã lưu");
    }

    @PutMapping("/{identity}")
    @Transactional
    public ApiResponse<?> save(@AuthenticationPrincipal UUID user,@PathVariable String identity) {
        requireUser(user);
        WeddingTemplateEntity template = find(identity);
        if (!"PUBLISHED".equals(template.getAdminStatus())) throw new PlanFeatureException(404,"TEMPLATE_NOT_FOUND","Mẫu hiện không có trong thư viện.");
        jdbc.update("INSERT INTO saved_template_bookmarks(user_id,template_id) VALUES (?,?) ON CONFLICT DO NOTHING",user,template.getId());
        return ApiResponse.ok(Map.of("saved",true),"Đã lưu mẫu vào tài khoản");
    }

    @DeleteMapping("/{identity}")
    @Transactional
    public ApiResponse<?> remove(@AuthenticationPrincipal UUID user,@PathVariable String identity) {
        requireUser(user);
        WeddingTemplateEntity template = find(identity);
        jdbc.update("DELETE FROM saved_template_bookmarks WHERE user_id=? AND template_id=?",user,template.getId());
        return ApiResponse.ok(Map.of("saved",false),"Đã bỏ lưu mẫu");
    }

    private WeddingTemplateEntity find(String identity) {
        if(identity==null||identity.length()>160) throw new PlanFeatureException(404,"TEMPLATE_NOT_FOUND","Không tìm thấy mẫu.");
        return templates.findBySlug(identity).or(() -> templates.findByOriginalSlug(identity)).or(() -> templates.findByCode(identity))
            .orElseThrow(() -> new PlanFeatureException(404,"TEMPLATE_NOT_FOUND","Không tìm thấy mẫu."));
    }
    private static void requireUser(UUID user) { if(user==null)throw new PlanFeatureException(401,"AUTHENTICATION_REQUIRED","Đăng nhập để lưu mẫu vào tài khoản."); }
}
