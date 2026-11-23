package vn.thiepcuoi.guest.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.dto.CreateGuestRequest;
import vn.thiepcuoi.guest.dto.GuestResponse;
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
    public List<GuestResponse> getGuests(UUID invitationId) {
        if (!invitationRepository.existsById(invitationId)) {
            throw new ResourceNotFoundException("Thiệp cưới không tồn tại");
        }
        return guestRepository.findByInvitationIdOrderByCreatedAtAsc(invitationId)
                .stream()
                .map(GuestResponse::fromEntity)
                .toList();
    }

    @Transactional
    public GuestResponse createGuest(UUID invitationId, CreateGuestRequest req) {
        if (!invitationRepository.existsById(invitationId)) {
            throw new ResourceNotFoundException("Thiệp cưới không tồn tại");
        }
        GuestEntity guest = new GuestEntity();
        guest.setInvitationId(invitationId);
        guest.setGuestName(req.guestName().trim());
        guest.setSalutation(req.salutation() != null && !req.salutation().isBlank() ? req.salutation().trim() : "Bạn");
        guest.setGroupName(req.groupName() != null ? req.groupName().trim() : null);

        GuestEntity saved = guestRepository.save(guest);
        return GuestResponse.fromEntity(saved);
    }

    @Transactional
    public void deleteGuest(UUID invitationId, UUID guestId) {
        guestRepository.deleteByInvitationIdAndId(invitationId, guestId);
    }
}

