package vn.thiepcuoi.auth.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.auth.dto.AuthResponse;
import vn.thiepcuoi.auth.dto.LoginRequest;
import vn.thiepcuoi.auth.dto.RegisterRequest;
import vn.thiepcuoi.auth.oauth.OAuthIdentityRepository;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.user.dto.UserResponse;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OAuthIdentityRepository oauthIdentities;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            OAuthIdentityRepository oauthIdentities
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.oauthIdentities = oauthIdentities;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new BusinessValidationException("Email này đã được đăng ký tài khoản trong hệ thống");
        }

        UserEntity user = new UserEntity();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setPhoneNumber(request.phoneNumber() != null ? request.phoneNumber().trim() : null);
        user.setRole("USER");
        user.setPlanTier("FREE");

        UserEntity savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getRole());
        UserResponse userResponse = toUserResponse(savedUser);

        return AuthResponse.of(token, jwtService.getExpirationMs(), userResponse);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessValidationException("Email hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())
                || !user.canAuthenticate()) {
            throw new BusinessValidationException("Email hoặc mật khẩu không chính xác");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        UserResponse userResponse = toUserResponse(user);

        return AuthResponse.of(token, jwtService.getExpirationMs(), userResponse);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(UUID userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông tin người dùng"));
        return toUserResponse(user);
    }

    public UserResponse toUserResponse(UserEntity user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhoneNumber(),
                user.getAvatarUrl(),
                user.getId() != null && oauthIdentities.existsByUserIdAndProvider(user.getId(), "google"),
                user.getRole(),
                user.getPlanTier(),
                user.getCreatedAt()
        );
    }
}

