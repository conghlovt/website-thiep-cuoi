package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.media.repository.EditorMediaRepository;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InvitationEventValidationTest {
    final ObjectMapper json = new ObjectMapper();
    final WeddingTemplateRepository templates = mock(WeddingTemplateRepository.class);
    final UserRepository users = mock(UserRepository.class);
    final InvitationVersions versions = new InvitationVersions(json, users, templates, mock(EditorMediaRepository.class));
    WeddingInvitationEntity invitation;
    @BeforeEach void setup() {
        invitation = new WeddingInvitationEntity();
        invitation.setUserId(UUID.randomUUID()); invitation.setTemplateId(UUID.randomUUID());
        invitation.setGroomName("QA Groom"); invitation.setBrideName("QA Bride");
        invitation.setWeddingDate(Instant.parse("2030-06-08T03:00:00Z")); invitation.setDocumentSchemaVersion(2);
        var template = new WeddingTemplateEntity(); template.setTier("BASIC"); template.setEditorManifestVersion("qa-events-v1");
        template.setEditorManifest("{\"templateId\":\"qa-events\",\"nodes\":[]}");
        when(templates.findById(invitation.getTemplateId())).thenReturn(Optional.of(template));
        var user = new UserEntity(); user.setPlanTier("PREMIUM"); when(users.findById(invitation.getUserId())).thenReturn(Optional.of(user));
    }
    Map<String,Object> event(String date, String start, String end, String zone) {
        return new HashMap<>(Map.of("id","qa-event","title","QA Event","date",date,"time",start,"endTime",end,"timezone",zone));
    }
    void document(Map<String,Object> event) {
        var shared=Map.of("brideName","QA Bride","groomName","QA Groom","weddingDate","2030-06-08","events",List.of(event));
        invitation.setEditorData(json.writeValueAsString(Map.of("engine","CINELOVE_CANVAS_V1","schemaVersion",2,"sourceTemplateId","qa-events","manifestVersion","qa-events-v1","settings",Map.of("giftEnabled",false,"sharedData",shared),"designState",Map.of())));
    }
    @Test void explicitOvernightEndAndOptionalMetadataCanPublish() {
        var event=event("2028-12-31","23:30","01:30","Asia/Tokyo");
        event.put("description","Family dinner"); event.put("eventType","groom-reception"); event.put("displayOrder",0); event.put("isVisible",true);
        document(event); assertDoesNotThrow(()->versions.validatePublish(invitation,true));
    }
    @Test void endTimeCannotEqualStartOrUseAnInvalidFormat() {
        for(var end:List.of("23:30","25:00","invalid")) {
            document(event("2028-12-31","23:30",end,"Asia/Tokyo"));
            assertThrows(BusinessValidationException.class,()->versions.validatePublish(invitation,true));
        }
    }
    @Test void bothDstGapAndFoldAtTheEndAreRejected() {
        document(event("2028-03-11","23:30","02:30","America/New_York"));
        assertThrows(BusinessValidationException.class,()->versions.validatePublish(invitation,true));
        document(event("2028-11-04","23:30","01:30","America/New_York"));
        assertThrows(BusinessValidationException.class,()->versions.validatePublish(invitation,true));
        document(event("2028-03-11","23:30","03:30","America/New_York"));
        assertDoesNotThrow(()->versions.validatePublish(invitation,true));
    }
    @Test void hiddenIncompleteEventIsPreservedWhileVisibleIncompleteEventFails() {
        var event=event("","","","Asia/Tokyo");event.put("title","");event.put("isVisible",false);
        document(event); assertDoesNotThrow(()->versions.validatePublish(invitation,true));
        assertTrue(invitation.getEditorData().contains("qa-event"));
        event.put("isVisible",true); document(event); assertThrows(BusinessValidationException.class,()->versions.validatePublish(invitation,true));
    }
    @Test void invalidVisibilityOrderAndOversizeDescriptionCannotPublish() {
        for(var patch:List.of(Map.of("isVisible","false"),Map.of("displayOrder",-1),Map.of("displayOrder",0.5),Map.of("description","x".repeat(2001)))) {
            var event=event("2028-12-31","23:30","01:30","Asia/Tokyo");event.putAll(patch);document(event);
            assertThrows(BusinessValidationException.class,()->versions.validatePublish(invitation,true));
        }
    }
    @Test void hiddenEventBindingErrorIsDerivedAndReappearsWhenEventIsShown() {
        var template=templates.findById(invitation.getTemplateId()).orElseThrow();
        template.setEditorManifest("{\"templateId\":\"qa-events\",\"nodes\":[{\"id\":\"date\",\"type\":\"text\"}]}");
        for(boolean visible:List.of(false,true)) {
            var event=event("2028-12-31","23:30","01:30","Asia/Tokyo");event.put("isVisible",visible);document(event);
            var doc=(tools.jackson.databind.node.ObjectNode)json.readTree(invitation.getEditorData());
            doc.set("designState",json.valueToTree(Map.of("date",Map.of("nodeId","date","type","text","binding","weddingDate","eventId","qa-event","bindingError","invalid-date","hidden",false))));
            invitation.setEditorData(json.writeValueAsString(doc));
            if(visible)assertThrows(BusinessValidationException.class,()->versions.validatePublish(invitation,true));
            else assertDoesNotThrow(()->versions.validatePublish(invitation,true));
            assertFalse(doc.path("designState").path("date").path("hidden").asBoolean());
        }
    }
}
