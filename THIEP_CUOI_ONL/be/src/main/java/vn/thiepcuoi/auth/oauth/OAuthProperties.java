package vn.thiepcuoi.auth.oauth;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.net.URI;

@ConfigurationProperties(prefix = "app.oauth")
public record OAuthProperties(
        String frontendUrl,
        String callbackOrigin,
        Provider google
) {
    public record Provider(String clientId, String clientSecret) {
        public boolean configured() {
            return clientId != null && !clientId.isBlank() && clientSecret != null && !clientSecret.isBlank();
        }
    }

    public OAuthProperties {
        frontendUrl = origin(frontendUrl == null ? "http://localhost:5183" : frontendUrl);
        callbackOrigin = origin(callbackOrigin == null ? frontendUrl : callbackOrigin);
        google = google == null ? new Provider("", "") : google;
    }

    private static String origin(String value) {
        URI uri = URI.create(value.trim());
        if (!("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))
                || uri.getHost() == null || uri.getRawUserInfo() != null
                || uri.getRawQuery() != null || uri.getRawFragment() != null
                || !(uri.getPath().isEmpty() || "/".equals(uri.getPath()))) {
            throw new IllegalArgumentException("OAuth frontend/callback URL must be an absolute HTTP(S) origin");
        }
        return uri.getScheme() + "://" + uri.getRawAuthority();
    }

    public String successUrl() { return frontendUrl + "/dang-nhap?oauth=success"; }
    public String failureUrl(String reason) { return frontendUrl + "/dang-nhap?oauth=error&reason=" + reason; }
}
