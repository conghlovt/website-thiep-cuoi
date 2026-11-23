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

    Optional<GuestEntity> findByInviteToken(String inviteToken);

    void deleteByInvitationIdAndId(UUID invitationId, UUID id);
}

