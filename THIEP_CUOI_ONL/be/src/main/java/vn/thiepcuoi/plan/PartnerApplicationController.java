package vn.thiepcuoi.plan;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.admin.AdminOperationsSupport;
import vn.thiepcuoi.common.response.ApiResponse;

@RestController
@RequestMapping("/api/v1")
public class PartnerApplicationController {
    private final JdbcTemplate db;
    private final AdminOperationsSupport admin;

    public PartnerApplicationController(JdbcTemplate db, AdminOperationsSupport admin) {
        this.db = db;
        this.admin = admin;
    }

    @GetMapping("/account/partners")
    public ApiResponse<?> mine(@AuthenticationPrincipal UUID user) {
        requireUser(user);
        return ApiResponse.ok(db.queryForList("""
            SELECT DISTINCT ON (program) id,program,status,contact,reply,created_at
            FROM partner_applications WHERE user_id=? ORDER BY program,created_at DESC
            """, user), "Đăng ký của bạn");
    }

    @PostMapping("/account/partners")
    @Transactional
    public ApiResponse<?> apply(@AuthenticationPrincipal UUID user, @RequestBody Map<String,Object> body) {
        requireUser(user);
        String program = field(body,"program",16);
        String contact = field(body,"contact",160);
        String message = field(body,"message",1000);
        if (!Set.of("STUDIO","AFFILIATE").contains(program) || contact.length()<5 || !Boolean.TRUE.equals(body.get("consent")))
            throw invalid();
        UUID id = UUID.randomUUID();
        int rows = db.update("""
            INSERT INTO partner_applications(id,user_id,program,contact,message)
            VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING
            """, id,user,program,contact,message);
        if (rows == 0) throw new PlanFeatureException(409,"ALREADY_APPLIED","Bạn đã đăng ký chương trình này.");
        return ApiResponse.ok(Map.of("id",id,"status","PENDING"),"Đã nhận đăng ký");
    }

    @GetMapping("/admin/packages/partners")
    public ApiResponse<?> pending() {
        admin.actor();
        return ApiResponse.ok(db.queryForList("""
            SELECT a.id,a.program,a.contact,a.message,a.created_at,u.full_name
            FROM partner_applications a JOIN users u ON u.id=a.user_id
            WHERE a.status='PENDING' ORDER BY a.created_at LIMIT 100
            """),"Đăng ký chờ duyệt");
    }

    @PatchMapping("/admin/packages/partners/{id}")
    @Transactional
    public ApiResponse<?> review(@PathVariable UUID id, @RequestBody Map<String,Object> body) {
        admin.requireRecentMfa();
        String status = field(body,"status",16);
        String reply = field(body,"reply",500);
        if (!Set.of("APPROVED","REJECTED").contains(status)) throw invalid();
        int rows = db.update("""
            UPDATE partner_applications SET status=?,reply=?,reviewed_at=CURRENT_TIMESTAMP
            WHERE id=? AND status='PENDING'
            """,status,reply,id);
        if (rows != 1) throw new PlanFeatureException(409,"NOT_PENDING","Đăng ký không còn chờ duyệt.");
        admin.audit("PARTNER_"+status,"partner:"+id,"Xét duyệt đăng ký đối tác");
        return ApiResponse.ok(Map.of("status",status),"Đã cập nhật đăng ký");
    }

    private static void requireUser(UUID user) {
        if (user == null) throw new PlanFeatureException(401,"AUTHENTICATION_REQUIRED","Vui lòng đăng nhập.");
    }

    private static String field(Map<String,Object> body, String key, int max) {
        if (!(body.get(key) instanceof String text) || text.isBlank() || text.length()>max || text.indexOf('\0')>=0)
            throw invalid();
        return text.strip();
    }

    private static PlanFeatureException invalid() {
        return new PlanFeatureException(422,"INVALID_APPLICATION","Kiểm tra chương trình, thông tin liên hệ và nội dung đăng ký.");
    }
}
