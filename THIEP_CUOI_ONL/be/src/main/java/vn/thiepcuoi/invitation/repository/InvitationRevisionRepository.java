package vn.thiepcuoi.invitation.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.thiepcuoi.invitation.entity.InvitationRevisionEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InvitationRevisionRepository extends JpaRepository<InvitationRevisionEntity, UUID> {
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query(value="insert into invitation_revisions(id,invitation_id,owner_id,draft_revision,reason,snapshot,size_bytes,created_at) values(:id,:invitation,:owner,:revision,:reason,:snapshot,:bytes,:created) on conflict(invitation_id,draft_revision) do nothing",nativeQuery=true)
    int insertIfAbsent(@org.springframework.data.repository.query.Param("id") UUID id,
        @org.springframework.data.repository.query.Param("invitation") UUID invitation,
        @org.springframework.data.repository.query.Param("owner") UUID owner,
        @org.springframework.data.repository.query.Param("revision") long revision,
        @org.springframework.data.repository.query.Param("reason") String reason,
        @org.springframework.data.repository.query.Param("snapshot") String snapshot,
        @org.springframework.data.repository.query.Param("bytes") long bytes,
        @org.springframework.data.repository.query.Param("created") java.time.Instant created);
    boolean existsByInvitationIdAndDraftRevision(UUID invitationId, long draftRevision);
    List<InvitationRevisionEntity> findByInvitationIdAndOwnerIdOrderByDraftRevisionDesc(UUID invitationId, UUID ownerId);
    Optional<InvitationRevisionEntity> findByIdAndInvitationIdAndOwnerId(UUID id, UUID invitationId, UUID ownerId);
}
