package vn.thiepcuoi.media.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.media.dto.MediaAssetResponse;
import vn.thiepcuoi.media.entity.EditorMedia;
import vn.thiepcuoi.media.repository.EditorMediaRepository;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Service
public class MediaService {
    private final Path storage;
    private final EditorMediaRepository media;
    private final WeddingInvitationRepository invitations;
    private final MediaReadTokens tokens;

    public MediaService(@Value("${app.upload.dir:uploads}") String directory, EditorMediaRepository media,
            WeddingInvitationRepository invitations, MediaReadTokens tokens) {
        // New private media never enters the legacy /uploads/** static directory.
        Path legacy = Path.of(directory).toAbsolutePath().normalize();
        this.storage = legacy.resolveSibling(legacy.getFileName()+"-private");
        this.media=media; this.invitations=invitations; this.tokens=tokens;
        try { Files.createDirectories(storage); }
        catch(IOException failure){throw new IllegalStateException("Cannot initialize private media storage",failure);}
    }

    @Transactional
    public MediaAssetResponse uploadFile(UUID owner, MultipartFile file, MultipartFile thumbnail) {
        requireOwner(owner);
        if(file==null || file.isEmpty() || file.getSize()>20*1024*1024)throw new BusinessValidationException("Chọn tệp hợp lệ, tối đa 20 MB.");
        try {
            byte[] original;
            try(var input=file.getInputStream()){original=input.readNBytes(20*1024*1024+1);}
            String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(original));
            var duplicate=media.findByOwnerIdAndSha256(owner,hash);
            if(duplicate.isPresent()){duplicate.get().restore();return response(media.save(duplicate.get()));}
            var checked=MediaFiles.check(original,thumbnail==null?null:thumbnail.getBytes());
            UUID id=UUID.randomUUID(); String key=id+"."+checked.extension(), thumb=checked.thumbnail()==null?null:id+"-thumb.png";
            // Original bytes are retained privately for recovery; displayed derivatives strip metadata.
            Files.write(path(id+".original"),original);
            Files.write(path(key),checked.content());
            if(thumb!=null)Files.write(path(thumb),checked.thumbnail());
            String name=file.getOriginalFilename()==null?"Tệp tải lên":file.getOriginalFilename().replace('\\','/');
            name=name.substring(name.lastIndexOf('/')+1).replaceAll("[\\p{Cntrl}]","");
            if(name.isBlank())name="Tệp tải lên";if(name.length()>180)name=name.substring(0,180);
            var entity=new EditorMedia(id,owner,name,key,thumb,checked.mime(),checked.content().length,checked.width(),checked.height(),hash);
            try{return response(media.saveAndFlush(entity));}
            catch(RuntimeException failure){deleteFiles(entity);throw failure;}
        }catch(IOException failure){throw new BusinessValidationException("Chưa xử lý được tệp. Ảnh cũ và bản nháp được giữ nguyên.");}
        catch(java.security.NoSuchAlgorithmException impossible){throw new IllegalStateException(impossible);}
    }

    @Transactional(readOnly=true)
    public LibraryPage list(UUID owner,String query,String order,int page,int size,String kind) {
        requireOwner(owner);
        Sort sort=switch(order){case "name"->Sort.by("originalName").ascending();case "size"->Sort.by("sizeBytes").descending();default->Sort.by("createdAt").descending();};
        var found=media.findByOwnerIdAndRetiredAtIsNullAndOriginalNameContainingIgnoreCaseAndContentTypeStartingWith(owner,query==null?"":query.strip().substring(0,Math.min(100,query.strip().length())),"audio".equals(kind)?"audio/":"image/",PageRequest.of(Math.max(0,page),Math.min(60,Math.max(1,size)),sort));
        return new LibraryPage(found.getContent().stream().map(this::response).toList(),found.getTotalElements(),found.hasNext());
    }

    @Transactional(readOnly=true)
    public List<MediaAssetResponse> resolve(UUID owner,List<UUID> ids) {
        requireOwner(owner);if(ids==null || ids.size()>200)throw new BusinessValidationException("Chỉ tải tối đa 200 ảnh trong một lần.");
        return media.findByOwnerIdAndIdIn(owner,ids).stream().map(this::response).toList();
    }

    @Transactional(readOnly=true)
    public Content content(UUID id,UUID viewer,String token,boolean thumbnail,boolean original) {
        var entity=media.findById(id).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy tệp."));
        boolean owner=entity.getOwnerId().equals(viewer);
        boolean publicReference=!original && invitations.countPublicMediaReferences(reference(id))>0;
        if(!owner && (original || (!tokens.valid(id,token)&&!publicReference)))throw new ResourceNotFoundException("Không tìm thấy tệp.");
        String key=original?id+".original":thumbnail&&entity.getThumbnailKey()!=null?entity.getThumbnailKey():entity.getStorageKey();
        Path file=path(key);if(!Files.isRegularFile(file))throw new ResourceNotFoundException("Tệp chưa sẵn sàng.");
        return new Content(new FileSystemResource(file),thumbnail&&entity.getThumbnailKey()!=null?"image/png":entity.getContentType(),publicReference&&!owner,entity.getOriginalName());
    }

    @Transactional
    public void delete(UUID owner,UUID id) {
        requireOwner(owner);var entity=media.findByIdAndOwnerId(id,owner).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy tệp."));
        if(invitations.countOwnedMediaReferences(owner,reference(id))>0)throw new BusinessValidationException("Ảnh đang được dùng trong nháp hoặc phiên bản công khai. Hãy thay ảnh ở mọi vị trí trước khi xóa.");
        // Keep retired bytes for recovery; delete the searchable record only. A maintenance job may
        // prune orphan files after the retention window, never during an invitation edit.
        entity.retire();
        media.save(entity);
    }

    private MediaAssetResponse response(EditorMedia entity) {
        String url=reference(entity.getId()), token=tokens.issue(entity.getId());
        int count=(int)Math.min(Integer.MAX_VALUE,invitations.countOwnedMediaReferences(entity.getOwnerId(),url));
        return new MediaAssetResponse(entity.getId(),url,url+"?token="+token,url+"?thumbnail=true&token="+token,
                entity.getOriginalName(),entity.getSizeBytes(),entity.getContentType(),entity.getWidth(),entity.getHeight(),count,entity.getCreatedAt());
    }
    private Path path(String key){Path file=storage.resolve(key).normalize();if(!file.startsWith(storage))throw new IllegalArgumentException("Invalid media key");return file;}
    private void deleteFiles(EditorMedia entity){try{Files.deleteIfExists(path(entity.getStorageKey()));Files.deleteIfExists(path(entity.getId()+".original"));if(entity.getThumbnailKey()!=null)Files.deleteIfExists(path(entity.getThumbnailKey()));}catch(IOException ignored){/* Retain unlinked files on cleanup failure. */}}
    private static String reference(UUID id){return "/api/v1/media/"+id+"/content";}
    private static void requireOwner(UUID owner){if(owner==null)throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập.");}
    public record LibraryPage(List<MediaAssetResponse> items,long total,boolean hasNext){}
    public record Content(Resource resource,String contentType,boolean publicAsset,String filename){}
}
