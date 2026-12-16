package vn.thiepcuoi.guest.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.guest.entity.GuestEntity;
import vn.thiepcuoi.guest.repository.GuestRepository;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.plan.PlanEntitlementService;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GuestPaginationTest {
    final UUID owner=UUID.randomUUID(),id=UUID.randomUUID();
    final GuestRepository guests=mock(GuestRepository.class);
    final WeddingInvitationRepository invitations=mock(WeddingInvitationRepository.class);
    final PlanEntitlementService plans=mock(PlanEntitlementService.class);
    final GuestService service=new GuestService(guests,invitations,plans);
    @BeforeEach void setup() {
        var invitation=new WeddingInvitationEntity();invitation.setId(id);invitation.setUserId(owner);
        when(invitations.findByIdAndUserId(id,owner)).thenReturn(Optional.of(invitation));
    }
    @Test void pageRetainsTotalAndStableOrderingWithoutExposingPrivateLinks() {
        var guest=new GuestEntity();guest.setId(UUID.randomUUID());guest.setGuestName("Guest");guest.setInviteToken("secret");guest.setOpenCount(4);
        when(guests.findByInvitationId(eq(id),any())).thenReturn(new PageImpl<>(List.of(guest),PageRequest.of(1,10),1001));
        when(plans.current(owner)).thenReturn(Map.of("features",Map.of("guest.link.personal",false)));
        var page=service.page(owner,id,1,10,false);
        assertEquals(1001,page.total());assertEquals(1,page.page());assertEquals(10,page.size());
        assertNull(page.items().getFirst().inviteToken());assertNull(page.items().getFirst().openCount());
        verify(guests).findByInvitationId(eq(id),argThat(p->p.getOffset()==10 && p.getPageSize()==10 && p.getSort().getOrderFor("createdAt").isAscending() && p.getSort().getOrderFor("id").isAscending()));
    }
    @Test void foreignOwnerCannotQueryGuestPages() {
        assertThrows(ResourceNotFoundException.class,()->service.page(UUID.randomUUID(),id,0,100,false));
        verifyNoInteractions(guests,plans);
    }
    @Test void technicalPageBoundsRejectWithoutTruncatingCommercialTotals() {
        for(int[] values:List.of(new int[]{-1,10},new int[]{0,0},new int[]{0,501},new int[]{1_000_001,10}))
            assertThrows(BusinessValidationException.class,()->service.page(owner,id,values[0],values[1],false));
        verifyNoInteractions(guests,plans);
    }
    @Test void exportPagesRequireExcelPermissionAndNeverExposePersonalTokens() {
        doThrow(new AccessDeniedException("paid")).when(plans).requireFeature(owner,"guest.export.excel");
        assertThrows(AccessDeniedException.class,()->service.page(owner,id,0,500,true));
        verifyNoInteractions(guests);
        doNothing().when(plans).requireFeature(owner,"guest.export.excel");
        var guest=new GuestEntity();guest.setInviteToken("secret");
        when(guests.findByInvitationId(eq(id),any())).thenReturn(new PageImpl<>(List.of(guest),PageRequest.of(0,500),1500));
        var result=service.page(owner,id,0,500,true);
        assertEquals(1500,result.total());assertNull(result.items().getFirst().inviteToken());
        verify(plans,never()).current(any());
    }
}
