package vn.thiepcuoi.rsvp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "guest_responses")
public class GuestResponseEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "invitation_id", nullable = false)
    private UUID invitationId;

    @Column(name = "guest_id")
    private UUID guestId;

    @Column(name = "respondent_name", nullable = false, length = 150)
    private String respondentName;

    @Column(name = "attendance_status", nullable = false, length = 30)
    private String attendanceStatus;

    @Column(name = "attendee_count", nullable = false)
    private int attendeeCount;

    @Column(name = "needs_shuttle", nullable = false)
    private boolean needsShuttle;

    @Column(name = "dietary_note", length = 255)
    private String dietaryNote;

    @Column(name = "wish_message", columnDefinition = "TEXT")
    private String wishMessage;

    @Column(name = "song_request", length = 200)
    private String songRequest;

    @Column(name = "event_id", length = 80)
    private String eventId;
    @Column(name = "response_kind", nullable = false, length = 8)
    private String responseKind = "RSVP";
    @Column(name = "wish_status", nullable = false, length = 12)
    private String wishStatus = "VISIBLE";

    public String getEventId() { return eventId; }
    public void setEventId(String value) { eventId=value; }
    public String getResponseKind() { return responseKind; }
    public void setResponseKind(String value) { responseKind=value; }
    public String getWishStatus() { return wishStatus; }
    public void setWishStatus(String value) { wishStatus=value; }

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID();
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

    public UUID getInvitationId() {
        return invitationId;
    }

    public void setInvitationId(UUID invitationId) {
        this.invitationId = invitationId;
    }

    public UUID getGuestId() {
        return guestId;
    }

    public void setGuestId(UUID guestId) {
        this.guestId = guestId;
    }

    public String getRespondentName() {
        return respondentName;
    }

    public void setRespondentName(String respondentName) {
        this.respondentName = respondentName;
    }

    public String getAttendanceStatus() {
        return attendanceStatus;
    }

    public void setAttendanceStatus(String attendanceStatus) {
        this.attendanceStatus = attendanceStatus;
    }

    public int getAttendeeCount() {
        return attendeeCount;
    }

    public void setAttendeeCount(int attendeeCount) {
        this.attendeeCount = attendeeCount;
    }

    public boolean isNeedsShuttle() {
        return needsShuttle;
    }

    public void setNeedsShuttle(boolean needsShuttle) {
        this.needsShuttle = needsShuttle;
    }

    public String getDietaryNote() {
        return dietaryNote;
    }

    public void setDietaryNote(String dietaryNote) {
        this.dietaryNote = dietaryNote;
    }

    public String getWishMessage() {
        return wishMessage;
    }

    public void setWishMessage(String wishMessage) {
        this.wishMessage = wishMessage;
    }

    public String getSongRequest() {
        return songRequest;
    }

    public void setSongRequest(String songRequest) {
        this.songRequest = songRequest;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}

