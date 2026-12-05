package vn.thiepcuoi.rsvp.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.rsvp.dto.GuestResponseDto;
import vn.thiepcuoi.rsvp.dto.PublicWishDto;
import vn.thiepcuoi.rsvp.dto.SubmitRsvpRequest;
import vn.thiepcuoi.rsvp.service.RsvpService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class RsvpController {

    private final RsvpService rsvpService;

    public RsvpController(RsvpService rsvpService) {
        this.rsvpService = rsvpService;
    }

    @PostMapping("/guest-responses")
    public ResponseEntity<ApiResponse<GuestResponseDto>> submitRsvpDirect(@Valid @RequestBody SubmitRsvpRequest request) {
        GuestResponseDto response = rsvpService.submitRsvp(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Gửi xác nhận tham dự & lời chúc thành công"));
    }

    @PostMapping("/invitations/{invitationId}/rsvp")
    public ResponseEntity<ApiResponse<GuestResponseDto>> submitRsvpForInvitation(
            @PathVariable UUID invitationId,
            @Valid @RequestBody SubmitRsvpRequest request
    ) {
        SubmitRsvpRequest effectiveRequest = request.invitationId() != null
                ? request
                : new SubmitRsvpRequest(
                        invitationId,
                        request.guestId(),
                        request.respondentName(),
                        request.attendanceStatus(),
                        request.attendeeCount(),
                        request.needsShuttle(),
                        request.dietaryNote(),
                        request.wishMessage(),
                        request.songRequest()
                );
        GuestResponseDto response = rsvpService.submitRsvp(effectiveRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Gửi phản hồi RSVP thành công"));
    }

    @GetMapping("/invitations/{invitationId}/rsvp")
    public ResponseEntity<ApiResponse<List<GuestResponseDto>>> getResponses(
            @AuthenticationPrincipal UUID currentUserId, @PathVariable UUID invitationId) {
        if (currentUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error("Vui lòng đăng nhập"));
        }
        List<GuestResponseDto> list = rsvpService.getResponsesByInvitation(currentUserId, invitationId);
        return ResponseEntity.ok(ApiResponse.ok(list, "Lấy danh sách phản hồi RSVP thành công"));
    }

    @GetMapping("/invitations/{invitationId}/rsvp/public")
    public ResponseEntity<ApiResponse<List<PublicWishDto>>> getPublicWishes(@PathVariable UUID invitationId) {
        List<PublicWishDto> list = rsvpService.getPublicWishes(invitationId);
        return ResponseEntity.ok(ApiResponse.ok(list, "Lấy danh sách lời chúc thành công"));
    }
}

