package vn.thiepcuoi.auth.oauth;

import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.stereotype.Component;

import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class OAuthClientRegistry implements ClientRegistrationRepository, Iterable<ClientRegistration> {
    private final Map<String, ClientRegistration> clients = new LinkedHashMap<>();
    public record ProviderStatus(String id, boolean enabled, String authorizationUrl) {}

    public OAuthClientRegistry(OAuthProperties properties) {
        String redirect = properties.callbackOrigin() + "/login/oauth2/code/{registrationId}";
        if (properties.google().configured()) {
            clients.put("google", CommonOAuth2Provider.GOOGLE.getBuilder("google")
                    .clientId(properties.google().clientId().trim())
                    .clientSecret(properties.google().clientSecret())
                    .redirectUri(redirect).scope("openid", "profile", "email")
                    .issuerUri("https://accounts.google.com").build());
        }
    }

    @Override public ClientRegistration findByRegistrationId(String id) { return clients.get(id); }
    @Override public Iterator<ClientRegistration> iterator() { return clients.values().iterator(); }
    public List<ProviderStatus> statuses() {
        return List.of(status("google"));
    }
    private ProviderStatus status(String id) {
        boolean enabled = clients.containsKey(id);
        return new ProviderStatus(id, enabled, enabled ? "/oauth2/authorization/" + id : null);
    }
}
