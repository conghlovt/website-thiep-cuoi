package vn.thiepcuoi.rsvp.dto;

import java.time.Instant;
import java.util.UUID;

/** Public greeting only. Attendance and logistical notes remain owner data. */
public record PublicWishDto(UUID id, String respondentName, String wishMessage, Instant createdAt) { }
