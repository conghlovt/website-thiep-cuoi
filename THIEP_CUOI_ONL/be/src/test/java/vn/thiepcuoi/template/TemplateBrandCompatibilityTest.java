package vn.thiepcuoi.template;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.mapper.WeddingTemplateMapper;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.template.service.WeddingTemplateService;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class TemplateBrandCompatibilityTest {
    @Test void oldSourceResponsesUseLoveaWithoutChangingTemplateIdentityOrUrls() {
        var mapper = new WeddingTemplateMapper();
        var template = new WeddingTemplateEntity();
        UUID id = UUID.randomUUID(); template.setId(id); template.setCode("CL122");
        template.setSlug("thiep-cuoi-122"); template.setOriginalSlug("thiep-cuoi-122");
        template.setPreviewUrl("/legacy/cinelove/cinelove.me/template/thiep-cuoi-122/preview.html");
        for (String source : Arrays.asList(null, "", "LOVEA", "CINELOVE", "CHUNGDOI", " cinelove ")) {
            template.setSource(source);
            var response = mapper.toResponse(template);
            assertEquals(TemplateBrand.SOURCE, response.source());
            assertEquals(id, response.id()); assertEquals("CL122", response.code());
            assertEquals(template.getPreviewUrl(), response.previewUrl());
            assertEquals(source, template.getSource(), "Mapping must not modify stored entities");
        }
    }

    @Test void oldSourceFiltersAliasToLoveaWhileAllAndUnknownFiltersKeepTheirMeaning() {
        var repository = mock(WeddingTemplateRepository.class);
        when(repository.searchTemplates(any(), any(), any(), any(), any(), any(), any())).thenReturn(Page.empty());
        var service = new WeddingTemplateService(repository, new WeddingTemplateMapper());
        for (String source : List.of("LOVEA", "CINELOVE", "CHUNGDOI", " cinelove ")) {
            service.getTemplates(source, null, null, null, null, null, 0, 10);
        }
        verify(repository, times(4)).searchTemplates(eq("LOVEA"), isNull(), isNull(), isNull(), isNull(), isNull(), any());
        for (String source : Arrays.asList(null, "", "ALL")) {
            service.getTemplates(source, null, null, null, null, null, 0, 10);
        }
        verify(repository, times(3)).searchTemplates(isNull(), isNull(), isNull(), isNull(), isNull(), isNull(), any());
        service.getTemplates("CUSTOM", null, null, null, null, null, 0, 10);
        verify(repository).searchTemplates(eq("CUSTOM"), isNull(), isNull(), isNull(), isNull(), isNull(), any());
    }
}
