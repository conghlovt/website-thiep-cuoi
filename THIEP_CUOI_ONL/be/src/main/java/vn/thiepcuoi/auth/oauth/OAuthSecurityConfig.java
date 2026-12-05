package vn.thiepcuoi.auth.oauth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizationRequestRepository;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestRedirectFilter;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.NullSecurityContextRepository;
import org.springframework.security.web.savedrequest.NullRequestCache;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(OAuthProperties.class)
public class OAuthSecurityConfig {
    @Bean
    @Order(1)
    SecurityFilterChain oauthSecurityFilterChain(HttpSecurity http, OAuthClientRegistry clients,
            OAuthLoginHandlers handlers, OAuthHandoff handoff, OAuthProperties properties,
            CorsConfigurationSource corsConfigurationSource) throws Exception {
        http.securityMatcher("/oauth2/authorization/**", "/login/oauth2/code/**")
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                        .sessionFixation(fixation -> fixation.changeSessionId()))
                .securityContext(context -> context.securityContextRepository(new NullSecurityContextRepository()))
                .requestCache(cache -> cache.requestCache(new NullRequestCache()))
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .oauth2Login(oauth -> oauth
                        .clientRegistrationRepository(clients)
                        .authorizedClientRepository(discardProviderTokens())
                        .loginPage(properties.frontendUrl() + "/dang-nhap")
                        .authorizationEndpoint(endpoint -> endpoint.authorizationRequestRepository(authorizationRequests(handoff)))
                        .successHandler(handlers).failureHandler(handlers))
                .addFilterBefore(new OncePerRequestFilter() {
                    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                            FilterChain chain) throws ServletException, IOException {
                        String authorizationPrefix = request.getContextPath() + "/oauth2/authorization/";
                        String callbackPrefix = request.getContextPath() + "/login/oauth2/code/";
                        String uri = request.getRequestURI();
                        String id = uri.startsWith(authorizationPrefix) ? uri.substring(authorizationPrefix.length())
                                : uri.startsWith(callbackPrefix) ? uri.substring(callbackPrefix.length()) : null;
                        if (id != null && clients.findByRegistrationId(id) == null) {
                            handlers.fail(request, response, "provider_unavailable"); return;
                        }
                        chain.doFilter(request, response);
                    }
                }, OAuth2AuthorizationRequestRedirectFilter.class);
        return http.build();
    }

    static AuthorizationRequestRepository<OAuth2AuthorizationRequest> authorizationRequests(OAuthHandoff handoff) {
        var delegate = new HttpSessionOAuth2AuthorizationRequestRepository();
        return new AuthorizationRequestRepository<>() {
            @Override public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
                return delegate.loadAuthorizationRequest(request);
            }
            @Override public void saveAuthorizationRequest(OAuth2AuthorizationRequest authorizationRequest,
                    HttpServletRequest request, HttpServletResponse response) {
                if (authorizationRequest != null) handoff.clear(request);
                delegate.saveAuthorizationRequest(authorizationRequest, request, response);
            }
            @Override public OAuth2AuthorizationRequest removeAuthorizationRequest(HttpServletRequest request,
                    HttpServletResponse response) {
                return delegate.removeAuthorizationRequest(request, response);
            }
        };
    }

    static OAuth2AuthorizedClientRepository discardProviderTokens() {
        return new OAuth2AuthorizedClientRepository() {
            @Override public <T extends OAuth2AuthorizedClient> T loadAuthorizedClient(String id,
                    Authentication principal, HttpServletRequest request) { return null; }
            @Override public void saveAuthorizedClient(OAuth2AuthorizedClient client, Authentication principal,
                    HttpServletRequest request, HttpServletResponse response) { /* Login-only: no provider token retention. */ }
            @Override public void removeAuthorizedClient(String id, Authentication principal,
                    HttpServletRequest request, HttpServletResponse response) { }
        };
    }
}
