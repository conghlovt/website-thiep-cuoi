package vn.thiepcuoi.plan;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.admin.AdminOperationsSupport;
import vn.thiepcuoi.common.response.ApiResponse;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin/packages")
public class OwnerPackageController {
    private final PlanEntitlementService plans;
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final AdminOperationsSupport operations;
    private final Clock clock;
    public OwnerPackageController(PlanEntitlementService plans,JdbcTemplate jdbc,ObjectMapper json,AdminOperationsSupport operations,Clock clock) {this.plans=plans;this.jdbc=jdbc;this.json=json;this.operations=operations;this.clock=clock;}
    @GetMapping("/{user}")
    @Transactional
    public ApiResponse<?> account(@PathVariable UUID user) {
        operations.actor();var result=new LinkedHashMap<>(plans.account(user));
        result.put("history",jdbc.queryForList("SELECT id,plan_code,status,granted_at,activated_at,purchased_at,expires_at,legacy_terms FROM entitlement_grants WHERE user_id=? ORDER BY granted_at DESC LIMIT 100",user));
        return ApiResponse.ok(result,"Dịch vụ khách hàng");
    }
    @PostMapping("/{user}/adjust")
    @Transactional
    public ApiResponse<?> adjust(@PathVariable UUID user,@RequestBody Map<String,Object> body) {
        operations.requireRecentMfa();UUID actor=operations.actor();String reason=Objects.toString(body.get("reason"),"").strip();
        if(reason.length()<5||reason.length()>500||!Boolean.TRUE.equals(body.get("confirmed")))throw new PlanFeatureException(422,"ADJUSTMENT_CONFIRMATION_REQUIRED","Cần xác nhận và ghi rõ lý do điều chỉnh.");
        var current=plans.current(user);UUID previous=UUID.fromString(current.get("grantId").toString());String action=Objects.toString(body.get("action"),"");
        UUID next=previous;
        if(Set.of("SUSPEND","REVOKE","RESUME").contains(action)) {
            String state=switch(action){case "SUSPEND"->"SUSPENDED";case "REVOKE"->"REVOKED";default->"ACTIVE";};
            if("RESUME".equals(action)&&current.get("expiresAt") instanceof Instant expiry&&!expiry.isAfter(clock.instant()))throw new PlanFeatureException(409,"PACKAGE_EXPIRED","Cần gia hạn rõ ràng thay vì khôi phục một gói đã hết hạn.");
            jdbc.update("UPDATE entitlement_grants SET status=? WHERE id=?",state,previous);
        } else if(Set.of("ACTIVATE","EXTEND","QUOTA").contains(action)) {
            String code=Objects.toString(body.getOrDefault("planCode",current.get("code")));
            if(!"ACTIVATE".equals(action)&&!code.equals(current.get("code")))throw new PlanFeatureException(422,"INVALID_ADJUSTMENT","Gia hạn và điều chỉnh quota không được đổi mã gói.");
            if(!Set.of("FREE","BASIC","VIP").contains(code))throw new PlanFeatureException(422,"INVALID_PLAN","Chỉ có thể cấp các gói hiện hành.");
            Map<String,Object> snapshot;
            if("ACTIVATE".equals(action))snapshot=jdbc.queryForObject("SELECT configuration::text FROM pricing_plans WHERE code=?",(r,n)->json.readValue(r.getString(1),new tools.jackson.core.type.TypeReference<LinkedHashMap<String,Object>>(){}),code);
            else {snapshot=new LinkedHashMap<>(current);for(String field:List.of("grantId","status","expiresAt","activatedAt","firstPublishedAt","legacyTerms","planVersion"))snapshot.remove(field);}
            if(snapshot==null)throw new PlanFeatureException(422,"INVALID_PLAN","Không tìm thấy gói dịch vụ.");
            if(body.containsKey("maxInvitations")) {
                Object cap=body.get("maxInvitations");if(!(cap instanceof Number n)||n.intValue()<1||n.intValue()>10000||n.doubleValue()!=n.intValue())throw new PlanFeatureException(422,"INVALID_QUOTA","Hạn mức thiệp không hợp lệ.");snapshot.put("maxInvitations",n.intValue());
            }
            Instant now=clock.instant(),expiry=PlanEntitlementService.expiry(now,snapshot);
            if("QUOTA".equals(action))expiry=(Instant)current.get("expiresAt");
            if("EXTEND".equals(action)) {
                if(!"BASIC".equals(code))throw new PlanFeatureException(422,"INVALID_EXTENSION","Gia hạn có ngày kết thúc chỉ áp dụng cho Basic.");
                Object raw=body.get("years");if(!(raw instanceof Number years)||years.intValue()<1||years.intValue()>20||years.doubleValue()!=years.intValue())throw new PlanFeatureException(422,"INVALID_EXTENSION","Số năm gia hạn không hợp lệ.");
                Instant from=current.get("expiresAt") instanceof Instant old&&old.isAfter(now)?old:now;expiry=from.atZone(ZoneId.of("Asia/Ho_Chi_Minh")).plusYears(years.intValue()).toInstant();
            }
            if("FREE".equals(code)&&current.get("firstPublishedAt") instanceof Instant first)expiry=first.plus(Duration.ofHours(((Number)snapshot.getOrDefault("durationValue",72)).longValue()));
            next=UUID.randomUUID();snapshot.put("manualAdjustment",true);
            String grantStatus="QUOTA".equals(action)?Objects.toString(current.get("status")):"ACTIVE";
            Instant activated="QUOTA".equals(action)&&current.get("activatedAt") instanceof Instant old?old:now;
            jdbc.update("INSERT INTO entitlement_grants(id,user_id,plan_code,benefits,status,activated_at,previous_grant_id,expires_at,legacy_terms) VALUES(?,?,?,?::jsonb,?,?,?,?,?)",next,user,code,json.writeValueAsString(snapshot),grantStatus,Timestamp.from(activated),previous,expiry==null?null:Timestamp.from(expiry),Boolean.TRUE.equals(current.get("legacyTerms"))&&!"ACTIVATE".equals(action));
            jdbc.update("UPDATE users SET current_entitlement_id=?,plan_tier=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",next,code,user);
        } else throw new PlanFeatureException(422,"INVALID_ADJUSTMENT","Thao tác điều chỉnh không hợp lệ.");
        jdbc.update("INSERT INTO package_adjustments(id,user_id,actor_id,action,reason,previous_grant_id,next_grant_id,snapshot) VALUES(?,?,?,?,?,?,?,?::jsonb)",UUID.randomUUID(),user,actor,action,reason,previous,next,json.writeValueAsString(body));
        operations.audit("PACKAGE_"+action,user.toString(),reason);return ApiResponse.ok(plans.account(user),"Đã điều chỉnh dịch vụ và lưu lịch sử");
    }
    @GetMapping("/support-tickets")
    public ApiResponse<?> tickets() {operations.actor();return ApiResponse.ok(jdbc.queryForList("SELECT t.id,t.user_id,u.full_name,t.subject,t.body,t.status,t.created_at FROM support_tickets t JOIN users u ON u.id=t.user_id ORDER BY t.created_at DESC LIMIT 200"),"Yêu cầu hỗ trợ kỹ thuật");}
    @GetMapping("/metrics")
    @Transactional(readOnly=true)
    public ApiResponse<?> metrics() {
        operations.actor();var result=new LinkedHashMap<String,Object>();
        result.put("accountsByPlan",jdbc.queryForList("SELECT COALESCE(g.plan_code,u.plan_tier) AS plan_code,count(*) AS accounts FROM users u LEFT JOIN entitlement_grants g ON g.id=u.current_entitlement_id WHERE u.role='USER' GROUP BY 1 ORDER BY 1"));
        result.put("verifiedPurchases",jdbc.queryForList("SELECT o.plan_code,count(*) AS purchases,COALESCE(sum(p.amount_vnd),0) AS received_vnd FROM order_payments p JOIN pricing_orders o ON o.id=p.order_id GROUP BY o.plan_code ORDER BY o.plan_code"));
        result.put("expiringPackages",jdbc.queryForObject("SELECT count(*) FROM users u JOIN entitlement_grants g ON g.id=u.current_entitlement_id WHERE g.status='ACTIVE' AND g.expires_at>? AND g.expires_at<=?",Long.class,Timestamp.from(clock.instant()),Timestamp.from(clock.instant().plus(Duration.ofDays(30)))));
        result.put("activeInvitations",jdbc.queryForObject("SELECT count(*) FROM wedding_invitations i JOIN users u ON u.id=i.user_id LEFT JOIN entitlement_grants g ON g.id=u.current_entitlement_id WHERE i.is_published=true AND u.account_status='ACTIVE' AND (g.id IS NULL OR (g.status IN ('ACTIVE','LEGACY_REVIEW_REQUIRED') AND (g.expires_at IS NULL OR g.expires_at>?)))",Long.class,Timestamp.from(clock.instant())));
        return ApiResponse.ok(result,"Số liệu gói dịch vụ thực tế");
    }
    @PatchMapping("/support-tickets/{id}")
    @Transactional
    public ApiResponse<?> ticket(@PathVariable UUID id,@RequestBody Map<String,Object> body) {
        operations.requireRecentMfa();String state=Objects.toString(body.get("status")),reason=Objects.toString(body.get("reason"),"").strip();
        if(!Set.of("OPEN","IN_PROGRESS","RESOLVED").contains(state)||reason.length()<5||reason.length()>500)throw new PlanFeatureException(422,"INVALID_SUPPORT_REQUEST","Trạng thái và lý do không hợp lệ.");
        if(jdbc.update("UPDATE support_tickets SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",state,id)!=1)throw new PlanFeatureException(404,"NOT_FOUND","Không tìm thấy yêu cầu hỗ trợ.");
        operations.audit("SUPPORT_TICKET_UPDATED",id.toString(),reason);return ApiResponse.ok(Map.of("id",id,"status",state),"Đã cập nhật yêu cầu");
    }
}
