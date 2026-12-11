package vn.thiepcuoi.auth.oauth;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.auth.dto.AuthResponse;
import vn.thiepcuoi.auth.service.AuthService;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.util.Locale;
import java.util.UUID;
import java.util.Base64;
import java.security.SecureRandom;
import java.net.URI;

@Service
public class OAuthAccountService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final OAuthIdentityRepository identities;
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtService jwt;
    private final AuthService auth;

    public OAuthAccountService(OAuthIdentityRepository identities, UserRepository users,
            PasswordEncoder passwords, JwtService jwt, AuthService auth) {
        this.identities = identities; this.users = users; this.passwords = passwords;
        this.jwt = jwt; this.auth = auth;
    }

    @Transactional
    public UUID resolveUser(String provider, OAuth2User principal) {
        if (!"google".equals(provider) || !(principal instanceof OidcUser oidc)) {
            throw error("oauth_failed");
        }
        String subject = oidc.getSubject();
        if (subject == null || subject.isBlank() || subject.length() > 255) throw error("oauth_failed");
        // Stable provider subject wins even if a profile email later changes.
        var linked = identities.findByProviderAndSubject(provider, subject);
        String avatarUrl = googleAvatarUrl(oidc);
        if (linked.isPresent()) {
            UUID linkedUserId = linked.get().getUserId();
            if (avatarUrl != null) {
                users.findById(linkedUserId).ifPresent(user -> {
                    if (!avatarUrl.equals(user.getAvatarUrl())) {
                        user.setAvatarUrl(avatarUrl);
                        users.save(user);
                    }
                });
            }
            return linkedUserId;
        }

        if (!Boolean.TRUE.equals(oidc.getEmailVerified())) {
            throw error("email_unverified");
        }
        String email = principal.getAttribute("email");
        if (email == null || email.isBlank()) throw error("email_required");
        email = email.trim().toLowerCase(Locale.ROOT);
        if (email.length() > 255 || !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) throw error("email_required");
        // Email is an attribute, never proof of ownership of an existing account.
        if (users.existsByEmail(email)) throw error("email_conflict");
        String name = principal.getAttribute("name");
        if (name == null || name.isBlank()) name = email.substring(0, email.indexOf('@'));
        int[] namePoints = name.trim().codePoints().limit(150).toArray();
        name = new String(namePoints, 0, namePoints.length);
        UserEntity user = new UserEntity();
        user.setEmail(email); user.setFullName(name); user.setRole("USER"); user.setPlanTier("FREE");
        user.setAvatarUrl(avatarUrl);
        // Keep existing schema/email login intact; no person knows this password.
        byte[] randomSecret = new byte[32]; RANDOM.nextBytes(randomSecret);
        // 43 ASCII bytes stays below BCrypt's 72-byte input limit.
        user.setPasswordHash(passwords.encode(Base64.getUrlEncoder().withoutPadding().encodeToString(randomSecret)));
        UserEntity saved = users.saveAndFlush(user);
        identities.saveAndFlush(new OAuthIdentity(provider, subject, saved.getId()));
        return saved.getId();
    }

    private static String googleAvatarUrl(OidcUser principal) {
        Object picture = principal.getAttribute("picture");
        if (!(picture instanceof String value) || value.isBlank() || value.length() > 2048) return null;
        try {
            URI uri = URI.create(value.trim());
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getRawUserInfo() != null || uri.getFragment() != null
                    || (uri.getPort() != -1 && uri.getPort() != 443)
                    || !(host.equals("googleusercontent.com") || host.endsWith(".googleusercontent.com"))) return null;
            String normalized = uri.toASCIIString();
            return normalized.length() <= 2048 ? normalized : null;
        } catch (IllegalArgumentException ignored) {
            // An optional profile photo never makes an otherwise valid sign-in fail.
            return null;
        }
    }

    @Transactional(readOnly = true)
    public AuthResponse complete(UUID userId) {
        UserEntity user = users.findById(userId).orElseThrow(() -> error("session_expired"));
        if (!user.canAuthenticate()) throw error("session_expired");
        String token = jwt.generateToken(user.getId(), user.getEmail(), user.getRole());
        return AuthResponse.of(token, jwt.getExpirationMs(), auth.toUserResponse(user));
    }

    static OAuth2AuthenticationException error(String code) {
        return new OAuth2AuthenticationException(new OAuth2Error(code));
    }
}
