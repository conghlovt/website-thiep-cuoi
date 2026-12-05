package vn.thiepcuoi.auth.oauth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface OAuthIdentityRepository extends JpaRepository<OAuthIdentity, UUID> {
    boolean existsByUserIdAndProvider(UUID userId, String provider);
    Optional<OAuthIdentity> findByProviderAndSubject(String provider, String subject);
}
