package vn.thiepcuoi.admin;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.auth.admin.AdminCrypto;

import java.util.UUID;

@Component
public class AdminOperationsSupport {
    private final JdbcTemplate jdbc;
    public AdminOperationsSupport(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    public UUID actor() {
        var authentication=SecurityContextHolder.getContext().getAuthentication();
        if(authentication==null || authentication.getAuthorities().stream().noneMatch(a->"OWNER_MFA".equals(a.getAuthority())))
            throw new AdminAuthFailure(401,"Vui lòng đăng nhập quản trị và xác thực hai bước.");
        try { return UUID.fromString(authentication.getPrincipal().toString()); }
        catch(IllegalArgumentException invalid) { throw new AdminAuthFailure(401,"Phiên quản trị không hợp lệ."); }
    }
    public String sessionHash() {
        if(!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes))
            throw new AdminAuthFailure(401,"Không có phiên quản trị.");
        HttpServletRequest request=attributes.getRequest(); String token=null;
        if(request.getCookies()!=null) for(var cookie:request.getCookies()) if("lovea_owner_session".equals(cookie.getName())) {
            if(token!=null) throw new AdminAuthFailure(401,"Phiên quản trị không hợp lệ."); token=cookie.getValue();
        }
        if(token==null || !token.matches("[A-Za-z0-9_-]{43}")) throw new AdminAuthFailure(401,"Phiên quản trị đã hết hạn.");
        return AdminCrypto.hash(token);
    }
    public void requireRecentMfa() {
        Integer valid=jdbc.queryForObject("SELECT count(*) FROM admin_auth_sessions WHERE user_id=? AND token_hash=? AND state='AUTHENTICATED' AND revoked_at IS NULL AND expires_at>CURRENT_TIMESTAMP AND COALESCE(reauthenticated_at,created_at)>CURRENT_TIMESTAMP-INTERVAL '15 minutes'",Integer.class,actor(),sessionHash());
        if(valid==null || valid!=1) throw new AdminAuthFailure(403,"STEP_UP_REQUIRED: Vui lòng xác thực lại bằng mã Authenticator để thực hiện thao tác này.");
    }
    public void audit(String action,String resource,String reason) { append(actor(),action,resource,reason); }
    public void auditSystem(String action,String resource,String reason) { append(null,action,resource,reason); }
    private void append(UUID actor,String action,String resource,String reason) {
        if(action==null || action.length()>100 || resource==null || resource.length()>255 || reason==null || reason.isBlank() || reason.length()>1000)
            throw new AdminAuthFailure(400,"Cần lý do hợp lệ cho thao tác quản trị.");
        jdbc.update("INSERT INTO admin_business_audit(id,actor_id,action,resource,reason,correlation_id) VALUES (?,?,?,?,?,?)",UUID.randomUUID(),actor,action,resource,reason.strip(),UUID.randomUUID());
    }
}
