package vn.thiepcuoi.invitation.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import vn.thiepcuoi.admin.PublicInvitationBrandingController;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.invitation.controller.InvitationFeaturesController;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InvitationFeatureEndpointsTest {
    final UUID owner=UUID.randomUUID(),id=UUID.randomUUID();
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final PlanEntitlementService plans=mock(PlanEntitlementService.class);
    final JdbcTemplate jdbc=mock(JdbcTemplate.class);
    final InvitationFeaturesController features=new InvitationFeaturesController(invitations,plans,jdbc);
    final PublicInvitationBrandingController branding=new PublicInvitationBrandingController(jdbc,plans);
    @BeforeEach void setup() {
        var invitation=new WeddingInvitationEntity();invitation.setId(id);invitation.setUserId(owner);
        when(invitations.findByIdAndUserId(id,owner)).thenReturn(Optional.of(invitation));
        when(jdbc.queryForList(anyString(),eq(UUID.class),eq("shared-link"))).thenReturn(List.of(owner));
    }
    @Test void exportAndAnalyticsDoNotRevealForeignResourcesOrBypassAuthentication() {
        assertThrows(org.springframework.security.core.AuthenticationException.class,()->features.authorizeImage(null,id));
        assertThrows(ResourceNotFoundException.class,()->features.authorizeImage(UUID.randomUUID(),id));
        assertThrows(ResourceNotFoundException.class,()->features.analytics(UUID.randomUUID(),id,true));
        verifyNoInteractions(plans,jdbc);
    }
    @Test void imageExportChecksFeatureAndReturnsAuthorizationNotAnInventedImage() {
        doThrow(new AccessDeniedException("paid")).when(plans).requireFeature(owner,"invitation.export.image");
        assertThrows(AccessDeniedException.class,()->features.authorizeImage(owner,id));
        doNothing().when(plans).requireFeature(owner,"invitation.export.image");
        var result=features.authorizeImage(owner,id);
        assertEquals("no-store",result.getHeaders().getCacheControl());
        var data=(Map<?,?>)((ApiResponse<?>)result.getBody()).data();
        assertEquals(true,data.get("authorized"));assertEquals(id,data.get("invitationId"));assertEquals(3,data.size());
    }
    @Test void advancedAnalyticsDeniedBeforeReadingGuestOrResponseRecords() {
        doThrow(new AccessDeniedException("vip")).when(plans).requireFeature(owner,"analytics.view.advanced");
        assertThrows(AccessDeniedException.class,()->features.analytics(owner,id,true));
        verifyNoInteractions(jdbc);
    }
    @Test void freeBrandingCannotBeDisabledWithAnEditableUserOrTemplateFlag() {
        when(plans.current(owner)).thenReturn(Map.of("removeWatermark",false));
        when(jdbc.queryForObject(contains("freeWatermarkText"),eq(String.class))).thenReturn("Configured Lovea footer");
        var response=branding.branding("shared-link");
        assertEquals("Configured Lovea footer",response.getBody().data().get("watermarkText"));
        verify(plans).requirePublic(owner);
        assertEquals(1,response.getBody().data().size());
    }
    @Test void paidBrandingUsesCurrentEffectiveEntitlementAndExpiryIsChecked() {
        when(plans.current(owner)).thenReturn(Map.of("removeWatermark",true));
        assertEquals("",branding.branding("shared-link").getBody().data().get("watermarkText"));
        doThrow(new AccessDeniedException("expired")).when(plans).requirePublic(owner);
        assertThrows(AccessDeniedException.class,()->branding.branding("shared-link"));
    }
}
