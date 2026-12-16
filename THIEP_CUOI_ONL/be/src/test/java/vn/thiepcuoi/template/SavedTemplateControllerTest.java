package vn.thiepcuoi.template;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import vn.thiepcuoi.template.controller.SavedTemplateController;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.plan.PlanFeatureException;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class SavedTemplateControllerTest {
    final JdbcTemplate jdbc=mock(JdbcTemplate.class);
    final WeddingTemplateRepository repository=mock(WeddingTemplateRepository.class);
    final SavedTemplateController controller=new SavedTemplateController(jdbc,repository);
    @Test void guestsCannotReadOrWriteBookmarks() {
        assertThrows(PlanFeatureException.class,()->controller.list(null));
        assertThrows(PlanFeatureException.class,()->controller.save(null,"a"));
        assertThrows(PlanFeatureException.class,()->controller.remove(null,"a"));
        verifyNoInteractions(jdbc,repository);
    }
    @Test void everyPlanCanSavePublishedTemplateIdempotentlyAndRemoveOnlyItsOwnBookmark() {
        UUID owner=UUID.randomUUID(),id=UUID.randomUUID();var template=new WeddingTemplateEntity();template.setId(id);template.setAdminStatus("PUBLISHED");
        when(repository.findBySlug("a")).thenReturn(Optional.of(template));
        controller.save(owner,"a");controller.save(owner,"a");controller.remove(owner,"a");
        verify(jdbc,times(2)).update("INSERT INTO saved_template_bookmarks(user_id,template_id) VALUES (?,?) ON CONFLICT DO NOTHING",owner,id);
        verify(jdbc).update("DELETE FROM saved_template_bookmarks WHERE user_id=? AND template_id=?",owner,id);
    }
    @Test void hiddenTemplatesCannotBeAddedToBookmarks() {
        var template=new WeddingTemplateEntity();template.setAdminStatus("HIDDEN");when(repository.findBySlug("a")).thenReturn(Optional.of(template));
        assertThrows(PlanFeatureException.class,()->controller.save(UUID.randomUUID(),"a"));verifyNoInteractions(jdbc);
    }
}
