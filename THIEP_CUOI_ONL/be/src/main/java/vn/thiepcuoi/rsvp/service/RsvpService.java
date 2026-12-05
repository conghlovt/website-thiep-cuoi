package vn.thiepcuoi.rsvp.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.rsvp.dto.GuestResponseDto;
import vn.thiepcuoi.rsvp.dto.PublicWishDto;
import vn.thiepcuoi.rsvp.dto.SubmitRsvpRequest;
import vn.thiepcuoi.rsvp.entity.GuestResponseEntity;
import vn.thiepcuoi.rsvp.repository.GuestResponseRepository;

import java.util.List;
import java.util.UUID;

@Service
public class RsvpService {

    private final GuestResponseRepository responseRepository;
    private final WeddingInvitationRepository invitationRepository;

    public RsvpService(
            GuestResponseRepository responseRepository,
            WeddingInvitationRepository invitationRepository
    ) {
        this.responseRepository = responseRepository;
        this.invitationRepository = invitationRepository;
    }

    @Transactional
    public GuestResponseDto submitRsvp(SubmitRsvpRequest request) {
        if (!invitationRepository.existsById(request.invitationId())) {
            throw new ResourceNotFoundException("Không tìm thấy thiệp cưới để xác nhận tham dự");
        }

        GuestResponseEntity entity = new GuestResponseEntity();
        entity.setInvitationId(request.invitationId());
        entity.setGuestId(request.guestId());
        entity.setRespondentName(request.respondentName().trim());
        entity.setAttendanceStatus(request.attendanceStatus().toUpperCase());
        entity.setAttendeeCount(Math.max(request.attendeeCount(), 1));
        entity.setNeedsShuttle(request.needsShuttle());
        entity.setDietaryNote(request.dietaryNote() != null ? request.dietaryNote().trim() : null);
        entity.setWishMessage(request.wishMessage() != null ? request.wishMessage().trim() : null);
        entity.setSongRequest(request.songRequest() != null ? request.songRequest().trim() : null);

        GuestResponseEntity saved = responseRepository.save(entity);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<GuestResponseDto> getResponsesByInvitation(UUID currentUserId, UUID invitationId) {
        if (currentUserId == null || invitationRepository.findByIdAndUserId(invitationId, currentUserId).isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy thiệp cưới của bạn");
        }
        return responseRepository.findAllByInvitationIdOrderByCreatedAtDesc(invitationId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PublicWishDto> getPublicWishes(UUID invitationId) {
        return responseRepository.findAllByInvitationIdOrderByCreatedAtDesc(invitationId).stream()
                .filter(r -> r.getWishMessage() != null && !r.getWishMessage().isBlank())
                .map(r -> new PublicWishDto(r.getId(), r.getRespondentName(), r.getWishMessage(), r.getCreatedAt()))
                .toList();
    }

    private GuestResponseDto toDto(GuestResponseEntity e) {
        return new GuestResponseDto(
                e.getId(),
                e.getInvitationId(),
                e.getGuestId(),
                e.getRespondentName(),
                e.getAttendanceStatus(),
                e.getAttendeeCount(),
                e.isNeedsShuttle(),
                e.getDietaryNote(),
                e.getWishMessage(),
                e.getSongRequest(),
                e.getCreatedAt()
        );
    }
}

