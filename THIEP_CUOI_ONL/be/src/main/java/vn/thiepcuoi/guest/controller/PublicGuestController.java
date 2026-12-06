package vn.thiepcuoi.guest.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.guest.dto.PublicGuestResponse;
import vn.thiepcuoi.guest.service.GuestService;

@RestController
@RequestMapping("/api/v1/invitations/public/{slug}/guest")
public class PublicGuestController {
    private final GuestService guests;
    public PublicGuestController(GuestService guests) { this.guests = guests; }

    @GetMapping("/{token}")
    public ResponseEntity<ApiResponse<PublicGuestResponse>> resolve(@PathVariable String slug, @PathVariable String token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("Referrer-Policy", "no-referrer")
            .body(ApiResponse.ok(guests.resolvePublicGuest(slug, token), "Thông tin người nhận"));
    }
}
