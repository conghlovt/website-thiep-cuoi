package vn.thiepcuoi.plan;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.common.response.ApiResponse;
import java.util.*;

@RestController
@RequestMapping("/api/v1/account")
public class AccountPackageController {
    private final PlanEntitlementService plans;
    private final JdbcTemplate jdbc;
    public AccountPackageController(PlanEntitlementService plans,JdbcTemplate jdbc) {this.plans=plans;this.jdbc=jdbc;}
    @GetMapping({"/package","/entitlements"})
    public ApiResponse<?> account(@AuthenticationPrincipal UUID user) {return ApiResponse.ok(plans.account(user),"Quyền lợi dịch vụ hiện tại");}
    @GetMapping("/support-tickets")
    public ApiResponse<?> tickets(@AuthenticationPrincipal UUID user) {
        if(user==null)throw new PlanFeatureException(401,"AUTHENTICATION_REQUIRED","Vui lòng đăng nhập.");
        return ApiResponse.ok(jdbc.queryForList("SELECT id,subject,status,created_at FROM support_tickets WHERE user_id=? ORDER BY created_at DESC LIMIT 100",user),"Yêu cầu hỗ trợ của bạn");
    }
    @PostMapping("/support-tickets")
    @Transactional
    public ApiResponse<?> createTicket(@AuthenticationPrincipal UUID user,@RequestBody Map<String,Object> body) {
        plans.requireFeature(user,"support.ticket.create");String subject=text(body,"subject",180),message=text(body,"message",6000);
        int count=Objects.requireNonNull(jdbc.queryForObject("SELECT count(*) FROM support_tickets WHERE user_id=? AND created_at>CURRENT_TIMESTAMP-INTERVAL '1 hour'",Integer.class,user));
        if(count>=5)throw new PlanFeatureException(429,"REQUEST_LIMIT_REACHED","Bạn đã gửi nhiều yêu cầu gần đây. Vui lòng thử lại sau.");
        UUID id=UUID.randomUUID();jdbc.update("INSERT INTO support_tickets(id,user_id,subject,body) VALUES(?,?,?,?)",id,user,subject,message);
        return ApiResponse.ok(Map.of("id",id,"status","OPEN"),"Đã gửi yêu cầu hỗ trợ kỹ thuật");
    }
    private static String text(Map<String,Object> body,String key,int max) {
        if(!(body.get(key) instanceof String value)||value.isBlank()||value.length()>max||value.indexOf('\0')>=0)throw new PlanFeatureException(422,"INVALID_SUPPORT_REQUEST","Vui lòng điền đầy đủ nội dung hỗ trợ hợp lệ.");return value.strip();
    }
}
