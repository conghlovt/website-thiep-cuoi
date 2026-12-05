package vn.thiepcuoi.invitation.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WeddingInvitationRepository extends JpaRepository<WeddingInvitationEntity, UUID> {

    Optional<WeddingInvitationEntity> findBySlug(String slug);

    Optional<WeddingInvitationEntity> findByIdAndUserId(UUID id, UUID userId);

    List<WeddingInvitationEntity> findAllByUserIdOrderByUpdatedAtDesc(UUID userId);

    boolean existsBySlug(String slug);
}

