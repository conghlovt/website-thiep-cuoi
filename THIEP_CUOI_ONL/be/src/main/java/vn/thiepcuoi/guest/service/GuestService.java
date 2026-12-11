package vn.thiepcuoi.guest.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.dto.*;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.time.Instant;
import java.util.*;

@Service
public class GuestService {
    private static final int MAX_IMPORT_ROWS = 500;
    private static final SecureRandom RANDOM = new SecureRandom();
    private final GuestRepository guestRepository;
    private final WeddingInvitationRepository invitationRepository;
    private final PlanEntitlementService plans;

    public GuestService(GuestRepository guestRepository, WeddingInvitationRepository invitationRepository,PlanEntitlementService plans) {
        this.guestRepository = guestRepository;
        this.invitationRepository = invitationRepository;
        this.plans = plans;
    }

    @Transactional
    public List<GuestResponse> getGuests(UUID owner, UUID invitationId) {
        requireOwnedInvitation(owner, invitationId, false);
        boolean personal=personalLinks(owner);
        return guestRepository.findByInvitationIdOrderByCreatedAtAsc(invitationId).stream()
                .map(guest -> GuestResponse.fromEntity(guest,personal)).toList();
    }

    @Transactional
    public GuestResponse createGuest(UUID owner, UUID invitationId, CreateGuestRequest request) {
        requireOwnedInvitation(owner, invitationId, true);
        plans.requireGuests(owner,invitationId,1);
        var row = validateRow(1, request);
        requireValid(row);
        // Manual entry deliberately permits homonyms. Bulk import alone skips normalized duplicates.
        return response(owner,guestRepository.save(newGuest(invitationId, row)));
    }

    @Transactional
    public GuestResponse updateGuest(UUID owner, UUID invitationId, UUID guestId, CreateGuestRequest request) {
        GuestEntity guest = ownedGuest(owner, invitationId, guestId);
        var row = validateRow(1, request);
        requireValid(row);
        applyRow(guest, row);
        return response(owner,guestRepository.save(guest));
    }

    @Transactional
    public GuestResponse markSent(UUID owner, UUID invitationId, UUID guestId, Boolean sent) {
        GuestEntity guest = ownedGuest(owner, invitationId, guestId);
        if (sent == null) throw new BusinessValidationException("Chọn trạng thái đã gửi hoặc chưa gửi.");
        guest.setSent(sent);
        return response(owner,guestRepository.save(guest));
    }

    @Transactional
    public GuestResponse revokeLink(UUID owner, UUID invitationId, UUID guestId) {
        GuestEntity guest = ownedGuest(owner, invitationId, guestId);
        plans.requireFeature(owner,"guest.link.personal");
        if (guest.getLinkRevokedAt() == null) guest.setLinkRevokedAt(Instant.now());
        return response(owner,guestRepository.save(guest));
    }

    @Transactional
    public GuestResponse regenerateLink(UUID owner, UUID invitationId, UUID guestId) {
        GuestEntity guest = ownedGuest(owner, invitationId, guestId);
        plans.requireFeature(owner,"guest.link.personal");
        byte[] token = new byte[24]; RANDOM.nextBytes(token);
        guest.setInviteToken(Base64.getUrlEncoder().withoutPadding().encodeToString(token));
        guest.setLinkRevokedAt(null);
        guest.setSent(false);
        return response(owner,guestRepository.save(guest));
    }

    @Transactional
    public void deleteGuest(UUID owner, UUID invitationId, UUID guestId) {
        ownedGuest(owner, invitationId, guestId);
        guestRepository.deleteByInvitationIdAndId(invitationId, guestId);
    }

    @Transactional
    public GuestImportPreview previewImport(UUID owner, UUID invitationId, GuestImportRequest request) {
        requireOwnedInvitation(owner, invitationId, false);
        plans.requireFeature(owner,"guest.import.excel");
        return buildPreview(invitationId, request);
    }

    @Transactional
    public GuestImportResult importGuests(UUID owner, UUID invitationId, GuestImportRequest request) {
        // All guest mutations take the same owned invitation lock. Concurrent imports see committed
        // guests before computing duplicates, without banning legitimate manually entered homonyms.
        requireOwnedInvitation(owner, invitationId, true);
        plans.requireFeature(owner,"guest.import.excel");
        GuestImportPreview preview = buildPreview(invitationId, request);
        for (var row : preview.rows()) requireValid(row); // no row is written before every row validates
        plans.requireGuests(owner,invitationId,preview.validCount());
        boolean personal=personalLinks(owner);
        List<GuestResponse> created = new ArrayList<>();
        for (var row : preview.rows()) {
            if (!row.duplicate()) created.add(GuestResponse.fromEntity(guestRepository.save(newGuest(invitationId, row)),personal));
        }
        return new GuestImportResult(List.copyOf(created), preview.duplicateCount());
    }

    private GuestImportPreview buildPreview(UUID invitationId, GuestImportRequest request) {
        if (request == null || request.rows() == null || request.rows().isEmpty() || request.rows().size() > MAX_IMPORT_ROWS) {
            throw new BusinessValidationException("Danh sách cần từ 1 đến 500 khách mời.");
        }
        Set<String> keys = new HashSet<>();
        for (var guest : guestRepository.findByInvitationIdOrderByCreatedAtAsc(invitationId)) {
            keys.add(key(guest.getGuestName(), guest.getSalutation(), null));
        }
        List<GuestImportPreview.Row> rows = new ArrayList<>();
        int duplicateCount = 0, validCount = 0;
        for (int index = 0; index < request.rows().size(); index++) {
            var row = validateRow(index + 1, request.rows().get(index));
            boolean duplicate = row.errors().isEmpty() && !keys.add(key(row.guestName(), row.salutation(), row.groupName()));
            if (duplicate) duplicateCount++;
            else if (row.errors().isEmpty()) validCount++;
            rows.add(new GuestImportPreview.Row(row.rowNumber(), row.guestName(), row.salutation(), row.groupName(), duplicate, row.errors()));
        }
        return new GuestImportPreview(List.copyOf(rows), validCount, duplicateCount);
    }

    private static GuestImportPreview.Row validateRow(int rowNumber, CreateGuestRequest request) {
        List<String> errors = new ArrayList<>();
        String name = normalize(request == null ? null : request.guestName());
        String salutation = normalize(request == null ? null : request.salutation());
        String group = normalize(request == null ? null : request.groupName());
        if (!group.isEmpty()) errors.add("Phân nhóm khách mời không còn được hỗ trợ.");
        if (salutation.isEmpty()) salutation = "Bạn";
        if (name.isEmpty()) errors.add("Tên khách mời không được để trống.");
        validateField(request == null ? null : request.guestName(), name, 150, "Tên khách mời", errors);
        validateField(request == null ? null : request.salutation(), salutation, 80, "Xưng hô", errors);
        validateField(request == null ? null : request.groupName(), group, 100, "Nhóm khách", errors);
        return new GuestImportPreview.Row(rowNumber, name, salutation, null, false, List.copyOf(errors));
    }

    private static void validateField(String raw, String normalized, int maximum, String label, List<String> errors) {
        if (normalized.codePointCount(0, normalized.length()) > maximum) errors.add(label + " tối đa " + maximum + " ký tự.");
        if (raw != null && raw.codePoints().anyMatch(value -> Character.isISOControl(value) || Character.getType(value) == Character.FORMAT)) {
            errors.add(label + " chứa ký tự điều khiển không hợp lệ.");
        }
    }

    private static String normalize(String value) {
        return value == null ? "" : Normalizer.normalize(value, Normalizer.Form.NFC)
                .replaceAll("[\\p{Z}\\s]+", " ").strip();
    }

    private static String key(String name, String salutation, String group) {
        return (normalize(name) + '\u0000' + normalize(salutation) + '\u0000' + normalize(group)).toLowerCase(Locale.ROOT);
    }

    private static void requireValid(GuestImportPreview.Row row) {
        if (!row.errors().isEmpty()) throw new BusinessValidationException("Dòng " + row.rowNumber() + ": " + String.join(" ", row.errors()));
    }

    private static GuestEntity newGuest(UUID invitationId, GuestImportPreview.Row row) {
        GuestEntity guest = new GuestEntity(); guest.setInvitationId(invitationId); applyRow(guest, row); return guest;
    }

    private static void applyRow(GuestEntity guest, GuestImportPreview.Row row) {
        guest.setGuestName(row.guestName()); guest.setSalutation(row.salutation());
    }

    private GuestEntity ownedGuest(UUID owner, UUID invitationId, UUID guestId) {
        requireOwnedInvitation(owner, invitationId, true);
        return guestRepository.findByIdAndInvitationId(guestId, invitationId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách mời."));
    }

    private void requireOwnedInvitation(UUID owner, UUID invitationId, boolean lock) {
        if (owner == null) throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập.");
        var invitation = lock ? invitationRepository.findOwnedForGuestUpdate(invitationId, owner)
                              : invitationRepository.findByIdAndUserId(invitationId, owner);
        invitation.orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới."));
    }

    @Transactional
    public PublicGuestResponse resolvePublicGuest(String slug, String token) {
        GuestEntity guest = requirePublicGuest(slug, token);
        if (guestRepository.recordOpen(guest.getId(), token, Instant.now()) != 1) {
            throw new ResourceNotFoundException("Link khách mời không còn hợp lệ.");
        }
        return new PublicGuestResponse(guest.getGuestName(), guest.getSalutation(),
                (guest.getSalutation() + " " + guest.getGuestName()).trim());
    }

    @Transactional
    public GuestEntity requirePublicGuest(String slug, String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{16,80}")) throw new ResourceNotFoundException("Link khách mời không còn hợp lệ.");
        var invitation = invitationRepository.findBySlug(slug).filter(value -> value.isPublished())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiệp cưới."));
        plans.requirePublic(invitation.getUserId());
        plans.requireFeature(invitation.getUserId(),"guest.link.personal");
        return guestRepository.findByInviteToken(token)
                .filter(guest -> guest.getInvitationId().equals(invitation.getId()) && guest.getLinkRevokedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Link khách mời không còn hợp lệ."));
    }

    private boolean personalLinks(UUID owner) {
        var features=plans.current(owner).get("features");
        return features instanceof Map<?,?> values && Boolean.TRUE.equals(values.get("guest.link.personal"));
    }

    private GuestResponse response(UUID owner,GuestEntity guest) {
        return GuestResponse.fromEntity(guest,personalLinks(owner));
    }

    @Transactional
    public List<GuestResponse> exportGuests(UUID owner,UUID invitationId) {
        requireOwnedInvitation(owner,invitationId,false);
        plans.requireFeature(owner,"guest.export.excel");
        return guestRepository.findByInvitationIdOrderByCreatedAtAsc(invitationId).stream()
            .map(guest -> GuestResponse.fromEntity(guest,false)).toList();
    }

    @Transactional
    public GuestPage page(UUID owner,UUID invitationId,int page,int size,boolean export) {
        requireOwnedInvitation(owner,invitationId,false);
        if(page<0 || page>1_000_000 || size<1 || size>500)
            throw new BusinessValidationException("Trang phải từ 0; mỗi trang từ 1 đến 500 khách mời.");
        if(export)plans.requireFeature(owner,"guest.export.excel");
        boolean personal=!export && personalLinks(owner);
        var result=guestRepository.findByInvitationId(invitationId,org.springframework.data.domain.PageRequest.of(page,size,
            org.springframework.data.domain.Sort.by("createdAt").ascending().and(org.springframework.data.domain.Sort.by("id").ascending())));
        return new GuestPage(result.getContent().stream().map(guest -> GuestResponse.fromEntity(guest,personal)).toList(),result.getTotalElements(),page,size);
    }

    @Transactional
    public List<GuestResponse> bulkLinks(UUID owner,UUID invitationId,List<UUID> guestIds) {
        requireOwnedInvitation(owner,invitationId,true);
        plans.requireFeature(owner,"guest.link.bulk");
        plans.requireFeature(owner,"guest.link.personal");
        if(guestIds==null || guestIds.isEmpty() || guestIds.size()>500 || guestIds.stream().anyMatch(Objects::isNull))
            throw new BusinessValidationException("Chọn từ 1 đến 500 khách mời cho mỗi lần tạo link.");
        List<GuestResponse> result=new ArrayList<>();
        for(UUID id:new LinkedHashSet<>(guestIds)) {
            var guest=guestRepository.findByIdAndInvitationId(id,invitationId)
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy khách mời trong thiệp này."));
            if(guest.getLinkRevokedAt()!=null)throw new BusinessValidationException("Link đã thu hồi cần được tạo lại riêng trước khi sử dụng.");
            result.add(GuestResponse.fromEntity(guest,true));
        }
        return List.copyOf(result);
    }
}
