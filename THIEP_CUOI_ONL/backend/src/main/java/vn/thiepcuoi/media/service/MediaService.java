package vn.thiepcuoi.media.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import vn.thiepcuoi.common.exception.BusinessException;
import vn.thiepcuoi.media.dto.UploadResponse;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class MediaService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "audio/mpeg",
            "audio/mp3"
    );

    private static final long MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

    private final Path uploadStoragePath;

    public MediaService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadStoragePath = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadStoragePath);
        } catch (IOException e) {
            throw new IllegalStateException("Không thể khởi tạo thư mục lưu trữ media: " + uploadDir, e);
        }
    }

    public UploadResponse uploadFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Vui lòng chọn tập tin để tải lên");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BusinessException("Kích thước tập tin vượt quá giới hạn cho phép (tối đa 20MB)");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new BusinessException("Định dạng tập tin không được hỗ trợ. Chỉ chấp nhận ảnh JPG, PNG, WEBP, GIF và âm thanh MP3");
        }

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        String uniqueFileName = UUID.randomUUID() + extension;
        Path targetLocation = this.uploadStoragePath.resolve(uniqueFileName);

        try (InputStream input = file.getInputStream()) {
            Files.copy(input, targetLocation, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new BusinessException("Lỗi trong quá trình lưu trữ tập tin: " + e.getMessage());
        }

        String publicUrl = "/uploads/" + uniqueFileName;
        return new UploadResponse(publicUrl, uniqueFileName, file.getSize(), contentType);
    }
}

