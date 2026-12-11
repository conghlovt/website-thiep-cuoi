package vn.thiepcuoi.invitation.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WeddingInvitationRepository extends JpaRepository<WeddingInvitationEntity, UUID> {

    Optional<WeddingInvitationEntity> findBySlug(String slug);

    Optional<WeddingInvitationEntity> findByIdAndUserId(UUID id, UUID userId);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select i from WeddingInvitationEntity i where i.id = :id and i.userId = :owner")
    Optional<WeddingInvitationEntity> findOwnedForGuestUpdate(
            @org.springframework.data.repository.query.Param("id") UUID id,
            @org.springframework.data.repository.query.Param("owner") UUID owner);

    List<WeddingInvitationEntity> findAllByUserIdOrderByUpdatedAtDesc(UUID userId);

    boolean existsBySlug(String slug);
    @org.springframework.data.jpa.repository.Query(value = "select count(*) from wedding_invitations where is_published = true and cast(published_snapshot as text) like concat('%', :reference, '%')", nativeQuery = true)
    long countPublicMediaReferences(@org.springframework.data.repository.query.Param("reference") String reference);
    @org.springframework.data.jpa.repository.Query(value = "select count(*) from wedding_invitations i where i.user_id = :owner and (cast(i.editor_data as text) like concat('%', :reference, '%') or cast(i.published_snapshot as text) like concat('%', :reference, '%') or exists(select 1 from invitation_revisions r where r.invitation_id=i.id and r.owner_id=:owner and r.snapshot like concat('%', :reference, '%')))", nativeQuery = true)
    long countOwnedMediaReferences(@org.springframework.data.repository.query.Param("owner") UUID owner, @org.springframework.data.repository.query.Param("reference") String reference);
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("update WeddingInvitationEntity i set i.viewCount = i.viewCount + 1 where i.id = :id")
    void incrementViews(@org.springframework.data.repository.query.Param("id") UUID id);

}

