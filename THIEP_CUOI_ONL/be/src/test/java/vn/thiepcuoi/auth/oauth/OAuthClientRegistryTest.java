package vn.thiepcuoi.auth.oauth;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class OAuthClientRegistryTest {
    private OAuthProperties properties(OAuthProperties.Provider google) {
        return new OAuthProperties("http://localhost:5183", "http://localhost:5183", google);
    }

    @Test void missingAndPartialCredentialsStayDisabledWithoutPlaceholderClients() {
        var registry = new OAuthClientRegistry(properties(new OAuthProperties.Provider("id-only", "")));
        assertEquals(1, registry.statuses().size());
        assertEquals("google", registry.statuses().getFirst().id());
        assertTrue(registry.statuses().stream().noneMatch(OAuthClientRegistry.ProviderStatus::enabled));
        assertTrue(registry.statuses().stream().allMatch(p -> p.authorizationUrl() == null));
        assertNull(registry.findByRegistrationId("google")); assertFalse(registry.iterator().hasNext());
    }

    @Test void configuredGoogleUsesServerCodeFlowAndExactCallbackWithoutFacebookRegistration() {
        var configured = new OAuthProperties.Provider("test-client", "test-secret");
        var registry = new OAuthClientRegistry(properties(configured));
        var google = registry.findByRegistrationId("google");
        assertEquals("authorization_code", google.getAuthorizationGrantType().getValue());
        assertEquals("http://localhost:5183/login/oauth2/code/{registrationId}", google.getRedirectUri());
        assertEquals("https://accounts.google.com", google.getProviderDetails().getIssuerUri());
        assertTrue(google.getScopes().contains("openid")); assertNotNull(google.getProviderDetails().getJwkSetUri());
        assertNull(registry.findByRegistrationId("facebook"));
        assertEquals(1, registry.statuses().size());
        assertEquals("google", registry.statuses().getFirst().id());
        assertTrue(registry.statuses().stream().allMatch(OAuthClientRegistry.ProviderStatus::enabled));
    }

    @Test void callbackOriginsCannotSmugglePathsQueriesOrProviderUrls() {
        assertThrows(IllegalArgumentException.class, () -> new OAuthProperties("https://safe.test/?next=https://evil.test", null, null));
        assertThrows(IllegalArgumentException.class, () -> new OAuthProperties("https://safe.test/path", null, null));
        assertThrows(IllegalArgumentException.class, () -> new OAuthProperties("https://user@safe.test", null, null));
    }
}
