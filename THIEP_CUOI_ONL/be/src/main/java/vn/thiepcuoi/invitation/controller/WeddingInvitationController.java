package vn.thiepcuoi.invitation.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.invitation.dto.CreateInvitationRequest;
import vn.thiepcuoi.invitation.dto.InvitationResponse;
import vn.thiepcuoi.invitation.dto.SaveInvitationRequest;
import vn.thiepcuoi.invitation.dto.PublishInvitationRequest;
import vn.thiepcuoi.invitation.service.WeddingInvitationService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/invitations")
public class WeddingInvitationController {

    private final WeddingInvitationService invitationService;

    public WeddingInvitationController(WeddingInvitationService invitationService) {
        this.invitationService = invitationService;
    }

    @GetMapping("/public/{slug}")
    public ResponseEntity<ApiResponse<InvitationResponse>> getPublicInvitation(@PathVariable String slug) {
        InvitationResponse response = invitationService.getPublicInvitationBySlug(slug);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tải dữ liệu thiệp cưới thành công"));
    }

    @GetMapping("/my-invitations")
    public ResponseEntity<ApiResponse<List<InvitationResponse>>> getMyInvitations(@AuthenticationPrincipal UUID currentUserId) {
        if (currentUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error("Vui lòng đăng nhập"));
        }
        List<InvitationResponse> list = invitationService.getUserInvitations(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok(list, "Lấy danh sách thiệp cưới thành công"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InvitationResponse>> getInvitationById(
            @AuthenticationPrincipal UUID currentUserId,
            @PathVariable UUID id
    ) {
        UUID effectiveUserId = requireOwner(currentUserId);
        InvitationResponse response = invitationService.getInvitationById(effectiveUserId, id);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lấy chi tiết thiệp cưới thành công"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InvitationResponse>> createInvitation(
            @AuthenticationPrincipal UUID currentUserId,
            @Valid @RequestBody CreateInvitationRequest request
    ) {
        UUID effectiveUserId = requireOwner(currentUserId);
        InvitationResponse response = invitationService.createInvitation(effectiveUserId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Tạo thiệp cưới mới thành công"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<InvitationResponse>> saveDraft(
            @AuthenticationPrincipal UUID currentUserId,
            @PathVariable UUID id,
            @Valid @RequestBody SaveInvitationRequest request
    ) {
        UUID effectiveUserId = requireOwner(currentUserId);
        InvitationResponse response = invitationService.saveDraft(effectiveUserId, id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Lưu bản nháp thiệp cưới thành công"));
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<InvitationResponse>> publishInvitation(
            @AuthenticationPrincipal UUID currentUserId,
            @PathVariable UUID id,
            @Valid @RequestBody PublishInvitationRequest request
    ) {
        UUID effectiveUserId = requireOwner(currentUserId);
        InvitationResponse response = invitationService.publishInvitation(effectiveUserId, id, request);
        return ResponseEntity.ok(ApiResponse.ok(response, "Xuất bản thiệp cưới thành công"));
    }

    @PatchMapping("/{invitationId}/template")
    public ResponseEntity<ApiResponse<InvitationResponse>> switchTemplate(
            @AuthenticationPrincipal UUID currentUserId,
            @PathVariable UUID invitationId,
            @RequestParam String templateId
    ) {
        UUID effectiveUserId = requireOwner(currentUserId);
        InvitationResponse response = invitationService.switchTemplatePreservingData(
                effectiveUserId, invitationId, templateId
        );
        return ResponseEntity.ok(ApiResponse.ok(
                response,
                "Đã đổi mẫu thiệp thành công, toàn bộ thông tin cô dâu chú rể và sự kiện được giữ nguyên"
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteInvitation(
            @AuthenticationPrincipal UUID currentUserId,
            @PathVariable UUID id
    ) {
        UUID effectiveUserId = requireOwner(currentUserId);
        invitationService.deleteInvitation(effectiveUserId, id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa thiệp cưới thành công"));
    }
    @PostMapping("/drafts")
    public ResponseEntity<ApiResponse<InvitationResponse>> createDraft(
            @AuthenticationPrincipal UUID owner, @Valid @RequestBody SaveInvitationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(
                invitationService.saveDraft(requireOwner(owner), null, request), "Đã tạo bản nháp"));
    }

    @PostMapping("/{id}/unpublish")
    public ResponseEntity<ApiResponse<InvitationResponse>> unpublish(
            @AuthenticationPrincipal UUID owner, @PathVariable UUID id,
            @Valid @RequestBody PublishInvitationRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(invitationService.unpublishInvitation(requireOwner(owner), id, request), "Đã ngừng xuất bản"));
    }

    private static UUID requireOwner(UUID owner) {
        if (owner == null) throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập");
        return owner;
    }

    @GetMapping("/{id}/revisions")
    public ResponseEntity<ApiResponse<List<vn.thiepcuoi.invitation.dto.InvitationRevisionResponse>>> revisions(
            @AuthenticationPrincipal UUID owner,@PathVariable UUID id) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(ApiResponse.ok(invitationService.getRevisions(requireOwner(owner),id),"Lịch sử bản nháp"));
    }

    @GetMapping("/{id}/revisions/{revisionId}")
    public ResponseEntity<ApiResponse<vn.thiepcuoi.invitation.dto.InvitationDraftSnapshot>> revision(
            @AuthenticationPrincipal UUID owner,@PathVariable UUID id,@PathVariable UUID revisionId) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(ApiResponse.ok(invitationService.getRevision(requireOwner(owner),id,revisionId),"Bản sao khôi phục"));
    }

    @PostMapping("/{id}/revisions/{revisionId}/restore")
    public ResponseEntity<ApiResponse<InvitationResponse>> restoreRevision(
            @AuthenticationPrincipal UUID owner,@PathVariable UUID id,@PathVariable UUID revisionId,
            @Valid @RequestBody PublishInvitationRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(invitationService.restoreRevision(requireOwner(owner),id,revisionId,request.expectedRevision()),"Đã khôi phục thành bản nháp mới"));
    }

}
