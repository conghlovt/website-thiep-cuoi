package vn.thiepcuoi.media.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "editor_media")
public class EditorMedia {
    @Id private UUID id;
    @Column(nullable=false) private UUID ownerId;
    @Column(nullable=false, length=180) private String originalName;
    @Column(nullable=false, length=100) private String storageKey;
    @Column(length=100) private String thumbnailKey;
    @Column(nullable=false, length=80) private String contentType;
    @Column(nullable=false) private long sizeBytes;
    @Column(nullable=false) private int width;
    @Column(nullable=false) private int height;
    @Column(nullable=false, length=64) private String sha256;
    @Column(nullable=false) private Instant createdAt;
    private Instant retiredAt;
    protected EditorMedia() {}
    public EditorMedia(UUID id, UUID owner, String name, String key, String thumb, String mime, long bytes, int width, int height, String hash) {
        this.id=id; this.ownerId=owner; this.originalName=name; this.storageKey=key; this.thumbnailKey=thumb;
        this.contentType=mime; this.sizeBytes=bytes; this.width=width; this.height=height; this.sha256=hash; this.createdAt=Instant.now();
    }
    public UUID getId(){return id;} public UUID getOwnerId(){return ownerId;}
    public String getOriginalName(){return originalName;} public String getStorageKey(){return storageKey;}
    public String getThumbnailKey(){return thumbnailKey;} public String getContentType(){return contentType;}
    public long getSizeBytes(){return sizeBytes;} public int getWidth(){return width;} public int getHeight(){return height;}
    public String getSha256(){return sha256;} public Instant getCreatedAt(){return createdAt;}
    public void retire(){retiredAt=Instant.now();} public void restore(){retiredAt=null;}
}
