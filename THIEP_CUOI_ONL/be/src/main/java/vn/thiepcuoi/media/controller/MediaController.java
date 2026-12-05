package vn.thiepcuoi.media.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.media.dto.UploadResponse;
import vn.thiepcuoi.media.service.MediaService;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {

    private final MediaService mediaService;

    public MediaController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<UploadResponse>> uploadFile(
            @RequestParam("file") MultipartFile file
    ) {
        UploadResponse response = mediaService.uploadFile(file);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tải tập tin lên thành công"));
    }
}

