package vn.thiepcuoi.common.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import vn.thiepcuoi.common.security.JwtAuthenticationFilter;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final List<String> allowedOrigins;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            @Value("${app.cors.allowed-origins}") String origins,
            JwtAuthenticationFilter jwtAuthenticationFilter
    ) {
        this.allowedOrigins = Arrays.stream(origins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList();
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    @Order(2)
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .headers(headers -> headers.addHeaderWriter((request,response) -> {
                    // Generated, escaped template documents run inside our own
                    // editor/preview iframe. All other routes retain the default DENY.
                    if ("GET".equals(request.getMethod()) && request.getRequestURI().matches("/api/v1/templates/[a-fA-F0-9-]{36}/document")) {
                        response.setHeader("X-Frame-Options","SAMEORIGIN");
                        response.setHeader("Content-Security-Policy","frame-ancestors 'self'; object-src 'none'; base-uri 'none'");
                    }
                }))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/v1/admin/**").hasRole("OWNER")
                        .requestMatchers("/api/v1/orders/*/confirm-mock").denyAll()
                        // Only the authentication entry points are public.
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/login", "/api/v1/auth/register",
                                "/api/v1/auth/oauth/exchange").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/auth/oauth/providers").permitAll()
                        // Public templates
                        .requestMatchers(HttpMethod.GET, "/api/v1/templates/**").permitAll()
                        // Public pricing plans
                        .requestMatchers(HttpMethod.GET, "/api/v1/pricing-plans/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/platform/config", "/api/v1/platform/plans").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/webhooks/sepay").permitAll()
                        // Invitations & RSVP endpoints
                        .requestMatchers(HttpMethod.POST, "/api/v1/invitations/*/rsvp").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/invitations/*/rsvp").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/invitations/public/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/invitations/public/*/branding").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/invitations/public/*/share-metadata").permitAll()
                        .requestMatchers(HttpMethod.HEAD, "/api/v1/invitations/public/*/share-metadata").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/invitations/public/*/guest/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/invitations/*/rsvp/public").permitAll()
                        .requestMatchers("/api/v1/invitations/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/guest-responses").permitAll()
                        // Media uploads & static files
                        .requestMatchers("/uploads/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/media/*/content").permitAll()
                        .requestMatchers(HttpMethod.HEAD, "/api/v1/media/*/content").permitAll()
                        .requestMatchers("/api/v1/media/**").authenticated()
                        // Orders & payment
                        .requestMatchers("/api/v1/orders/**").authenticated()
                        // Swagger docs
                        .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                        .anyRequest().authenticated()
                )
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, exception) -> {
                            response.setStatus(401);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"message\":\"Vui lòng đăng nhập\",\"data\":null}");
                        })
                        .accessDeniedHandler((request, response, exception) -> {
                            response.setStatus(403);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"message\":\"Bạn không có quyền truy cập\",\"data\":null}");
                        }))
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With", "Accept"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
