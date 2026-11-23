package vn.thiepcuoi.template.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.repository.UserRepository;
import static org.mockito.Mockito.*;

class TemplateDataInitializerTest {
    @Test void alreadySeededCatalogCountsOnlyOnce() {
        var templates = mock(WeddingTemplateRepository.class);
        var users = mock(UserRepository.class);
        when(templates.count()).thenReturn(277L);
        new TemplateDataInitializer(templates, users, new ObjectMapper()).run();
        verify(templates).count();
        verifyNoMoreInteractions(templates);
    }
}
