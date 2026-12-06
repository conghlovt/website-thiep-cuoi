package vn.thiepcuoi.media.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.web.multipart.MultipartFile;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.media.repository.EditorMediaRepository;
import vn.thiepcuoi.media.entity.EditorMedia;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MediaServiceTest {
    @TempDir Path directory;
    final UUID owner=UUID.randomUUID();
    final EditorMediaRepository media=mock(EditorMediaRepository.class);
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final MediaReadTokens tokens=new MediaReadTokens("qa-only-media-signing-secret");
    MediaService service(){when(media.saveAndFlush(any())).thenAnswer(call->call.getArgument(0));return new MediaService(directory.resolve("uploads").toString(),media,invitations,tokens);}
    byte[] png()throws IOException{var image=new BufferedImage(4,3,BufferedImage.TYPE_INT_ARGB);image.setRGB(1,1,0x40ff0000);var output=new ByteArrayOutputStream();ImageIO.write(image,"png",output);return output.toByteArray();}
    MultipartFile file(InputStream stream)throws IOException{var file=mock(MultipartFile.class);when(file.getSize()).thenReturn(64L);when(file.getOriginalFilename()).thenReturn("../photo.png");when(file.getInputStream()).thenReturn(stream);return file;}

    @Test void closesStreamAfterSuccessfulUploadAndRetainsOriginalPrivately()throws IOException{
        AtomicBoolean closed=new AtomicBoolean();byte[] original=png();
        InputStream input=new ByteArrayInputStream(original){@Override public void close()throws IOException{closed.set(true);super.close();}};
        var result=service().uploadFile(owner,file(input),null);
        assertTrue(closed.get());assertEquals("/api/v1/media/"+result.id()+"/content",result.url());assertFalse(result.url().startsWith("/uploads/"));
        assertArrayEquals(original,Files.readAllBytes(directory.resolve("uploads-private").resolve(result.id()+".original")));
        assertEquals("photo.png",result.fileName());assertEquals(4,result.width());
    }
    @Test void closesStreamWhenReadFails()throws IOException{
        AtomicBoolean closed=new AtomicBoolean();var input=new InputStream(){@Override public int read()throws IOException{throw new IOException("read failed");}@Override public void close(){closed.set(true);}};
        var upload=file(input);assertThrows(BusinessValidationException.class,()->service().uploadFile(owner,upload,null));assertTrue(closed.get());
    }
    @Test void rejectsForgedMimeAndScriptPayload()throws IOException{var upload=file(new ByteArrayInputStream("<svg onload=alert(1)>".getBytes()));when(upload.getContentType()).thenReturn("image/png");assertThrows(BusinessValidationException.class,()->service().uploadFile(owner,upload,null));verify(media,never()).saveAndFlush(any());}
    @Test void pngTransparencySurvivesOptimization()throws IOException{var checked=MediaFiles.check(png(),null);var image=ImageIO.read(new ByteArrayInputStream(checked.content()));assertEquals(0x40,image.getRGB(1,1)>>>24);assertNotNull(checked.thumbnail());}
    @Test void rejectsOversizedPayload(){assertThrows(BusinessValidationException.class,()->MediaFiles.check(new byte[20*1024*1024+1],null));}
    @Test void signaturesAreScopedAndTamperResistant(){UUID id=UUID.randomUUID();String token=tokens.issue(id);assertTrue(tokens.valid(id,token));assertFalse(tokens.valid(UUID.randomUUID(),token));assertFalse(tokens.valid(id,token+"x"));assertFalse(tokens.valid(id,"1.invalid"));}
    @Test void privateImageRequiresOwnerOrReadCapability(){UUID id=UUID.randomUUID();var entity=new EditorMedia(id,owner,"a.png",id+".png",null,"image/png",10,4,3,"sha");when(media.findById(id)).thenReturn(Optional.of(entity));assertThrows(ResourceNotFoundException.class,()->service().content(id,UUID.randomUUID(),null,false,false));}
    @Test void originalCannotBeReadWithImageCapability(){UUID id=UUID.randomUUID();var entity=new EditorMedia(id,owner,"a.png",id+".png",null,"image/png",10,4,3,"sha");when(media.findById(id)).thenReturn(Optional.of(entity));assertThrows(ResourceNotFoundException.class,()->service().content(id,null,tokens.issue(id),false,true));}
    @Test void assetInDraftOrFrozenVersionCannotBeDeleted(){UUID id=UUID.randomUUID();var entity=new EditorMedia(id,owner,"a.png",id+".png",null,"image/png",10,4,3,"sha");when(media.findByIdAndOwnerId(id,owner)).thenReturn(Optional.of(entity));when(invitations.countOwnedMediaReferences(owner,"/api/v1/media/"+id+"/content")).thenReturn(1L);assertThrows(BusinessValidationException.class,()->service().delete(owner,id));verify(media,never()).delete(any());}
    @Test void anotherOwnerCannotDeleteAsset(){assertThrows(ResourceNotFoundException.class,()->service().delete(UUID.randomUUID(),UUID.randomUUID()));verify(media,never()).delete(any());}
}
