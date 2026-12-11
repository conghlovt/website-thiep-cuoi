package vn.thiepcuoi.auth.admin;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.common.response.ApiResponse;
import java.time.Instant;
import java.util.*;

@RestController
public class AdminAuthController {
    public static final String COOKIE="lovea_owner_session";
    public record Login(@NotBlank @Email @Size(max=255) String email,@NotBlank @Size(max=200) String password) { }
    public record Code(@NotBlank @Size(max=64) String code) { }
    private final AdminAuthService service;
    private final boolean secure;
    public AdminAuthController(AdminAuthService service,@Value("${app.admin.cookie-secure:true}") boolean secure) { this.service=service; this.secure=secure; }
    static String token(HttpServletRequest request) {
        if(request.getCookies()==null) return null;
        String token=null;
        for(var cookie:request.getCookies()) if(COOKIE.equals(cookie.getName())) { if(token!=null) return null; token=cookie.getValue(); }
        return token;
    }
    private String cookie(String value,long seconds) { return ResponseCookie.from(COOKIE,value).httpOnly(true).secure(secure).sameSite("Strict").path("/api/v1").maxAge(Math.max(0,seconds)).build().toString(); }
    private <T> ResponseEntity<ApiResponse<T>> ok(T value,String message) { return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(value,message)); }
    @GetMapping("/api/v1/admin-auth/session")
    public ResponseEntity<ApiResponse<AdminAuthService.SessionView>> session(HttpServletRequest request) {
        String token=token(request); var context=service.context(token);
        var response=ResponseEntity.ok().cacheControl(CacheControl.noStore());
        if(context.isEmpty() && token!=null) response.header(HttpHeaders.SET_COOKIE,cookie("",0));
        return response.body(ApiResponse.ok(context.map(s->service.view(s,token)).orElse(AdminAuthService.anonymous()),"Trạng thái đăng nhập quản trị"));
    }
    @PostMapping("/api/v1/admin-auth/login")
    public ResponseEntity<ApiResponse<AdminAuthService.SessionView>> login(@Valid @RequestBody Login body,HttpServletRequest request) {
        var issued=service.login(body.email(),body.password(),request.getRemoteAddr(),token(request));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header(HttpHeaders.SET_COOKIE,cookie(issued.token(),300)).body(ApiResponse.ok(issued.session(),"Tiếp tục xác thực hai bước"));
    }
    @PostMapping("/api/v1/admin-auth/mfa/enroll")
    public ResponseEntity<ApiResponse<AdminAuthService.Enrollment>> enroll(HttpServletRequest request) { return ok(service.enroll(token(request)),"Thêm khóa vào ứng dụng xác thực"); }
    @PostMapping("/api/v1/admin-auth/mfa/verify")
    public ResponseEntity<ApiResponse<Map<String,Object>>> verify(@Valid @RequestBody Code code,HttpServletRequest request) { return verify(code,request,false); }
    @PostMapping("/api/v1/admin-auth/mfa/recover")
    public ResponseEntity<ApiResponse<Map<String,Object>>> recover(@Valid @RequestBody Code code,HttpServletRequest request) { return verify(code,request,true); }
    private ResponseEntity<ApiResponse<Map<String,Object>>> verify(Code code,HttpServletRequest request,boolean recovery) {
        var issued=service.verify(token(request),code.code().strip(),recovery);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header(HttpHeaders.SET_COOKIE,cookie(issued.token(),8*3600)).body(ApiResponse.ok(Map.of("session",issued.session(),"recoveryCodes",issued.recoveryCodes()),"Đăng nhập quản trị thành công"));
    }
    @PostMapping("/api/v1/admin-auth/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) { service.logout(token(request),false); return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE,cookie("",0)).build(); }
    @PostMapping("/api/v1/admin-auth/logout-all")
    public ResponseEntity<Void> logoutAll(HttpServletRequest request) { service.logout(token(request),true); return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE,cookie("",0)).build(); }
    @GetMapping("/api/v1/admin/sessions")
    public ResponseEntity<ApiResponse<List<Map<String,Object>>>> sessions(HttpServletRequest request) { return ok(service.sessions(token(request)),"Các phiên đăng nhập hiện tại"); }
    @DeleteMapping("/api/v1/admin/sessions/{id}")
    public ResponseEntity<Void> revoke(@PathVariable UUID id,HttpServletRequest request) {
        service.revokeSession(token(request),id); var context=service.context(token(request));
        var response=ResponseEntity.noContent(); if(context.isEmpty()) response.header(HttpHeaders.SET_COOKIE,cookie("",0)); return response.build();
    }
    @GetMapping("/api/v1/admin/dashboard")
    public ResponseEntity<ApiResponse<Map<String,Long>>> dashboard(HttpServletRequest request) { return ok(service.dashboard(token(request)),"Tổng quan từ cơ sở dữ liệu"); }
}
