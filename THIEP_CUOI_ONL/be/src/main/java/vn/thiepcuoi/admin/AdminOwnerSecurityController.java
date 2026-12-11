package vn.thiepcuoi.admin;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.common.response.ApiResponse;
import java.util.Map;

@RestController
public class AdminOwnerSecurityController {
    private final AdminOwnerSecurityService service; private final boolean secure;
    public AdminOwnerSecurityController(AdminOwnerSecurityService service,@Value("${app.admin.cookie-secure:true}") boolean secure) {this.service=service;this.secure=secure;}
    @PostMapping("/api/v1/admin-auth/step-up")
    public ApiResponse<?> stepUp(@RequestBody Map<String,Object> input) {service.stepUp(AdminOwnerSecurityService.text(input,"code",6));return ApiResponse.ok(Map.of("validForSeconds",900),"Đã xác thực lại");}
    @PatchMapping("/api/v1/admin/profile")
    public ApiResponse<?> profile(@RequestBody Map<String,Object> input) {service.profile(input);return ApiResponse.ok(service.snapshot(),"Đã lưu hồ sơ Owner");}
    @PostMapping("/api/v1/admin/password")
    public ResponseEntity<Void> password(@RequestBody Map<String,Object> input) {
        service.changePassword(input);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE,ResponseCookie.from("lovea_owner_session","").httpOnly(true).secure(secure).sameSite("Strict").path("/api/v1").maxAge(0).build().toString()).build();
    }
    @PostMapping("/api/v1/admin/recovery-codes")
    public ApiResponse<?> recovery(@RequestBody Map<String,Object> input) {return ApiResponse.ok(Map.of("recoveryCodes",service.regenerateRecovery(input)),"Mã khôi phục mới chỉ hiển thị một lần");}
    @GetMapping("/api/v1/admin/audit")
    public ApiResponse<?> audit(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size) {return ApiResponse.ok(service.audit(page,size),"Lịch sử quản trị");}
}
