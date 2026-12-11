package vn.thiepcuoi.guest.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.guest.dto.CreateGuestRequest;
import vn.thiepcuoi.guest.dto.GuestResponse;
import vn.thiepcuoi.guest.dto.GuestImportRequest;
import vn.thiepcuoi.guest.dto.GuestImportPreview;
import vn.thiepcuoi.guest.dto.GuestImportResult;
import vn.thiepcuoi.guest.dto.GuestSentRequest;
import vn.thiepcuoi.guest.service.GuestService;

import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/v1/invitations/{invitationId}/guests")
public class GuestController {

    private final GuestService guestService;

    public GuestController(GuestService guestService) {
        this.guestService = guestService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GuestResponse>>> getGuests(
            @AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId
    ) {
        List<GuestResponse> guests = guestService.getGuests(owner, invitationId);
        return ResponseEntity.ok(ApiResponse.ok(guests, "Lấy danh sách khách mời thành công"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<GuestResponse>> createGuest(
            @AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId,
            @Valid @RequestBody CreateGuestRequest req
    ) {
        GuestResponse guest = guestService.createGuest(owner, invitationId, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(guest, "Thêm khách mời thành công"));
    }

    @DeleteMapping("/{guestId}")
    public ResponseEntity<ApiResponse<Void>> deleteGuest(
            @AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId,
            @PathVariable UUID guestId
    ) {
        guestService.deleteGuest(owner, invitationId, guestId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa khách mời thành công"));
    }

    @PutMapping("/{guestId}")
    public ResponseEntity<ApiResponse<GuestResponse>> updateGuest(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId, @PathVariable UUID guestId, @Valid @RequestBody CreateGuestRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(guestService.updateGuest(owner, invitationId, guestId, request), "Đã cập nhật khách mời"));
    }

    @PatchMapping("/{guestId}/sent")
    public ResponseEntity<ApiResponse<GuestResponse>> markSent(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId, @PathVariable UUID guestId, @Valid @RequestBody GuestSentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(guestService.markSent(owner, invitationId, guestId, request.sent()), "Đã cập nhật trạng thái gửi"));
    }

    @PostMapping("/{guestId}/revoke")
    public ResponseEntity<ApiResponse<GuestResponse>> revoke(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId, @PathVariable UUID guestId) {
        return ResponseEntity.ok(ApiResponse.ok(guestService.revokeLink(owner, invitationId, guestId), "Đã thu hồi link riêng"));
    }

    @PostMapping("/{guestId}/regenerate")
    public ResponseEntity<ApiResponse<GuestResponse>> regenerate(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId, @PathVariable UUID guestId) {
        return ResponseEntity.ok(ApiResponse.ok(guestService.regenerateLink(owner, invitationId, guestId), "Đã tạo lại link riêng"));
    }

    @PostMapping("/imports/preview")
    public ResponseEntity<ApiResponse<GuestImportPreview>> preview(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId, @RequestBody GuestImportRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(guestService.previewImport(owner, invitationId, request), "Đã kiểm tra danh sách khách mời"));
    }

    @PostMapping("/imports")
    public ResponseEntity<ApiResponse<GuestImportResult>> importGuests(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId, @RequestBody GuestImportRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(
                guestService.importGuests(owner, invitationId, request), "Đã nhập danh sách khách mời"));
    }

    @GetMapping("/export")
    public ResponseEntity<ApiResponse<List<GuestResponse>>> export(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(ApiResponse.ok(guestService.exportGuests(owner,invitationId),"Dữ liệu khách mời để xuất Excel"));
    }

    @GetMapping("/page")
    public ResponseEntity<ApiResponse<vn.thiepcuoi.guest.dto.GuestPage>> page(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="100") int size) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(ApiResponse.ok(guestService.page(owner,invitationId,page,size,false),"Danh sách khách mời"));
    }

    @GetMapping("/export/page")
    public ResponseEntity<ApiResponse<vn.thiepcuoi.guest.dto.GuestPage>> exportPage(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="500") int size) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(ApiResponse.ok(guestService.page(owner,invitationId,page,size,true),"Dữ liệu khách mời để xuất Excel"));
    }

    public record BulkLinksRequest(List<UUID> guestIds) {}

    @PostMapping("/links/bulk")
    public ResponseEntity<ApiResponse<List<GuestResponse>>> bulkLinks(@AuthenticationPrincipal UUID owner,
            @PathVariable UUID invitationId,@RequestBody BulkLinksRequest request) {
        return ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(ApiResponse.ok(guestService.bulkLinks(owner,invitationId,request.guestIds()),"Link riêng của các khách đã chọn"));
    }
}

