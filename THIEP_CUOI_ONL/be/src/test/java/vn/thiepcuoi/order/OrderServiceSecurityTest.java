package vn.thiepcuoi.order;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import vn.thiepcuoi.admin.commerce.AdminCommerceService;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.order.entity.PricingOrderEntity;
import vn.thiepcuoi.order.repository.PricingOrderRepository;
import vn.thiepcuoi.order.service.OrderService;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceSecurityTest {
    private final UUID owner=UUID.randomUUID(),orderId=UUID.randomUUID();
    private PricingOrderRepository orders;private WeddingInvitationRepository invitations;private AdminCommerceService commerce;private OrderService service;
    @BeforeEach void setup() {
        orders=mock(PricingOrderRepository.class);invitations=mock(WeddingInvitationRepository.class);commerce=mock(AdminCommerceService.class);
        service=new OrderService(orders,invitations,commerce);
        when(commerce.customerOrder(any(PricingOrderEntity.class))).thenAnswer(call->OrderResponse.fromEntity(call.getArgument(0)));
    }
    @Test void anonymousCallsNeverReachRepositoriesOrCommerce() {
        assertThrows(InsufficientAuthenticationException.class,()->service.createOrder(null,new CreateOrderRequest("BASIC",null)));
        assertThrows(InsufficientAuthenticationException.class,()->service.getOrderById(null,orderId));
        assertThrows(InsufficientAuthenticationException.class,()->service.getMyOrders(null));
        assertThrows(InsufficientAuthenticationException.class,()->service.quote(null,"VIP"));
        assertThrows(InsufficientAuthenticationException.class,()->service.cancel(null,orderId));
        verifyNoInteractions(orders,invitations,commerce);
    }
    @Test void foreignAndMissingOrdersAreScopedNotFound() {
        when(orders.findByIdAndUserId(orderId,owner)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,()->service.getOrderById(owner,orderId));
        verify(orders).findByIdAndUserId(orderId,owner);verify(orders,never()).findById(any());verifyNoInteractions(commerce);
    }
    @Test void foreignInvitationCannotCreateCheckout() {
        UUID invitation=UUID.randomUUID();when(invitations.findByIdAndUserId(invitation,owner)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,()->service.createOrder(owner,new CreateOrderRequest("VIP",invitation)));
        verifyNoInteractions(orders,commerce);
    }
    @Test void ownInvitationAssociationDoesNotPublishOrOverrideCommercialQuote() {
        UUID invitationId=UUID.randomUUID();var invitation=new WeddingInvitationEntity();invitation.setId(invitationId);invitation.setUserId(owner);
        when(invitations.findByIdAndUserId(invitationId,owner)).thenReturn(Optional.of(invitation));
        var request=new CreateOrderRequest("VIP",invitationId);var snapshot=order("VIP",259000);
        when(commerce.createCustomerOrder(owner,request)).thenReturn(OrderResponse.fromEntity(snapshot));
        assertEquals(new BigDecimal("259000"),service.createOrder(owner,request).amountVnd());
        verify(commerce).createCustomerOrder(owner,request);verifyNoInteractions(orders);verify(invitations,never()).save(any());assertFalse(invitation.isPublished());
    }
    @Test void optionalInvitationDoesNotManufactureOwnership() {
        var request=new CreateOrderRequest("BASIC",null);when(commerce.createCustomerOrder(owner,request)).thenReturn(OrderResponse.fromEntity(order("BASIC",149000)));
        assertEquals(new BigDecimal("149000"),service.createOrder(owner,request).amountVnd());verifyNoInteractions(invitations,orders);
    }
    @Test void quoteAndCancellationAreBoundToAuthenticatedPrincipal() {
        var quote=Map.<String,Object>of("planCode","VIP","amountVnd",110000);
        when(commerce.quoteCustomerOrder(owner,"VIP")).thenReturn(quote);assertSame(quote,service.quote(owner,"VIP"));
        service.cancel(owner,orderId);verify(commerce).cancelCustomerOrder(owner,orderId);
    }
    @Test void historicalPremiumPriceIsNeverRepricedOrRenamed() {
        var historical=order("PREMIUM",399000);historical.setPaymentStatus("PAID");when(orders.findByIdAndUserId(orderId,owner)).thenReturn(Optional.of(historical));
        var response=service.getOrderById(owner,orderId);assertEquals(new BigDecimal("399000"),response.amountVnd());assertEquals("PREMIUM",response.planCode());assertNull(response.vietQrUrl());verify(orders,never()).save(any());
    }
    @Test void myOrdersNeverReadsAnotherUsersHistory() {
        when(orders.findByUserIdOrderByCreatedAtDesc(owner)).thenReturn(List.of());assertTrue(service.getMyOrders(owner).isEmpty());verify(orders).findByUserIdOrderByCreatedAtDesc(owner);verify(orders,never()).findAll();
    }
    @Test void commerceValidationIsNotBypassedByASecondPricingImplementation() {
        var request=new CreateOrderRequest("PREMIUM",null);when(commerce.createCustomerOrder(owner,request)).thenThrow(new AdminAuthFailure(409,"INVALID_UPGRADE"));
        assertThrows(AdminAuthFailure.class,()->service.createOrder(owner,request));verifyNoInteractions(orders,invitations);
    }
    private PricingOrderEntity order(String code,int amount) {var item=new PricingOrderEntity();item.setId(orderId);item.setUserId(owner);item.setPlanCode(code);item.setAmountVnd(new BigDecimal(amount));item.setPaymentStatus("PENDING");return item;}
}
