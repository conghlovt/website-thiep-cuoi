package vn.thiepcuoi.auth.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;

/** PostgreSQL-backed atomic windows shared by all application instances. */
@Service
public class CustomerLoginRateLimiter {
    private final JdbcTemplate jdbc;

    public CustomerLoginRateLimiter(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public boolean allow(String email, String remoteAddress) {
        // Count all attempts, including successful ones, to avoid account enumeration.
        if (ThreadLocalRandom.current().nextInt(64) == 0) {
            jdbc.update("DELETE FROM customer_login_rate_limit WHERE expires_at <= CURRENT_TIMESTAMP");
        }
        if (!take("ip:" + remoteAddress, 30)) return false;
        return take("account:" + email.trim().toLowerCase(Locale.ROOT), 5);
    }

    private boolean take(String value, int maximum) {
        String key;
        try {
            key = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
        Integer count = jdbc.queryForObject("""
                INSERT INTO customer_login_rate_limit (bucket_key, attempts, expires_at)
                VALUES (?, 1, CURRENT_TIMESTAMP + INTERVAL '15 minutes')
                ON CONFLICT (bucket_key) DO UPDATE SET
                  attempts = CASE WHEN customer_login_rate_limit.expires_at <= CURRENT_TIMESTAMP
                                  THEN 1 ELSE LEAST(customer_login_rate_limit.attempts, 30) + 1 END,
                  expires_at = CASE WHEN customer_login_rate_limit.expires_at <= CURRENT_TIMESTAMP
                                    THEN CURRENT_TIMESTAMP + INTERVAL '15 minutes'
                                    ELSE customer_login_rate_limit.expires_at END
                RETURNING attempts
                """, Integer.class, key);
        return count != null && count <= maximum;
    }
}
