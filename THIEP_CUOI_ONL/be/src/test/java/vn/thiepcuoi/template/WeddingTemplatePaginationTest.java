package vn.thiepcuoi.template;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import vn.thiepcuoi.template.mapper.WeddingTemplateMapper;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.template.service.WeddingTemplateService;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class WeddingTemplatePaginationTest {
    @Test void equallyPopularTemplatesHaveStableUniqueOrderAndBoundedPages() {
        var repository = mock(WeddingTemplateRepository.class);
        when(repository.searchTemplates(any(),any(),any(),any(),any(),any(),any())).thenReturn(Page.empty());
        var service = new WeddingTemplateService(repository, mock(WeddingTemplateMapper.class));
        service.getTemplates(null,"WEDDING",null,null,null,null,2,500);
        var captured = ArgumentCaptor.forClass(Pageable.class);
        verify(repository).searchTemplates(isNull(),eq("WEDDING"),isNull(),isNull(),isNull(),isNull(),captured.capture());
        var page = captured.getValue();
        assertEquals(2,page.getPageNumber()); assertEquals(50,page.getPageSize());
        assertEquals(Sort.Direction.DESC,page.getSort().getOrderFor("usageCount").getDirection());
        assertEquals(Sort.Direction.ASC,page.getSort().getOrderFor("id").getDirection());
    }
}
