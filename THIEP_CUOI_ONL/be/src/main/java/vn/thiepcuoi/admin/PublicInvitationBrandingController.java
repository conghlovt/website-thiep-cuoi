package vn.thiepcuoi.admin;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.plan.PlanEntitlementService;

import java.util.Map;

/** Public presentation decision only. Account, plan and grant details never leave this endpoint. */
@RestController
public class PublicInvitationBrandingController {
    private final JdbcTemplate jdbc;
    private final PlanEntitlementService plans;
    public PublicInvitationBrandingController(JdbcTemplate jdbc,PlanEntitlementService plans) {this.jdbc=jdbc;this.plans=plans;}

    @GetMapping("/api/v1/invitations/public/{slug}/branding")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String,String>>> branding(@PathVariable String slug) {
        if(slug.length()>150)throw missing();
        var owners=jdbc.queryForList("SELECT user_id FROM wedding_invitations WHERE slug=? AND is_published=true",java.util.UUID.class,slug);
        if(owners.isEmpty())throw missing();
        var owner=owners.getFirst();
        plans.requirePublic(owner);
        var current=plans.current(owner);
        String watermark=Boolean.TRUE.equals(current.get("removeWatermark"))?"":jdbc.queryForObject("SELECT COALESCE(NULLIF(btrim(general->>'freeWatermarkText'),''),'Made with Lovea') FROM platform_settings WHERE id=1",String.class);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.ok(Map.of("watermarkText",watermark),"Thông tin hiển thị thiệp"));
    }
    private static ResourceNotFoundException missing() {return new ResourceNotFoundException("Không tìm thấy thiệp cưới đã xuất bản.");}
}
