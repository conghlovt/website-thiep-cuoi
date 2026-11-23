package vn.thiepcuoi.invitation.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.dto.CreateInvitationRequest;
import vn.thiepcuoi.invitation.dto.InvitationResponse;
import vn.thiepcuoi.invitation.dto.SaveInvitationRequest;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.mapper.WeddingInvitationMapper;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class WeddingInvitationService {

    private final WeddingInvitationRepository invitationRepository;
    private final WeddingInvitationMapper invitationMapper;
    private final WeddingTemplateRepository templateRepository;

    public WeddingInvitationService(
            WeddingInvitationRepository invitationRepository,
            WeddingInvitationMapper invitationMapper,
            WeddingTemplateRepository templateRepository
    ) {
        this.invitationRepository = invitationRepository;
        this.invitationMapper = invitationMapper;
        this.templateRepository = templateRepository;
    }

    public UUID resolveTemplateId(String rawTemplateId) {
        if (rawTemplateId == null || rawTemplateId.isBlank()) {
            return null;
        }
        try {
            UUID uuid = UUID.fromString(rawTemplateId);
            if (templateRepository.existsById(uuid)) {
                return uuid;
            }
        } catch (IllegalArgumentException ignored) {
        }

        Optional<WeddingTemplateEntity> bySlug = templateRepository.findBySlug(rawTemplateId);
        if (bySlug.isPresent()) {
            return bySlug.get().getId();
        }

        Optional<WeddingTemplateEntity> byCode = templateRepository.findByCode(rawTemplateId);
        if (byCode.isPresent()) {
            return byCode.get().getId();
        }

        Optional<WeddingTemplateEntity> byOrig = templateRepository.findByOriginalSlug(rawTemplateId);
        if (byOrig.isPresent()) {
            return byOrig.get().getId();
        }

        return templateRepository.findFirstByOrderByCreatedAtAscIdAsc().map(WeddingTemplateEntity::getId).orElse(null);
    }

    @Transactional
    public InvitationResponse getPublicInvitationBySlug(String slug) {
        WeddingInvitationEntity entity = invitationRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới: " + slug));

        if (!entity.isPublished()) {
            throw new ResourceNotFoundException("Thiệp cưới này đang ở chế độ nháp hoặc đã ẩn.");
        }

        entity.setViewCount(entity.getViewCount() + 1);
        return invitationMapper.toResponse(entity);
    }

    @Transactional(readOnly = true)
    public InvitationResponse getInvitationById(UUID currentUserId, UUID invitationId) {
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền truy cập"));
        return invitationMapper.toResponse(entity);
    }

    @Transactional(readOnly = true)
    public List<InvitationResponse> getUserInvitations(UUID currentUserId) {
        return invitationRepository.findAllByUserIdOrderByUpdatedAtDesc(currentUserId).stream()
                .map(invitationMapper::toResponse)
                .toList();
    }

    @Transactional
    public InvitationResponse createInvitation(UUID currentUserId, CreateInvitationRequest request) {
        String slug = generateUniqueSlug(request.slug());

        WeddingInvitationEntity entity = new WeddingInvitationEntity();
        entity.setUserId(currentUserId);
        UUID templateUuid = resolveTemplateId(request.templateId());
        if (templateUuid == null) {
            templateUuid = templateRepository.findFirstByOrderByCreatedAtAscIdAsc().map(WeddingTemplateEntity::getId)
                    .orElseThrow(() -> new BusinessValidationException("Không tìm thấy mẫu thiệp hợp lệ"));
        }
        entity.setTemplateId(templateUuid);
        entity.setSlug(slug);
        entity.setGroomName(request.groomName());
        entity.setBrideName(request.brideName());
        entity.setGroomParents(request.groomParents());
        entity.setBrideParents(request.brideParents());
        entity.setWeddingDate(request.weddingDate());
        entity.setLunarDateLabel(request.lunarDateLabel());
        entity.setVenueName(request.venueName());
        entity.setVenueAddress(request.venueAddress());
        entity.setMapUrl(request.mapUrl());
        entity.setStoryContent(request.storyContent());
        entity.setInvitationMessage(request.invitationMessage());
        entity.setPrimaryColor(request.primaryColor() != null ? request.primaryColor() : "#8b5e5e");
        entity.setSecondaryColor(request.secondaryColor() != null ? request.secondaryColor() : "#d8b7a6");
        entity.setPublished(false);
        entity.setAllowSearchIndex(false);
        entity.setActiveLocales("[\"vi\"]");

        WeddingInvitationEntity saved = invitationRepository.save(entity);
        return invitationMapper.toResponse(saved);
    }

    @Transactional
    public InvitationResponse saveDraft(UUID currentUserId, UUID invitationId, SaveInvitationRequest request) {
        WeddingInvitationEntity entity;
        if (invitationId != null) {
            entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                    .orElse(null);
            if (entity == null) {
                entity = new WeddingInvitationEntity();
                entity.setId(invitationId);
                entity.setUserId(currentUserId);
            }
        } else {
            entity = new WeddingInvitationEntity();
            entity.setUserId(currentUserId);
        }

        if (request.templateId() != null && !request.templateId().isBlank()) {
            UUID templateUuid = resolveTemplateId(request.templateId());
            if (templateUuid != null) {
                entity.setTemplateId(templateUuid);
            }
        } else if (entity.getTemplateId() == null) {
            Optional<WeddingTemplateEntity> defaultTpl = templateRepository.findFirstByOrderByCreatedAtAscIdAsc();
            if (defaultTpl.isPresent()) {
                entity.setTemplateId(defaultTpl.get().getId());
            }
        }
        if (request.slug() != null && !request.slug().isBlank()) {
            if (!request.slug().equals(entity.getSlug()) && invitationRepository.existsBySlug(request.slug())) {
                entity.setSlug(generateUniqueSlug(request.slug()));
            } else {
                entity.setSlug(request.slug());
            }
        } else if (entity.getSlug() == null) {
            entity.setSlug(generateUniqueSlug("thiep-" + UUID.randomUUID().toString().substring(0, 8)));
        }

        if (request.groomName() != null) entity.setGroomName(request.groomName());
        if (request.brideName() != null) entity.setBrideName(request.brideName());
        if (request.groomShortName() != null) entity.setGroomShortName(request.groomShortName());
        if (request.brideShortName() != null) entity.setBrideShortName(request.brideShortName());
        if (request.groomBirthOrder() != null) entity.setGroomBirthOrder(request.groomBirthOrder());
        if (request.brideBirthOrder() != null) entity.setBrideBirthOrder(request.brideBirthOrder());
        if (request.brideFirst() != null) entity.setBrideFirst(request.brideFirst());
        if (request.groomParents() != null) entity.setGroomParents(request.groomParents());
        if (request.brideParents() != null) entity.setBrideParents(request.brideParents());
        if (request.weddingDate() != null) entity.setWeddingDate(request.weddingDate());
        if (request.lunarDateLabel() != null) entity.setLunarDateLabel(request.lunarDateLabel());
        if (request.venueName() != null) entity.setVenueName(request.venueName());
        if (request.venueAddress() != null) entity.setVenueAddress(request.venueAddress());
        if (request.mapUrl() != null) entity.setMapUrl(request.mapUrl());
        if (request.musicTrackId() != null) entity.setMusicTrackId(request.musicTrackId());
        if (request.envelopeGreeting() != null) entity.setEnvelopeGreeting(request.envelopeGreeting());
        if (request.thankYouNote() != null) entity.setThankYouNote(request.thankYouNote());
        if (request.editorData() != null) entity.setEditorData(request.editorData());
        if (request.isPublished() != null) entity.setPublished(request.isPublished());

        if (entity.getPrimaryColor() == null) entity.setPrimaryColor("#8b5e5e");
        if (entity.getSecondaryColor() == null) entity.setSecondaryColor("#d8b7a6");
        if (entity.getInvitationMessage() == null) entity.setInvitationMessage("Trân trọng kính mời!");
        if (entity.getWeddingDate() == null) entity.setWeddingDate(Instant.now());
        if (entity.getGroomName() == null) entity.setGroomName("Chú rể");
        if (entity.getBrideName() == null) entity.setBrideName("Cô dâu");
        if (entity.getVenueName() == null) entity.setVenueName("Trung tâm tiệc cưới");
        if (entity.getVenueAddress() == null) entity.setVenueAddress("TP. Hồ Chí Minh");

        WeddingInvitationEntity saved = invitationRepository.save(entity);
        return invitationMapper.toResponse(saved);
    }

    @Transactional
    public InvitationResponse publishInvitation(UUID currentUserId, UUID invitationId) {
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền xuất bản"));

        entity.setPublished(true);
        WeddingInvitationEntity saved = invitationRepository.save(entity);
        return invitationMapper.toResponse(saved);
    }

    @Transactional
    public void deleteInvitation(UUID currentUserId, UUID invitationId) {
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới"));
        invitationRepository.delete(entity);
    }

    @Transactional
    public InvitationResponse switchTemplatePreservingData(UUID currentUserId, UUID invitationId, String newTemplateId) {
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền chỉnh sửa"));

        UUID templateUuid = resolveTemplateId(newTemplateId);
        if (templateUuid != null) {
            entity.setTemplateId(templateUuid);
        }
        return invitationMapper.toResponse(entity);
    }

    private String generateUniqueSlug(String base) {
        String slug = base != null && !base.isBlank()
                ? base.toLowerCase().replaceAll("[^a-z0-9-]", "-")
                : "thiep-cuoi-" + UUID.randomUUID().toString().substring(0, 8);

        if (!invitationRepository.existsBySlug(slug)) {
            return slug;
        }

        int counter = 2;
        while (invitationRepository.existsBySlug(slug + "-" + counter)) {
            counter++;
        }
        return slug + "-" + counter;
    }
}
