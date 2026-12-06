package vn.thiepcuoi.rsvp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import vn.thiepcuoi.rsvp.entity.GuestResponseEntity;

import java.util.List;
import java.util.UUID;

@Repository
public interface GuestResponseRepository extends JpaRepository<GuestResponseEntity, UUID> {
    List<GuestResponseEntity> findAllByInvitationIdOrderByCreatedAtDesc(UUID invitationId);
    long countByInvitationId(UUID invitationId);
    java.util.Optional<GuestResponseEntity> findByIdAndInvitationId(UUID id, UUID invitationId);
}

