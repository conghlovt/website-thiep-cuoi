package vn.thiepcuoi.media.dto;

import java.time.Instant;
import java.util.UUID;

public record MediaAssetResponse(UUID id, String url, String previewUrl, String thumbnailUrl,
        String fileName, long sizeBytes, String contentType, int width, int height, int usageCount, Instant createdAt) {}
