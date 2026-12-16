package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.invitation.controller.InvitationShareController;
import vn.thiepcuoi.invitation.dto.InvitationResponse;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class InvitationShareMetadataTest {
    @Test void usesThePublishedSharedInvitationMessage() {
        var service=mock(WeddingInvitationService.class);var response=mock(InvitationResponse.class);
        when(service.getPublicInvitationForShare("couple")).thenReturn(response);when(response.slug()).thenReturn("couple");
        when(response.editorData()).thenReturn("{\"settings\":{\"sharedData\":{\"invitationText\":\"Lời mời đã xuất bản\"}}}");
        var result=new InvitationShareController(service,new ObjectMapper(),mock(WeddingTemplateRepository.class)).metadata("couple").getBody().data();
        assertEquals("Lời mời đã xuất bản",result.get("description"));
    }
    @Test void usesPublishedNamesAndWeddingPhotoRatherThanGiftQrOrArbitraryRemoteUrl() {
        var service=mock(WeddingInvitationService.class);var response=mock(InvitationResponse.class);
        when(service.getPublicInvitationForShare("couple")).thenReturn(response);
        when(response.groomName()).thenReturn("Chí Thức");when(response.brideName()).thenReturn("Thu Giang");when(response.slug()).thenReturn("couple");
        String qr="/api/v1/media/00000000-0000-4000-8000-000000000001/content",photo="/api/v1/media/00000000-0000-4000-8000-000000000002/content";
        when(response.editorData()).thenReturn("{\"settings\":{\"qrBankAccounts\":[{\"qrImageUrl\":\""+qr+"\"}]},\"designState\":{\"qr\":{\"type\":\"photo\",\"imageUrl\":\""+qr+"\"},\"remote\":{\"type\":\"photo\",\"imageUrl\":\"https://untrusted.invalid/image.jpg\"},\"photo\":{\"type\":\"photo\",\"imageUrl\":\""+photo+"\"}}}");
        var result=new InvitationShareController(service,new ObjectMapper(),mock(WeddingTemplateRepository.class)).metadata("couple").getBody().data();
        assertEquals("Chí Thức - Thu Giang",result.get("title"));assertEquals(photo,result.get("image"));assertEquals("/thiep/couple",result.get("path"));
        assertFalse(result.get("description").isBlank());
    }
    @Test void publishedInvitationWordingTakesPriorityOverLegacyPageName() {
        var service=mock(WeddingInvitationService.class);var response=mock(InvitationResponse.class);
        when(service.getPublicInvitationForShare("couple")).thenReturn(response);when(response.slug()).thenReturn("couple");
        when(response.invitationMessage()).thenReturn("Tên trang thiệp");
        when(response.editorData()).thenReturn("{\"settings\":{\"pageName\":\"Tên trang thiệp\",\"sharedData\":{\"invitationText\":\"Trân trọng kính mời gia đình bạn\"}}}");
        var result=new InvitationShareController(service,new ObjectMapper(),mock(WeddingTemplateRepository.class)).metadata("couple").getBody().data();
        assertEquals("Trân trọng kính mời gia đình bạn",result.get("description"));
    }
    @Test void legacyPageNameIsNotUsedAsTheShareDescription() {
        var service=mock(WeddingInvitationService.class);var response=mock(InvitationResponse.class);
        when(service.getPublicInvitationForShare("couple")).thenReturn(response);when(response.slug()).thenReturn("couple");
        when(response.invitationMessage()).thenReturn("Tên trang thiệp");
        when(response.editorData()).thenReturn("{\"settings\":{\"pageName\":\"Tên trang thiệp\"}}");
        var result=new InvitationShareController(service,new ObjectMapper(),mock(WeddingTemplateRepository.class)).metadata("couple").getBody().data();
        assertTrue(result.get("description").startsWith("Sự hiện diện"));
    }
}
