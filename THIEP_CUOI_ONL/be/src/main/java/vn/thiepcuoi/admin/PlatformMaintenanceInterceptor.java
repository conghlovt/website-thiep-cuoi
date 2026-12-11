package vn.thiepcuoi.admin;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.admin.commerce.AdminCommerceService;
import vn.thiepcuoi.common.response.ApiResponse;

/** Maintenance stops new public invitation creation while preserving existing/public invitations. */
@Component
public class PlatformMaintenanceInterceptor implements HandlerInterceptor,WebMvcConfigurer {
    private final AdminCommerceService commerce;
    private final ObjectMapper json;
    public PlatformMaintenanceInterceptor(AdminCommerceService commerce,ObjectMapper json) {this.commerce=commerce;this.json=json;}
    @Override public void addInterceptors(InterceptorRegistry registry) {registry.addInterceptor(this).addPathPatterns("/api/v1/invitations","/api/v1/invitations/drafts");}
    @Override public boolean preHandle(HttpServletRequest request,HttpServletResponse response,Object handler) throws Exception {
        if("POST".equals(request.getMethod()) && Boolean.TRUE.equals(commerce.publicGeneral().get("maintenanceMode"))) {
            response.setStatus(503);response.setContentType("application/json;charset=UTF-8");response.setHeader("Cache-Control","no-store");
            response.getWriter().write(json.writeValueAsString(ApiResponse.error("Tạo thiệp mới đang bảo trì. Các thiệp đã xuất bản vẫn hoạt động; vui lòng thử lại sau.")));return false;
        }
        return true;
    }
}
