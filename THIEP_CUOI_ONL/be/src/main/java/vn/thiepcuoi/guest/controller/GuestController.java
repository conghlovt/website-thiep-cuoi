package vn.thiepcuoi.guest.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.guest.dto.CreateGuestRequest;
import vn.thiepcuoi.guest.dto.GuestResponse;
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
}

