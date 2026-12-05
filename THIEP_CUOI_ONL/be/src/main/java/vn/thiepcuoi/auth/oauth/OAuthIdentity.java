package vn.thiepcuoi.auth.oauth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "oauth_identities", uniqueConstraints = {
        @UniqueConstraint(name = "uq_oauth_identity_provider_subject", columnNames = {"provider", "subject"}),
        @UniqueConstraint(name = "uq_oauth_identity_user_provider", columnNames = {"user_id", "provider"})
})
public class OAuthIdentity {
    @Id @Column(nullable = false, updatable = false) private UUID id;
    @Column(nullable = false, length = 20) private String provider;
    @Column(nullable = false, length = 255) private String subject;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;

    protected OAuthIdentity() {}
    public OAuthIdentity(String provider, String subject, UUID userId) {
        this.id = UUID.randomUUID(); this.provider = provider; this.subject = subject;
        this.userId = userId; this.createdAt = Instant.now();
    }
    public UUID getId() { return id; }
    public String getProvider() { return provider; }
    public String getSubject() { return subject; }
    public UUID getUserId() { return userId; }
}
