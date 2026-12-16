package vn.thiepcuoi.common.security;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.HexFormat;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class RevokedCustomerTokens {
    private final JdbcTemplate jdbc;
    public RevokedCustomerTokens(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    private String hash(String token) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    public boolean isRevoked(String token) {
        Boolean exists = jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM revoked_customer_tokens WHERE token_hash = ? AND expires_at > CURRENT_TIMESTAMP)", Boolean.class, hash(token));
        return Boolean.TRUE.equals(exists);
    }

    public void revoke(String token, Instant expiresAt) {
        if (ThreadLocalRandom.current().nextInt(64) == 0) jdbc.update("DELETE FROM revoked_customer_tokens WHERE expires_at <= CURRENT_TIMESTAMP");
        jdbc.update("INSERT INTO revoked_customer_tokens (token_hash, expires_at) VALUES (?, ?) ON CONFLICT (token_hash) DO NOTHING", hash(token), Timestamp.from(expiresAt));
    }
}
