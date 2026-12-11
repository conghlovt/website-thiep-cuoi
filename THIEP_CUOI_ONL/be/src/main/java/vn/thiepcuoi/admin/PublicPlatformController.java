package vn.thiepcuoi.admin;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.admin.commerce.AdminCommerceService;
import vn.thiepcuoi.common.response.ApiResponse;

@RestController
public class PublicPlatformController {
    private final AdminCommerceService commerce;
    public PublicPlatformController(AdminCommerceService commerce) { this.commerce=commerce; }
    @GetMapping("/api/v1/platform/config")
    public ResponseEntity<?> config() { return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(commerce.publicGeneral(),"Cấu hình công khai")); }
    @GetMapping("/api/v1/platform/plans")
    public ResponseEntity<?> plans() { return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(commerce.publicCatalogPlans(),"Các gói đang áp dụng")); }
}
