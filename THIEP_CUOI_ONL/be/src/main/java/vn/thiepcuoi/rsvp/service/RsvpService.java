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
import vn.thiepcuoi.invitation.service.WeddingEventRules;
import vn.thiepcuoi.plan.PlanEntitlementService;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.UUID;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.regex.Pattern;

@Service
public class RsvpService {
    private static final Pattern GUEST_TOKEN = Pattern.compile("[A-Za-z0-9_-]{16,80}");

    private final GuestResponseRepository responseRepository;
    private final WeddingInvitationRepository invitationRepository;
    private final GuestRepository guests;
    private final ObjectMapper json;
    private final PlanEntitlementService plans;

    public RsvpService(
            GuestResponseRepository responseRepository,
            WeddingInvitationRepository invitationRepository, GuestRepository guests, ObjectMapper json,PlanEntitlementService plans
    ) {
        this.responseRepository = responseRepository;
        this.invitationRepository = invitationRepository;
        this.guests = guests;
        this.json = json;
        this.plans = plans;
    }

    @Transactional
    public GuestResponseDto submitRsvp(SubmitRsvpRequest request) {
        var invitation = requirePublished(request.invitationId());
        var settings = publishedSettings(invitation);
        validateResponsePolicy(request, settings);
        UUID guestId = resolveGuestId(request);
        if(request.eventId()!=null && !request.eventId().isBlank()) {
            if (!WeddingEventRules.hasVisibleEvent(settings.path("sharedData").path("events"), request.eventId())) {
                throw new BusinessValidationException("Sự kiện không thuộc phiên bản thiệp đang công khai.");
            }
        }

        GuestResponseEntity entity = new GuestResponseEntity();
        entity.setInvitationId(request.invitationId());
        entity.setGuestId(guestId);
        entity.setRespondentName(request.respondentName().trim());
        entity.setAttendanceStatus(request.attendanceStatus().toUpperCase());
        entity.setAttendeeCount(!request.wishOnly() && "ATTENDING".equals(request.attendanceStatus()) ? request.attendeeCount() : 0);
        entity.setEventId(request.eventId());
        entity.setResponseKind(request.wishOnly() ? "WISH" : "RSVP");
        entity.setWishStatus(settings.path("wishModeration").asBoolean(false) ? "PENDING" : "VISIBLE");
        entity.setNeedsShuttle(request.needsShuttle());
        entity.setDietaryNote(request.dietaryNote() != null ? request.dietaryNote().trim() : null);
        entity.setWishMessage(request.wishMessage() != null ? request.wishMessage().trim() : null);
        entity.setSongRequest(request.songRequest() != null ? request.songRequest().trim() : null);

        GuestResponseEntity saved = responseRepository.save(entity);
        return toDto(saved);
    }

    private void validateResponsePolicy(SubmitRsvpRequest request, JsonNode settings) {
        if (request.wishOnly()) {
            if (!settings.path("wishesEnabled").asBoolean(true) || request.wishMessage() == null || request.wishMessage().isBlank()) {
                throw new BusinessValidationException("Lời chúc chưa được bật hoặc còn trống.");
            }
            if (!"NONE".equals(request.attendanceStatus())) {
                throw new BusinessValidationException("Lời chúc riêng không được tạo xác nhận tham dự.");
            }
        } else {
            if (!settings.path("rsvpEnabled").asBoolean(true)) {
                throw new BusinessValidationException("Thiệp đang tắt xác nhận tham dự.");
            }
            if (!List.of("ATTENDING", "DECLINED").contains(request.attendanceStatus())) {
                throw new BusinessValidationException("Chọn tham dự hoặc không thể tham dự.");
            }
            if ("ATTENDING".equals(request.attendanceStatus()) && (request.attendeeCount() < 1 || request.attendeeCount() > 10)) {
                throw new BusinessValidationException("Số người tham dự phải từ 1 đến 10.");
            }
            validateDeadline(settings);
        }
        if (request.wishMessage() != null && !request.wishMessage().isBlank() && !settings.path("wishesEnabled").asBoolean(true)) {
            throw new BusinessValidationException("Thiệp đang tắt lời chúc.");
        }
    }

    private void validateDeadline(JsonNode settings) {
        String deadline = settings.path("rsvpDeadline").asString("");
        if (deadline.isBlank()) return;
        try {
            ZoneId zone = ZoneId.of(settings.path("sharedData").path("timezone").asString("Asia/Ho_Chi_Minh"));
            if (LocalDate.now(zone).isAfter(LocalDate.parse(deadline))) {
                throw new BusinessValidationException("Đã qua hạn xác nhận. Vui lòng liên hệ người gửi thiệp.");
            }
        } catch (DateTimeException invalid) {
            throw new BusinessValidationException("Thời hạn xác nhận chưa được cấu hình hợp lệ.");
        }
    }

    private UUID resolveGuestId(SubmitRsvpRequest request) {
        UUID guestId = null;
        String token = request.guestToken();
        if (token != null && !token.isBlank()) {
            var invitation=invitationRepository.findById(request.invitationId())
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thiệp cưới."));
            plans.requirePublic(invitation.getUserId());
            plans.requireFeature(invitation.getUserId(),"guest.link.personal");
            if (!GUEST_TOKEN.matcher(token).matches()) {
                throw new ResourceNotFoundException("Link khách mời không còn hợp lệ.");
            }
            guestId = guests.findByInviteToken(token)
                    .filter(guest -> guest.getInvitationId().equals(request.invitationId()) && guest.getLinkRevokedAt() == null)
                    .orElseThrow(() -> new ResourceNotFoundException("Link khách mời không còn hợp lệ."))
                    .getId();
        }
        if (request.guestId() != null && !request.guestId().equals(guestId)) {
            throw new BusinessValidationException("Dùng link riêng của khách để liên kết phản hồi.");
        }
        return guestId;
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

    @Transactional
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
        var invitation=invitationRepository.findById(invitationId).filter(WeddingInvitationEntity::isPublished)
                .orElseThrow(() -> new ResourceNotFoundException("Thiệp chưa được công khai hoặc đã ngừng xuất bản."));
        plans.requirePublic(invitation.getUserId());
        return invitation;
    }

    private JsonNode publishedSettings(WeddingInvitationEntity invitation) {
        if(invitation.getPublishedSnapshot()==null)return json.createObjectNode(); // Existing non-canvas invitations.
        try {
            var snapshot=json.readTree(invitation.getPublishedSnapshot());
            var editor=snapshot.path("editorData").asString("");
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

