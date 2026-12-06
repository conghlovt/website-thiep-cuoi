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
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.UUID;

@Service
public class RsvpService {

    private final GuestResponseRepository responseRepository;
    private final WeddingInvitationRepository invitationRepository;
    private final GuestRepository guests;
    private final ObjectMapper json;

    public RsvpService(
            GuestResponseRepository responseRepository,
            WeddingInvitationRepository invitationRepository, GuestRepository guests, ObjectMapper json
    ) {
        this.responseRepository = responseRepository;
        this.invitationRepository = invitationRepository;
        this.guests=guests; this.json=json;
    }

    @Transactional
    public GuestResponseDto submitRsvp(SubmitRsvpRequest request) {
        var invitation=requirePublished(request.invitationId());
        var settings=publishedSettings(invitation);
        if(request.wishOnly()) {
            if(!settings.path("wishesEnabled").asBoolean(true) || request.wishMessage()==null || request.wishMessage().isBlank())throw new BusinessValidationException("Lời chúc chưa được bật hoặc còn trống.");
            if(!"NONE".equals(request.attendanceStatus()))throw new BusinessValidationException("Lời chúc riêng không được tạo xác nhận tham dự.");
        } else {
            if(!settings.path("rsvpEnabled").asBoolean(true))throw new BusinessValidationException("Thiệp đang tắt xác nhận tham dự.");
            if(!java.util.List.of("ATTENDING","DECLINED").contains(request.attendanceStatus()))throw new BusinessValidationException("Chọn tham dự hoặc không thể tham dự.");
            if("ATTENDING".equals(request.attendanceStatus()) && (request.attendeeCount()<1 || request.attendeeCount()>10))throw new BusinessValidationException("Số người tham dự phải từ 1 đến 10.");
            var deadline=settings.path("rsvpDeadline").asText("");
            if(!deadline.isBlank()) {
                try {
                    var zone=java.time.ZoneId.of(settings.path("sharedData").path("timezone").asText("Asia/Ho_Chi_Minh"));
                    if(java.time.LocalDate.now(zone).isAfter(java.time.LocalDate.parse(deadline)))throw new BusinessValidationException("Đã qua hạn xác nhận. Vui lòng liên hệ người gửi thiệp.");
                }catch(java.time.DateTimeException invalid){throw new BusinessValidationException("Thời hạn xác nhận chưa được cấu hình hợp lệ.");}
            }
        }
        if(request.wishMessage()!=null && !request.wishMessage().isBlank() && !settings.path("wishesEnabled").asBoolean(true))throw new BusinessValidationException("Thiệp đang tắt lời chúc.");
        UUID guestId=null;
        if(request.guestToken()!=null && !request.guestToken().isBlank()) {
            if(!request.guestToken().matches("[A-Za-z0-9_-]{16,80}"))throw new ResourceNotFoundException("Link khách mời không còn hợp lệ.");
            var guest=guests.findByInviteToken(request.guestToken()).filter(value -> value.getInvitationId().equals(request.invitationId()))
                .orElseThrow(() -> new ResourceNotFoundException("Link khách mời không còn hợp lệ."));
            guestId=guest.getId();
        }
        if(request.guestId()!=null && !request.guestId().equals(guestId))throw new BusinessValidationException("Dùng link riêng của khách để liên kết phản hồi.");
        if(request.eventId()!=null && !request.eventId().isBlank()) {
            boolean found=false;for(var event:settings.path("sharedData").path("events"))if(request.eventId().equals(event.path("id").asText()) && !(event.path("isVisible").isBoolean() && !event.path("isVisible").asBoolean()))found=true;
            if(!found)throw new BusinessValidationException("Sự kiện không thuộc phiên bản thiệp đang công khai.");
        }

        GuestResponseEntity entity = new GuestResponseEntity();
        entity.setInvitationId(request.invitationId());
        entity.setGuestId(guestId);
        entity.setRespondentName(request.respondentName().trim());
        entity.setAttendanceStatus(request.attendanceStatus().toUpperCase());
        entity.setAttendeeCount(!request.wishOnly() && "ATTENDING".equals(request.attendanceStatus()) ? request.attendeeCount() : 0);
        entity.setEventId(request.eventId()); entity.setResponseKind(request.wishOnly()?"WISH":"RSVP");
        entity.setWishStatus(settings.path("wishModeration").asBoolean(false)?"PENDING":"VISIBLE");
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
        var settings=publishedSettings(requirePublished(invitationId));
        if(!settings.path("wishesEnabled").asBoolean(true))return List.of();
        return responseRepository.findAllByInvitationIdOrderByCreatedAtDesc(invitationId).stream()
                .filter(r -> "VISIBLE".equals(r.getWishStatus()) && r.getWishMessage() != null && !r.getWishMessage().isBlank())
                .map(r -> new PublicWishDto(r.getId(), r.getRespondentName(), r.getWishMessage(), r.getCreatedAt()))
                .toList();
    }

    private WeddingInvitationEntity requirePublished(UUID invitationId) {
        if(invitationId==null)throw new BusinessValidationException("Thiếu mã thiệp cưới.");
        return invitationRepository.findById(invitationId).filter(WeddingInvitationEntity::isPublished)
                .orElseThrow(() -> new ResourceNotFoundException("Thiệp chưa được công khai hoặc đã ngừng xuất bản."));
    }

    private JsonNode publishedSettings(WeddingInvitationEntity invitation) {
        if(invitation.getPublishedSnapshot()==null)return json.createObjectNode(); // Existing non-canvas invitations.
        try {
            var snapshot=json.readTree(invitation.getPublishedSnapshot());
            var editor=snapshot.path("editorData").asText("");
            return editor.isBlank()?json.createObjectNode():json.readTree(editor).path("settings");
        }catch(RuntimeException invalid){throw new BusinessValidationException("Cấu hình thiệp công khai chưa sẵn sàng.");}
    }

    @Transactional
    public GuestResponseDto moderateWish(UUID owner, UUID invitationId, UUID responseId, String status) {
        var response=ownedResponse(owner,invitationId,responseId);
        if(!java.util.List.of("VISIBLE","HIDDEN","PENDING").contains(status))throw new BusinessValidationException("Trạng thái kiểm duyệt chưa hợp lệ.");
        response.setWishStatus(status);return toDto(responseRepository.save(response));
    }
    @Transactional
    public void removeWish(UUID owner, UUID invitationId, UUID responseId) {
        var response=ownedResponse(owner,invitationId,responseId);
        response.setWishMessage(null);response.setWishStatus("HIDDEN");responseRepository.save(response);
    }
    private GuestResponseEntity ownedResponse(UUID owner, UUID invitationId, UUID responseId) {
        if(owner==null || invitationRepository.findByIdAndUserId(invitationId,owner).isEmpty())throw new ResourceNotFoundException("Không tìm thấy thiệp cưới của bạn.");
        return responseRepository.findByIdAndInvitationId(responseId,invitationId).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phản hồi."));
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
                e.getCreatedAt(), e.getEventId(), e.getResponseKind(), e.getWishStatus()
        );
    }
}

