package vn.thiepcuoi.auth.admin;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.filter.CorsFilter;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.response.ApiResponse;
import java.io.IOException;
import java.util.*;

@Configuration(proxyBeanMethods=false)
public class AdminSecurityConfig {
    @Bean @Order(0)
    SecurityFilterChain adminSecurity(HttpSecurity http,AdminAuthService service,ObjectMapper json,
            @Value("${app.admin.allowed-origins:http://localhost:5184,http://127.0.0.1:5184}") String configuredOrigins) throws Exception {
        var origins=Arrays.stream(configuredOrigins.split(",")).map(String::strip).filter(s->!s.isBlank()).toList();
        CorsConfiguration cors=new CorsConfiguration(); cors.setAllowedOrigins(origins); cors.setAllowCredentials(true);
        cors.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS")); cors.setAllowedHeaders(List.of("Content-Type","X-Admin-CSRF"));
        UrlBasedCorsConfigurationSource source=new UrlBasedCorsConfigurationSource(); source.registerCorsConfiguration("/**",cors);
        http.securityMatcher("/api/v1/admin-auth/**","/api/v1/admin/**")
                .cors(c->c.configurationSource(source)).csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a->a.requestMatchers(HttpMethod.GET,"/api/v1/admin-auth/session").permitAll()
                        .requestMatchers(HttpMethod.POST,"/api/v1/admin-auth/login","/api/v1/admin-auth/mfa/enroll","/api/v1/admin-auth/mfa/verify","/api/v1/admin-auth/mfa/recover","/api/v1/admin-auth/logout","/api/v1/admin-auth/logout-all").permitAll()
                        .anyRequest().hasAuthority("OWNER_MFA"))
                .exceptionHandling(e->e.authenticationEntryPoint((request,response,failure)->write(json,response,401,"Vui lòng đăng nhập quản trị.",0))
                        .accessDeniedHandler((request,response,failure)->write(json,response,403,"Bạn không có quyền truy cập quản trị.",0)))
                .addFilterBefore(new OncePerRequestFilter() {
                    @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain) throws ServletException,IOException {
                        response.setHeader("Cache-Control","no-store"); response.setHeader("X-Content-Type-Options","nosniff");
                        try {
                            String origin=request.getHeader("Origin"); boolean unsafe=!Set.of("GET","HEAD","OPTIONS").contains(request.getMethod());
                            if((origin!=null && !origins.contains(origin)) || (unsafe && origin==null)) throw new AdminAuthFailure(403,"Yêu cầu không đến từ trang quản trị đã cấu hình.");
                            if("OPTIONS".equals(request.getMethod())) { chain.doFilter(request,response); return; }
                            String raw=AdminAuthController.token(request);
                            var session=service.context(raw);
                            boolean login="POST".equals(request.getMethod()) && request.getRequestURI().equals(request.getContextPath()+"/api/v1/admin-auth/login");
                            if(login) {
                                boolean validJson=false;
                                try { validJson=request.getContentType()!=null && MediaType.APPLICATION_JSON.isCompatibleWith(MediaType.parseMediaType(request.getContentType())); }
                                catch(IllegalArgumentException ignored) { }
                                if(!validJson) throw new AdminAuthFailure(415,"Yêu cầu đăng nhập phải là JSON.");
                            } else if(unsafe) {
                                if(session.isEmpty()) throw new AdminAuthFailure(401,"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
                                if(!AdminCrypto.same(AdminCrypto.csrf(raw),request.getHeader("X-Admin-CSRF"))) throw new AdminAuthFailure(403,"Yêu cầu xác thực phiên chưa hợp lệ. Hãy tải lại trang.");
                            }
                            if(session.filter(s->"AUTHENTICATED".equals(s.state())).isPresent()) {
                                SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session.get().userId(),null,List.of(new SimpleGrantedAuthority("ROLE_OWNER"),new SimpleGrantedAuthority("OWNER_MFA"))));
                            }
                            chain.doFilter(request,response);
                        } catch(AdminAuthFailure failure) { write(json,response,failure.status(),failure.getMessage(),failure.retryAfter()); }
                    }
                },CorsFilter.class);
        return http.build();
    }
    private static void write(ObjectMapper json,HttpServletResponse response,int status,String message,int retry) throws IOException {
        response.setStatus(status); response.setContentType("application/json;charset=UTF-8"); response.setHeader("Cache-Control","no-store");
        if(retry>0) response.setHeader("Retry-After",String.valueOf(retry));
        response.getWriter().write(json.writeValueAsString(ApiResponse.error(message)));
    }
}
