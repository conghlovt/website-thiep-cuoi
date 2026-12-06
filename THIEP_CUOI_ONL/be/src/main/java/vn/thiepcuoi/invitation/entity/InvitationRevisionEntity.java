package vn.thiepcuoi.invitation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "invitation_revisions")
public class InvitationRevisionEntity {
    @Id private UUID id;
    @Column(name = "invitation_id", nullable = false) private UUID invitationId;
    @Column(name = "owner_id", nullable = false) private UUID ownerId;
    @Column(name = "draft_revision", nullable = false) private long draftRevision;
    @Column(nullable = false, length = 32) private String reason;
    @Column(nullable = false, columnDefinition = "text") private String snapshot;
    @Column(name = "size_bytes", nullable = false) private long sizeBytes;
    @Column(name = "created_at", nullable = false) private Instant createdAt;
    protected InvitationRevisionEntity() {}
    public InvitationRevisionEntity(UUID invitationId, UUID ownerId, long draftRevision, String reason, String snapshot, long sizeBytes) {
        this.id=UUID.randomUUID();this.invitationId=invitationId;this.ownerId=ownerId;this.draftRevision=draftRevision;
        this.reason=reason;this.snapshot=snapshot;this.sizeBytes=sizeBytes;this.createdAt=Instant.now();
    }
    public UUID getId(){return id;}
    public UUID getInvitationId(){return invitationId;}
    public UUID getOwnerId(){return ownerId;}
    public long getDraftRevision(){return draftRevision;}
    public String getReason(){return reason;}
    public String getSnapshot(){return snapshot;}
    public long getSizeBytes(){return sizeBytes;}
    public Instant getCreatedAt(){return createdAt;}
}
