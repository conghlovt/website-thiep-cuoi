package vn.thiepcuoi.media.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.thiepcuoi.media.entity.EditorMedia;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EditorMediaRepository extends JpaRepository<EditorMedia, UUID> {
    Optional<EditorMedia> findByIdAndOwnerId(UUID id, UUID ownerId);
    Optional<EditorMedia> findByOwnerIdAndSha256(UUID ownerId, String sha256);
    Page<EditorMedia> findByOwnerIdAndRetiredAtIsNullAndOriginalNameContainingIgnoreCaseAndContentTypeStartingWith(UUID ownerId, String query, String contentType, Pageable page);
    List<EditorMedia> findByOwnerIdAndIdIn(UUID ownerId, List<UUID> ids);
}
