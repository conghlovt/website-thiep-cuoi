package vn.thiepcuoi.auth.oauth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

/** A short, browser-bound, single-use bridge. Contains a user id, never a JWT. */
@Component
public class OAuthHandoff {
    static final String PENDING = OAuthHandoff.class.getName() + ".pending";
    private final Clock clock;
    record Pending(UUID userId, Instant expiresAt) {}

    public OAuthHandoff() { this(Clock.systemUTC()); }
    OAuthHandoff(Clock clock) { this.clock = clock; }

    public void stage(HttpServletRequest request, UUID userId) {
        HttpSession session = request.getSession(true);
        synchronized (session) {
            session.setAttribute(PENDING, new AtomicReference<>(new Pending(userId, clock.instant().plusSeconds(60))));
            session.setMaxInactiveInterval(60);
        }
    }

    public UUID consume(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) return null;
        try {
            Object value = session.getAttribute(PENDING);
            // Atomic even when two request wrappers expose different HttpSession
            // facades around the same underlying session attributes.
            Object consumed = value instanceof AtomicReference<?> pending ? pending.getAndSet(null) : null;
            try { session.invalidate(); } catch (IllegalStateException ignored) { }
            if (consumed instanceof Pending pending && clock.instant().isBefore(pending.expiresAt())) return pending.userId();
        } catch (IllegalStateException ignored) { /* Already consumed/invalidated. */ }
        return null;
    }

    public void clear(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            try {
                Object value = session.getAttribute(PENDING);
                if (value instanceof AtomicReference<?> pending) pending.set(null);
                session.removeAttribute(PENDING);
            } catch (IllegalStateException ignored) { }
        }
    }
}
