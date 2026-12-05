package vn.thiepcuoi.auth.oauth;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.auth.dto.AuthResponse;
import vn.thiepcuoi.common.response.ApiResponse;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth/oauth")
public class OAuthController {
    private final OAuthClientRegistry clients;
    private final OAuthProperties properties;
    private final OAuthHandoff handoff;
    private final OAuthAccountService accounts;

    public OAuthController(OAuthClientRegistry clients, OAuthProperties properties,
            OAuthHandoff handoff, OAuthAccountService accounts) {
        this.clients = clients; this.properties = properties; this.handoff = handoff; this.accounts = accounts;
    }

    @GetMapping("/providers")
    public ResponseEntity<ApiResponse<List<OAuthClientRegistry.ProviderStatus>>> providers() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.ok(clients.statuses(), "Trạng thái đăng nhập bằng mạng xã hội"));
    }

    @PostMapping("/exchange")
    public ResponseEntity<ApiResponse<AuthResponse>> exchange(HttpServletRequest request) {
        // Prevent a cross-site POST from redeeming another browser's login.
        // Do not rely on the application's broad development CORS patterns.
        if (!properties.frontendUrl().equals(request.getHeader("Origin"))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).cacheControl(CacheControl.noStore())
                    .body(ApiResponse.error("Yêu cầu đăng nhập không đến từ trang Lovea đã cấu hình."));
        }
        UUID userId = handoff.consume(request);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).cacheControl(CacheControl.noStore())
                    .body(ApiResponse.error("Phiên đăng nhập đã hết hạn hoặc đã được sử dụng. Vui lòng thử lại."));
        }
        try {
            return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                    .body(ApiResponse.ok(accounts.complete(userId), "Đăng nhập thành công"));
        } catch (OAuth2AuthenticationException expired) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).cacheControl(CacheControl.noStore())
                    .body(ApiResponse.error("Tài khoản hoặc phiên đăng nhập không còn khả dụng. Vui lòng thử lại."));
        }
    }
}
