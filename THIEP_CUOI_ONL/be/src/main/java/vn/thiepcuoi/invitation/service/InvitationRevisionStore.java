package vn.thiepcuoi.invitation.service;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.dto.InvitationDraftSnapshot;
import vn.thiepcuoi.invitation.dto.InvitationRevisionResponse;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.entity.InvitationRevisionEntity;
import vn.thiepcuoi.invitation.repository.InvitationRevisionRepository;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

/** Complete private recovery documents; never modifies or reads another owner's invitation. */
@Component
public class InvitationRevisionStore {
    private final InvitationRevisionRepository repository;
    private final ObjectMapper json;
    public InvitationRevisionStore(InvitationRevisionRepository repository, ObjectMapper json) {
        this.repository=repository;this.json=json;
    }
    @Transactional
    public void capture(WeddingInvitationEntity invitation, String reason) {
        if(invitation.getId()==null || repository.existsByInvitationIdAndDraftRevision(invitation.getId(),invitation.getDraftRevision()))return;
        String snapshot=json.writeValueAsString(InvitationDraftSnapshot.from(invitation));
        long bytes=snapshot.getBytes(StandardCharsets.UTF_8).length;
        if(bytes>64L*1024*1024)throw new BusinessValidationException("Bản sao quá lớn. Hãy chuyển ảnh nhúng vào thư viện trước khi lưu.");
        var captured=new InvitationRevisionEntity(invitation.getId(),invitation.getUserId(),invitation.getDraftRevision(),reason,snapshot,bytes);
        if(repository.insertIfAbsent(captured.getId(),captured.getInvitationId(),captured.getOwnerId(),captured.getDraftRevision(),reason,snapshot,bytes,captured.getCreatedAt())==0)return;
        var entries=repository.findByInvitationIdAndOwnerIdOrderByDraftRevisionDesc(invitation.getId(),invitation.getUserId());
        long total=0;int retained=0;
        for(var entry:entries) {
            if(retained>0 && (retained>=50 || total+entry.getSizeBytes()>40L*1024*1024))repository.delete(entry);
            else{total+=entry.getSizeBytes();retained++;}
        }
    }
    @Transactional(readOnly=true)
    public List<InvitationRevisionResponse> list(UUID owner, UUID invitationId) {
        return repository.findByInvitationIdAndOwnerIdOrderByDraftRevisionDesc(invitationId,owner).stream().map(InvitationRevisionResponse::from).toList();
    }
    @Transactional(readOnly=true)
    public InvitationDraftSnapshot read(UUID owner, UUID invitationId, UUID revisionId) {
        var entry=repository.findByIdAndInvitationIdAndOwnerId(revisionId,invitationId,owner)
            .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy mốc khôi phục của thiệp này."));
        try{return json.readValue(entry.getSnapshot(),InvitationDraftSnapshot.class);}
        catch(RuntimeException error){throw new BusinessValidationException("Bản sao chưa đọc được. Bản nháp hiện tại được giữ nguyên.");}
    }
}
