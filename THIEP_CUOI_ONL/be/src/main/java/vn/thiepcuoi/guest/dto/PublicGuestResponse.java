package vn.thiepcuoi.guest.dto;

/** Recipient-only context. Never expose owner email, guest lists or internal identifiers. */
public record PublicGuestResponse(String guestName, String salutation, String greeting) {}
