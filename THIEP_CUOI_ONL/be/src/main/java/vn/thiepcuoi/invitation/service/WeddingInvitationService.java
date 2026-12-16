package vn.thiepcuoi.invitation.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.dto.CreateInvitationRequest;
import vn.thiepcuoi.invitation.dto.PublishInvitationRequest;
import vn.thiepcuoi.invitation.dto.InvitationResponse;
import vn.thiepcuoi.invitation.dto.SaveInvitationRequest;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.mapper.WeddingInvitationMapper;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class WeddingInvitationService {

    private final WeddingInvitationRepository invitationRepository;
    private final WeddingInvitationMapper invitationMapper;
    private final WeddingTemplateRepository templateRepository;
    private final InvitationVersions versions;
    private final InvitationRevisionStore revisionStore;
    private final PlanEntitlementService plans;

    @org.springframework.beans.factory.annotation.Autowired
    public WeddingInvitationService(WeddingInvitationRepository invitations, WeddingInvitationMapper mapper,
            WeddingTemplateRepository templates, InvitationVersions versions, InvitationRevisionStore revisionStore,
            PlanEntitlementService plans) {
        this.invitationRepository = invitations;
        this.invitationMapper = mapper;
        this.templateRepository = templates;
        this.versions = versions;
        this.revisionStore = revisionStore;
        this.plans = plans;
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

        return null;
    }

    @Transactional
    public InvitationResponse getPublicInvitationBySlug(String slug) {
        WeddingInvitationEntity entity = invitationRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới: " + slug));

        if (!entity.isPublished()) {
            throw new ResourceNotFoundException("Thiệp cưới này đang ở chế độ nháp hoặc đã ẩn.");
        }
        plans.requirePublic(entity.getUserId());

        InvitationResponse response = versions.readPublic(entity);
        invitationRepository.incrementViews(entity.getId());
        return response;
    }

    @Transactional
    public InvitationResponse getPublicInvitationForShare(String slug) {
        var entity = invitationRepository.findBySlug(slug)
                .filter(WeddingInvitationEntity::isPublished)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp đã xuất bản."));
        plans.requirePublic(entity.getUserId());
        return versions.readPublic(entity);
    }

    @Transactional(readOnly = true)
    public InvitationResponse getInvitationById(UUID currentUserId, UUID invitationId) {
        requireOwner(currentUserId);
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền truy cập"));
        return invitationMapper.toResponse(entity);
    }

    @Transactional(readOnly = true)
    public List<InvitationResponse> getUserInvitations(UUID currentUserId) {
        requireOwner(currentUserId);
        return invitationRepository.findAllByUserIdOrderByUpdatedAtDesc(currentUserId).stream()
                .map(invitationMapper::toResponse)
                .toList();
    }

    @Transactional
    public InvitationResponse createInvitation(UUID currentUserId, CreateInvitationRequest request) {
        requireOwner(currentUserId);
        plans.requireCreate(currentUserId);
        plans.requireSlug(currentUserId, null, request.slug());
        String slug = generateUniqueSlug(request.slug());

        WeddingInvitationEntity entity = new WeddingInvitationEntity();
        entity.setUserId(currentUserId);
        UUID templateUuid = resolveTemplateId(request.templateId());
        if (templateUuid == null) {
            if (request.templateId() != null && !request.templateId().isBlank()) throw new BusinessValidationException("Unknown template");
            templateUuid = templateRepository.findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED").map(WeddingTemplateEntity::getId)
                    .orElseThrow(() -> new BusinessValidationException("Không tìm thấy mẫu thiệp hợp lệ"));
        }
        requireSelectableTemplate(templateUuid,null);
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
        revisionStore.capture(saved,"created");
        return invitationMapper.toResponse(saved);
    }

    @Transactional
    public InvitationResponse saveDraft(UUID currentUserId, UUID invitationId, SaveInvitationRequest request) {
        requireOwner(currentUserId);
        WeddingInvitationEntity entity;
        if (invitationId != null) {
            entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền truy cập"));
            versions.checkRevision(entity, request.expectedRevision());
            revisionStore.capture(entity,"before-edit");
        } else {
            plans.requireCreate(currentUserId);
            entity = new WeddingInvitationEntity();
            entity.setUserId(currentUserId);
        }
        versions.validateDraft(request.editorData());
        plans.requireDraftCapacity(currentUserId,invitationId,request.editorData());
        if(versions.requiresExternalMusic(request.editorData()))plans.requireFeature(currentUserId,"media.music.external");
        if(versions.requiresAdvancedCustomization(request.editorData(),entity.getEditorData()))plans.requireFeature(currentUserId,"invitation.customization.advanced");
        if (versions.isCanvas(request.editorData()) && entity.getEditorData() == null) entity.setDocumentSchemaVersion(2);
        versions.validateMediaOwnership(request.editorData(), currentUserId);
        versions.validateUrl(request.mapUrl());

        if (request.templateId() != null && !request.templateId().isBlank()) {
            UUID templateUuid = resolveTemplateId(request.templateId());
            if (templateUuid == null) throw new BusinessValidationException("Không tìm thấy mẫu thiệp đã chọn.");
            requireSelectableTemplate(templateUuid,entity.getTemplateId());
            entity.setTemplateId(templateUuid);
        } else if (entity.getTemplateId() == null) {
            Optional<WeddingTemplateEntity> defaultTpl = templateRepository.findFirstByAdminStatusOrderByCreatedAtAscIdAsc("PUBLISHED");
            if (defaultTpl.isPresent()) {
                entity.setTemplateId(defaultTpl.get().getId());
            }
        }
        if (request.slug() != null && !request.slug().isBlank()) {
            plans.requireSlug(currentUserId, entity.getSlug(), request.slug());
            if (!request.slug().matches("[a-z0-9]+(?:-[a-z0-9]+)*") || request.slug().length() > 150) throw new BusinessValidationException("Đường dẫn chỉ gồm chữ thường, số và dấu gạch nối.");
            if (entity.getPublishedRevision() != null && !request.slug().equals(entity.getSlug())) throw new BusinessValidationException("Đường dẫn đã xuất bản được giữ cố định để bảo vệ link đã gửi khách.");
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
        entity.setDraftRevision(entity.getDraftRevision() + 1);

        if (entity.getPrimaryColor() == null) entity.setPrimaryColor("#8b5e5e");
        if (entity.getSecondaryColor() == null) entity.setSecondaryColor("#d8b7a6");
        if (entity.getInvitationMessage() == null) entity.setInvitationMessage("Trân trọng kính mời!");
        if (entity.getWeddingDate() == null) entity.setWeddingDate(Instant.EPOCH);
        if (entity.getGroomName() == null) entity.setGroomName("");
        if (entity.getBrideName() == null) entity.setBrideName("");
        if (entity.getVenueName() == null) entity.setVenueName("");
        if (entity.getVenueAddress() == null) entity.setVenueAddress("");

        WeddingInvitationEntity saved = invitationRepository.save(entity);
        revisionStore.capture(saved,"saved");
        return invitationMapper.toResponse(saved);
    }

    @Transactional
    public InvitationResponse publishInvitation(UUID currentUserId, UUID invitationId, PublishInvitationRequest request) {
        requireOwner(currentUserId);
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền xuất bản"));
        versions.checkRevision(entity, request.expectedRevision());
        versions.validatePublish(entity, Boolean.TRUE.equals(request.confirmWarnings()));
        if(versions.requiresExternalMusic(entity.getEditorData()))plans.requireFeature(currentUserId,"media.music.external");
        plans.requirePublishSlot(currentUserId, invitationId);
        if (!entity.isPublished()) plans.firstPublish(currentUserId);
        entity.setAdminArchived(false);
        entity.setPublished(true);
        entity.setPublishedRevision(entity.getDraftRevision());
        if (entity.getPublishedAt() == null) entity.setPublishedAt(Instant.now());
        entity.setPublishedSnapshot(versions.freeze(invitationMapper.toResponse(entity)));
        return invitationMapper.toResponse(invitationRepository.save(entity));
    }

    @Transactional
    public InvitationResponse unpublishInvitation(UUID currentUserId, UUID invitationId, PublishInvitationRequest request) {
        requireOwner(currentUserId);
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới"));
        versions.checkRevision(entity, request.expectedRevision());
        entity.setPublished(false);
        return invitationMapper.toResponse(invitationRepository.save(entity));
    }

    @Transactional
    public void deleteInvitation(UUID currentUserId, UUID invitationId) {
        requireOwner(currentUserId);
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới"));
        invitationRepository.delete(entity);
    }

    @Transactional
    public InvitationResponse switchTemplatePreservingData(UUID currentUserId, UUID invitationId, String newTemplateId) {
        requireOwner(currentUserId);
        WeddingInvitationEntity entity = invitationRepository.findByIdAndUserId(invitationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền chỉnh sửa"));

        UUID templateUuid = resolveTemplateId(newTemplateId);
        if (templateUuid == null) throw new BusinessValidationException("Không tìm thấy mẫu thiệp đã chọn.");
        requireSelectableTemplate(templateUuid,entity.getTemplateId());
        // Node IDs and geometry belong to the prior template. The editor must map a new document first.
        if (entity.getEditorData() != null) throw new BusinessValidationException("Đổi mẫu trong trình chỉnh sửa để sao lưu và ánh xạ dữ liệu an toàn.");
        revisionStore.capture(entity,"before-template");
        entity.setTemplateId(templateUuid);
        entity.setDraftRevision(entity.getDraftRevision() + 1);
        revisionStore.capture(entity,"template");
        return invitationMapper.toResponse(entity);
    }

    @Transactional
    public java.util.List<vn.thiepcuoi.invitation.dto.InvitationRevisionResponse> getRevisions(UUID owner, UUID invitationId) {
        owned(owner,invitationId);
        plans.requireFeature(owner,"version.history");
        var entries=revisionStore.list(owner,invitationId);
        return hasFeature(owner,"version.restore") ? entries : entries.stream().limit(10).toList();
    }

    @Transactional
    public vn.thiepcuoi.invitation.dto.InvitationDraftSnapshot getRevision(UUID owner, UUID invitationId, UUID revisionId) {
        owned(owner,invitationId);
        plans.requireFeature(owner,"version.history");
        if (!hasFeature(owner,"version.restore") && revisionStore.list(owner,invitationId).stream().limit(10).noneMatch(entry -> revisionId.equals(entry.id()))) {
            throw new ResourceNotFoundException("Không tìm thấy mốc lịch sử trong phạm vi gói hiện tại.");
        }
        return revisionStore.read(owner,invitationId,revisionId);
    }

    @Transactional
    public InvitationResponse restoreRevision(UUID owner, UUID invitationId, UUID revisionId, Long expectedRevision) {
        var invitation=owned(owner,invitationId);
        plans.requireFeature(owner,"version.restore");
        versions.checkRevision(invitation,expectedRevision);
        var snapshot=revisionStore.read(owner,invitationId,revisionId);
        if(snapshot.templateId()==null || !templateRepository.existsById(snapshot.templateId()))throw new BusinessValidationException("Mẫu gốc của bản sao chưa sẵn sàng. Bản nháp hiện tại được giữ nguyên.");
        versions.validateDraft(snapshot.editorData());
        if(versions.requiresExternalMusic(snapshot.editorData()))plans.requireFeature(owner,"media.music.external");
        versions.validateMediaOwnership(snapshot.editorData(),owner);
        versions.validateUrl(snapshot.mapUrl());
        revisionStore.capture(invitation,"before-restore");
        snapshot.applyTo(invitation);
        if(invitation.getPublishedRevision()==null && snapshot.slug()!=null && !snapshot.slug().equals(invitation.getSlug()))invitation.setSlug(generateUniqueSlug(snapshot.slug()));
        invitation.setDraftRevision(invitation.getDraftRevision()+1);
        var saved=invitationRepository.save(invitation);
        revisionStore.capture(saved,"restored");
        return invitationMapper.toResponse(saved);
    }

    private WeddingInvitationEntity owned(UUID owner, UUID invitationId) {
        requireOwner(owner);
        return invitationRepository.findByIdAndUserId(invitationId,owner)
            .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thiệp cưới hoặc bạn không có quyền truy cập."));
    }

    private boolean hasFeature(UUID owner,String feature) {
        var features=plans.current(owner).get("features");
        return features instanceof java.util.Map<?,?> values && Boolean.TRUE.equals(values.get(feature));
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
    private static void requireOwner(UUID owner) {
        if (owner == null) throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập");
    }
    private void requireSelectableTemplate(UUID selected,UUID current){
        if(selected.equals(current))return;
        var template=templateRepository.findById(selected).orElseThrow(()->new BusinessValidationException("Mẫu thiệp không tồn tại."));
        if(!"PUBLISHED".equals(template.getAdminStatus()))throw new BusinessValidationException("Mẫu hiện không được cung cấp cho thiệp mới. Thiệp đã tạo vẫn được giữ nguyên.");
    }

}
