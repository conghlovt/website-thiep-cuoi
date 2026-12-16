package vn.thiepcuoi.auth.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.auth.dto.AuthResponse;
import vn.thiepcuoi.auth.dto.LoginRequest;
import vn.thiepcuoi.auth.dto.RegisterRequest;
import vn.thiepcuoi.auth.service.AuthService;
import vn.thiepcuoi.auth.service.CustomerLoginRateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.common.security.RevokedCustomerTokens;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.user.dto.UserResponse;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final CustomerLoginRateLimiter loginLimiter;
    private final JwtService jwtService;
    private final RevokedCustomerTokens revokedTokens;

    public AuthController(AuthService authService, CustomerLoginRateLimiter loginLimiter, JwtService jwtService, RevokedCustomerTokens revokedTokens) {
        this.authService = authService;
        this.loginLimiter = loginLimiter;
        this.jwtService = jwtService;
        this.revokedTokens = revokedTokens;
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request, @AuthenticationPrincipal UUID currentUserId) {
        String authorization = request.getHeader("Authorization");
        if (currentUserId == null || authorization == null || !authorization.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String token = authorization.substring(7);
        try {
            revokedTokens.revoke(token, jwtService.expiration(token));
        } catch (io.jsonwebtoken.JwtException | IllegalArgumentException expired) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Đăng ký tài khoản thành công"));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request, HttpServletRequest servletRequest) {
        if (!loginLimiter.allow(request.email(), servletRequest.getRemoteAddr())) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .header("Retry-After", "900")
                    .body(ApiResponse.error("Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau."));
        }
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Đăng nhập thành công"));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(@AuthenticationPrincipal UUID currentUserId) {
        if (currentUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để tiếp tục"));
        }
        UserResponse response = authService.getCurrentUser(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lấy thông tin tài khoản thành công"));
    }
}

