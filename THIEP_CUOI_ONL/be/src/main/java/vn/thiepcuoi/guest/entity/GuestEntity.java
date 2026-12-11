package vn.thiepcuoi.guest.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "guests")
public class GuestEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "invitation_id", nullable = false)
    private UUID invitationId;

    @Column(name = "guest_name", nullable = false, length = 150)
    private String guestName;

    @Column(name = "salutation", nullable = false, length = 80)
    private String salutation;

    @Column(name = "group_name", length = 100)
    private String groupName;

    @Column(name = "invite_token", nullable = false, unique = true, length = 80)
    private String inviteToken;

    @Column(name = "is_sent", nullable = false)
    private boolean isSent;

    @Column(name = "open_count", nullable = false)
    private int openCount;

    @Column(name = "link_revoked_at")
    private Instant linkRevokedAt;

    @Column(name = "last_opened_at")
    private Instant lastOpenedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID();
        }
        if (this.salutation == null) {
            this.salutation = "Bạn";
        }
        if (this.inviteToken == null) {
            byte[] random = new byte[24];
            new java.security.SecureRandom().nextBytes(random);
            this.inviteToken = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(random);
        }
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getInvitationId() {
        return invitationId;
    }

    public void setInvitationId(UUID invitationId) {
        this.invitationId = invitationId;
    }

    public String getGuestName() {
        return guestName;
    }

    public void setGuestName(String guestName) {
        this.guestName = guestName;
    }

    public String getSalutation() {
        return salutation;
    }

    public void setSalutation(String salutation) {
        this.salutation = salutation;
    }

    public String getGroupName() {
        return groupName;
    }

    public void setGroupName(String groupName) {
        this.groupName = groupName;
    }

    public String getInviteToken() {
        return inviteToken;
    }

    public void setInviteToken(String inviteToken) {
        this.inviteToken = inviteToken;
    }

    public boolean isSent() {
        return isSent;
    }

    public void setSent(boolean sent) {
        isSent = sent;
    }

    public int getOpenCount() {
        return openCount;
    }

    public void setOpenCount(int openCount) {
        this.openCount = openCount;
    }

    public Instant getLinkRevokedAt() { return linkRevokedAt; }
    public void setLinkRevokedAt(Instant linkRevokedAt) { this.linkRevokedAt = linkRevokedAt; }
    public Instant getLastOpenedAt() { return lastOpenedAt; }
    public void setLastOpenedAt(Instant lastOpenedAt) { this.lastOpenedAt = lastOpenedAt; }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}

