package vn.thiepcuoi.rsvp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ModerateWishRequest(@NotBlank @Pattern(regexp="^(VISIBLE|HIDDEN|PENDING)$") String status) {}
