package vn.thiepcuoi.auth.oauth;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import vn.thiepcuoi.auth.dto.AuthResponse;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OAuthControllerTest {
    private final OAuthProperties properties = new OAuthProperties(null, null, null);
    private final OAuthHandoff handoff = new OAuthHandoff();
    private final OAuthAccountService accounts = mock(OAuthAccountService.class);
    private final OAuthController controller = new OAuthController(new OAuthClientRegistry(properties), properties, handoff, accounts);

    @Test void missingConfigurationReportsOnlyGoogleDisabled() {
        var response = controller.providers(); assertEquals(200, response.getStatusCode().value());
        assertEquals("no-store", response.getHeaders().getCacheControl());
        assertNotNull(response.getBody()); assertEquals(1, response.getBody().data().size());
        assertEquals("google", response.getBody().data().getFirst().id());
        assertTrue(response.getBody().data().stream().noneMatch(OAuthClientRegistry.ProviderStatus::enabled));
    }

    @Test void exactOriginRequiredBeforeConsumingBrowserHandoff() {
        var request = new MockHttpServletRequest(); var id = UUID.randomUUID(); handoff.stage(request, id);
        assertEquals(403, controller.exchange(request).getStatusCode().value());
        request.addHeader("Origin", "https://evil.test"); assertEquals(403, controller.exchange(request).getStatusCode().value());
        verifyNoInteractions(accounts); assertEquals(id, handoff.consume(request));
    }

    @Test void validExchangeReturnsExistingContractOnceAndNeverRedirectsWithToken() {
        var request = new MockHttpServletRequest(); request.addHeader("Origin", properties.frontendUrl());
        var id = UUID.randomUUID(); handoff.stage(request, id);
        when(accounts.complete(id)).thenReturn(AuthResponse.of("app-jwt", 1000L, null));
        var response = controller.exchange(request);
        assertEquals(200, response.getStatusCode().value()); assertNotNull(response.getBody());
        assertEquals("app-jwt", response.getBody().data().token());
        assertNull(response.getHeaders().getLocation()); assertEquals("no-store", response.getHeaders().getCacheControl());
        assertEquals(401, controller.exchange(request).getStatusCode().value()); verify(accounts, times(1)).complete(id);
    }
}
