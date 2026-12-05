package vn.thiepcuoi.user.dto;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String email,
        String fullName,
        String phoneNumber,
        String avatarUrl,
        boolean googleLinked,
        String role,
        String planTier,
        Instant createdAt
) {
}

