package vn.thiepcuoi.auth.admin;

import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/** Bounded single-instance limiter; no raw emails/IPs are retained as keys. */
@Component
public class AdminRateLimiter {
    private record Window(long expires, int count) { }
    private final Map<String,Window> windows = new HashMap<>();
    public synchronized void take(String key, int limit, int seconds, Instant now) {
        long time = now.getEpochSecond();
        windows.entrySet().removeIf(entry -> entry.getValue().expires <= time);
        String hashed = AdminCrypto.hash(key); Window current = windows.get(hashed);
        if (current != null && current.count >= limit) throw throttled((int)Math.max(1,current.expires-time));
        if (current == null && windows.size() >= 4096) throw throttled(seconds);
        windows.put(hashed,new Window(current == null ? time+seconds : current.expires,current == null ? 1 : current.count+1));
    }
    synchronized void clear(String key) { windows.remove(AdminCrypto.hash(key)); }
    private static AdminAuthFailure throttled(int seconds) { return new AdminAuthFailure(429,"Quá nhiều lần thử. Vui lòng thử lại sau.",seconds); }
}
