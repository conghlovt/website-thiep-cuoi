package vn.thiepcuoi.auth.oauth;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpSession;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class OAuthHandoffTest {
    private final Instant now = Instant.parse("2026-12-04T00:00:00Z");
    private final OAuthHandoff bridge = new OAuthHandoff(Clock.fixed(now, ZoneOffset.UTC));

    @Test void consumesOnceAndInvalidatesTemporarySession() {
        var request = new MockHttpServletRequest(); var id = UUID.randomUUID();
        bridge.stage(request, id); var session = (MockHttpSession) request.getSession(false);
        assertEquals(id, bridge.consume(request));
        assertTrue(session.isInvalid()); assertNull(bridge.consume(request));
    }

    @Test void expiresAtSixtySecondsWithoutMintingAnotherHandoff() {
        var request = new MockHttpServletRequest(); bridge.stage(request, UUID.randomUUID());
        var later = new OAuthHandoff(Clock.fixed(now.plusSeconds(60), ZoneOffset.UTC));
        assertNull(later.consume(request)); assertNull(bridge.consume(request));
    }

    @Test void unrelatedBrowserCannotRedeemPendingLogin() {
        var first = new MockHttpServletRequest(); var second = new MockHttpServletRequest(); var id = UUID.randomUUID();
        bridge.stage(first, id); assertNull(bridge.consume(second)); assertEquals(id, bridge.consume(first));
    }

    @Test void parallelExchangesHaveExactlyOneWinner() throws Exception {
        var request = new MockHttpServletRequest(); var id = UUID.randomUUID(); bridge.stage(request, id);
        var session = request.getSession(false);
        Callable<UUID> exchange = () -> { var r = new MockHttpServletRequest(); r.setSession(session); return bridge.consume(r); };
        try (var executor = Executors.newFixedThreadPool(2)) {
            var results = executor.invokeAll(List.of(exchange, exchange));
            long winners = results.stream().filter(f -> { try { return id.equals(f.get()); } catch (Exception e) { throw new RuntimeException(e); } }).count();
            assertEquals(1, winners);
        }
    }
}
