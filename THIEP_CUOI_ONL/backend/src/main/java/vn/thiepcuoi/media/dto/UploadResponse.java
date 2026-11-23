package vn.thiepcuoi.media.dto;

public record UploadResponse(
        String url,
        String fileName,
        long sizeBytes,
        String contentType
) {}

