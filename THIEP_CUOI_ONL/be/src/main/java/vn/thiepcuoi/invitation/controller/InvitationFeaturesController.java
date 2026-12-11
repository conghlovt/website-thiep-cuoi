package vn.thiepcuoi.invitation.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/** Explicit, owner-scoped authorization. Image rendering remains in the existing browser renderer. */
@RestController
@RequestMapping("/api/v1/invitations/{invitationId}")
public class InvitationFeaturesController {
    private final WeddingInvitationRepository invitations;
    private final PlanEntitlementService plans;
    private final JdbcTemplate jdbc;

    public InvitationFeaturesController(WeddingInvitationRepository invitations,PlanEntitlementService plans,JdbcTemplate jdbc) {
        this.invitations=invitations;this.plans=plans;this.jdbc=jdbc;
    }

    @PostMapping("/exports/image")
    @Transactional
    public ResponseEntity<?> authorizeImage(@AuthenticationPrincipal UUID owner,@PathVariable UUID invitationId) {
        owned(owner,invitationId);
        plans.requireFeature(owner,"invitation.export.image");
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .body(ApiResponse.ok(Map.of("authorized",true,"invitationId",invitationId,"authorizedAt",Instant.now()),"Cho phép xuất ảnh thiệp"));
    }

    @GetMapping("/analytics")
    @Transactional
    public ResponseEntity<?> analytics(@AuthenticationPrincipal UUID owner,@PathVariable UUID invitationId,
            @RequestParam(defaultValue="false") boolean advanced) {
        var invitation=owned(owner,invitationId);
        plans.requireFeature(owner,advanced?"analytics.view.advanced":"analytics.view.basic");
        var result=new LinkedHashMap<String,Object>();
        result.put("viewCount",invitation.getViewCount());
        result.put("responses",jdbc.queryForMap("SELECT count(*) FILTER(WHERE response_kind='RSVP') AS total, count(*) FILTER(WHERE response_kind='RSVP' AND attendance_status='ATTENDING') AS attending, count(*) FILTER(WHERE response_kind='RSVP' AND attendance_status='DECLINED') AS declined, COALESCE(sum(attendee_count) FILTER(WHERE response_kind='RSVP' AND attendance_status='ATTENDING'),0) AS attendees FROM guest_responses WHERE invitation_id=?",invitationId));
        if(advanced) {
            result.put("guestViews",jdbc.queryForMap("SELECT count(*) AS guests, count(*) FILTER(WHERE open_count>0) AS opened, COALESCE(sum(open_count),0) AS opens, max(last_opened_at) AS last_opened_at FROM guests WHERE invitation_id=?",invitationId));
            result.put("responsesByDay",jdbc.queryForList("SELECT (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS day,count(*) AS responses FROM guest_responses WHERE invitation_id=? AND response_kind='RSVP' GROUP BY 1 ORDER BY 1 DESC LIMIT 366",invitationId));
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(result,"Thống kê thiệp cưới"));
    }

    private vn.thiepcuoi.invitation.entity.WeddingInvitationEntity owned(UUID owner,UUID invitation) {
        if(owner==null)throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập.");
        return invitations.findByIdAndUserId(invitation,owner).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thiệp cưới của bạn."));
    }
}
