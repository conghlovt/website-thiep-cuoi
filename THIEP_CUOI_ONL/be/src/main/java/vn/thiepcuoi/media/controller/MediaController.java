package vn.thiepcuoi.media.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;
import java.util.UUID;
import java.util.List;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.media.dto.MediaAssetResponse;
import vn.thiepcuoi.media.service.MediaService;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {

    private final MediaService mediaService;

    public MediaController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<MediaAssetResponse>> uploadFile(
            @AuthenticationPrincipal UUID owner,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value="thumbnail",required=false) MultipartFile thumbnail
    ) {
        MediaAssetResponse response = mediaService.uploadFile(owner,file,thumbnail);
        return ResponseEntity.ok(ApiResponse.ok(response, "Tải tập tin lên thành công"));
    }

    @GetMapping
    public ApiResponse<MediaService.LibraryPage> list(@AuthenticationPrincipal UUID owner,
            @RequestParam(defaultValue="") String query,@RequestParam(defaultValue="recent") String order,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="30") int size,@RequestParam(defaultValue="image") String kind) {
        return ApiResponse.ok(mediaService.list(owner,query,order,page,size,kind),"Thư viện của bạn");
    }
    @PostMapping("/resolve")
    public ApiResponse<List<MediaAssetResponse>> resolve(@AuthenticationPrincipal UUID owner,@RequestBody List<UUID> ids) {
        return ApiResponse.ok(mediaService.resolve(owner,ids),"Đã tải ảnh xem trước");
    }
    @GetMapping("/{id}/content")
    public ResponseEntity<Resource> content(@PathVariable UUID id,@AuthenticationPrincipal UUID viewer,
            @RequestParam(required=false) String token,@RequestParam(defaultValue="false") boolean thumbnail) {
        var content=mediaService.content(id,viewer,token,thumbnail,false);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(content.contentType()))
                .cacheControl(content.publicAsset()?CacheControl.noCache():CacheControl.noStore())
                .header("X-Content-Type-Options","nosniff").header("Referrer-Policy","no-referrer").body(content.resource());
    }
    @GetMapping("/{id}/original")
    public ResponseEntity<Resource> original(@PathVariable UUID id,@AuthenticationPrincipal UUID owner) {
        var content=mediaService.content(id,owner,null,false,true);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM).cacheControl(CacheControl.noStore())
                .header("Content-Disposition","attachment; filename=original").header("X-Content-Type-Options","nosniff").body(content.resource());
    }
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id,@AuthenticationPrincipal UUID owner){mediaService.delete(owner,id);return ApiResponse.ok(null,"Đã xóa tệp khỏi thư viện.");}
}

