package vn.thiepcuoi.media.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.web.multipart.MultipartFile;
import vn.thiepcuoi.common.exception.BusinessException;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.atomic.AtomicBoolean;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MediaServiceTest {
    @TempDir Path directory;

    private MultipartFile file(InputStream stream) throws IOException {
        MultipartFile file = mock(MultipartFile.class);
        when(file.getSize()).thenReturn(3L);
        when(file.getContentType()).thenReturn("image/png");
        when(file.getOriginalFilename()).thenReturn("photo.png");
        when(file.getInputStream()).thenReturn(stream);
        return file;
    }

    @Test void closesStreamAfterSuccessfulUpload() throws IOException {
        AtomicBoolean closed = new AtomicBoolean();
        InputStream input = new ByteArrayInputStream(new byte[]{1, 2, 3}) {
            @Override public void close() throws IOException { closed.set(true); super.close(); }
        };
        var result = new MediaService(directory.toString()).uploadFile(file(input));
        assertTrue(closed.get());
        assertArrayEquals(new byte[]{1, 2, 3}, Files.readAllBytes(directory.resolve(result.fileName())));
        assertEquals("/uploads/" + result.fileName(), result.url());
    }

    @Test void closesStreamWhenCopyFails() throws IOException {
        AtomicBoolean closed = new AtomicBoolean();
        InputStream input = new InputStream() {
            @Override public int read() throws IOException { throw new IOException("read failed"); }
            @Override public void close() { closed.set(true); }
        };
        MultipartFile upload = file(input);
        assertThrows(BusinessException.class, () -> new MediaService(directory.toString()).uploadFile(upload));
        assertTrue(closed.get());
    }
}
