package vn.thiepcuoi.guest.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import vn.thiepcuoi.guest.entity.GuestEntity;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GuestRepository extends JpaRepository<GuestEntity, UUID> {

    List<GuestEntity> findByInvitationIdOrderByCreatedAtAsc(UUID invitationId);

    org.springframework.data.domain.Page<GuestEntity> findByInvitationId(UUID invitationId,org.springframework.data.domain.Pageable pageable);

    Optional<GuestEntity> findByInviteToken(String inviteToken);

    Optional<GuestEntity> findByIdAndInvitationId(UUID id, UUID invitationId);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("update GuestEntity g set g.openCount = case when g.openCount < 2147483647 then g.openCount + 1 else g.openCount end, g.lastOpenedAt = :openedAt where g.id = :id and g.inviteToken = :token and g.linkRevokedAt is null")
    int recordOpen(@org.springframework.data.repository.query.Param("id") UUID id,
                   @org.springframework.data.repository.query.Param("token") String token,
                   @org.springframework.data.repository.query.Param("openedAt") java.time.Instant openedAt);

    void deleteByInvitationIdAndId(UUID invitationId, UUID id);
}

