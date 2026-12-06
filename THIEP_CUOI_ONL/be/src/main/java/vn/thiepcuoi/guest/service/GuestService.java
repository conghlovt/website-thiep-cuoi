package vn.thiepcuoi.guest.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.dto.CreateGuestRequest;
import vn.thiepcuoi.guest.dto.GuestResponse;
import vn.thiepcuoi.guest.dto.PublicGuestResponse;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;

import java.util.List;
import java.util.UUID;

@Service
public class GuestService {

    private final GuestRepository guestRepository;
    private final WeddingInvitationRepository invitationRepository;

    public GuestService(GuestRepository guestRepository,
                        WeddingInvitationRepository invitationRepository) {
        this.guestRepository = guestRepository;
        this.invitationRepository = invitationRepository;
    }

    @Transactional(readOnly = true)
    public List<GuestResponse> getGuests(UUID owner, UUID invitationId) {
        requireOwnedInvitation(owner, invitationId);
        return guestRepository.findByInvitationIdOrderByCreatedAtAsc(invitationId)
                .stream()
                .map(GuestResponse::fromEntity)
                .toList();
    }

    @Transactional
    public GuestResponse createGuest(UUID owner, UUID invitationId, CreateGuestRequest req) {
        requireOwnedInvitation(owner, invitationId);
        GuestEntity guest = new GuestEntity();
        guest.setInvitationId(invitationId);
        guest.setGuestName(req.guestName().trim());
        guest.setSalutation(req.salutation() != null && !req.salutation().isBlank() ? req.salutation().trim() : "Bạn");
        guest.setGroupName(req.groupName() != null ? req.groupName().trim() : null);

        GuestEntity saved = guestRepository.save(guest);
        return GuestResponse.fromEntity(saved);
    }

    @Transactional
    public void deleteGuest(UUID owner, UUID invitationId, UUID guestId) {
        requireOwnedInvitation(owner, invitationId);
        guestRepository.deleteByInvitationIdAndId(invitationId, guestId);
    }

    private void requireOwnedInvitation(UUID owner, UUID invitationId) {
        if (owner == null) throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập.");
        invitationRepository.findByIdAndUserId(invitationId,owner)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới."));
    }

    @Transactional(readOnly = true)
    public PublicGuestResponse resolvePublicGuest(String slug, String token) {
        GuestEntity guest = requirePublicGuest(slug, token);
        return new PublicGuestResponse(guest.getGuestName(), guest.getSalutation(),
            (guest.getSalutation() + " " + guest.getGuestName()).trim());
    }

    @Transactional(readOnly = true)
    public GuestEntity requirePublicGuest(String slug, String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{16,80}")) throw new ResourceNotFoundException("Link khách mời không còn hợp lệ.");
        var invitation = invitationRepository.findBySlug(slug)
            .filter(value -> value.isPublished()).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới."));
        return guestRepository.findByInviteToken(token).filter(guest -> guest.getInvitationId().equals(invitation.getId()))
            .orElseThrow(() -> new ResourceNotFoundException("Link khách mời không còn hợp lệ."));
    }
}

