package vn.thiepcuoi.order;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.MapPropertySource;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import vn.thiepcuoi.common.config.SecurityConfig;
import vn.thiepcuoi.common.exception.GlobalExceptionHandler;
import vn.thiepcuoi.common.security.JwtAuthenticationFilter;
import vn.thiepcuoi.common.security.JwtService;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.order.controller.OrderController;
import vn.thiepcuoi.order.entity.PricingOrderEntity;
import vn.thiepcuoi.order.repository.PricingOrderRepository;
import vn.thiepcuoi.order.service.OrderService;
import vn.thiepcuoi.admin.commerce.AdminCommerceService;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

/** Real security filters/controller/service with repositories mocked; no production DB involved. */
class OrderControllerSecurityTest {
    private final UUID userId = UUID.randomUUID();
    private final UUID orderId = UUID.randomUUID();
    private AnnotationConfigWebApplicationContext context;
    private MockMvc mvc;
    private PricingOrderRepository orders;
    private WeddingInvitationRepository invitations;

    @Configuration @EnableWebMvc @Import({SecurityConfig.class, OrderController.class, GlobalExceptionHandler.class})
    static class TestConfig {
        @Bean JwtService jwt() { return mock(JwtService.class); }
        @Bean UserRepository users() { return mock(UserRepository.class); }
        @Bean JwtAuthenticationFilter jwtFilter(JwtService jwt, UserRepository users) { return new JwtAuthenticationFilter(jwt, users, org.mockito.Mockito.mock(vn.thiepcuoi.common.security.RevokedCustomerTokens.class)); }
        @Bean PricingOrderRepository orders() { return mock(PricingOrderRepository.class); }
        @Bean WeddingInvitationRepository invitations() { return mock(WeddingInvitationRepository.class); }
        @Bean AdminCommerceService commerce() {return mock(AdminCommerceService.class);}
        @Bean OrderService orderService(PricingOrderRepository orders, WeddingInvitationRepository invitations,AdminCommerceService commerce) {
            return new OrderService(orders, invitations,commerce);
        }
    }

    @BeforeEach void setup() {
        context = new AnnotationConfigWebApplicationContext(); context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("order-security-test",
                Map.of("app.cors.allowed-origins", "http://localhost:5183")));
        context.register(TestConfig.class); context.refresh();
        mvc = MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
        orders = context.getBean(PricingOrderRepository.class); invitations = context.getBean(WeddingInvitationRepository.class);
        var commerce=context.getBean(AdminCommerceService.class);
        when(commerce.customerOrder(any(PricingOrderEntity.class))).thenAnswer(call->OrderResponse.fromEntity(call.getArgument(0)));
        var user = new UserEntity(); user.setId(userId); user.setRole("USER");
        when(context.getBean(UserRepository.class).findById(userId)).thenReturn(Optional.of(user));
        var jwt = context.getBean(JwtService.class);
        when(jwt.validateToken("user-token")).thenReturn(true); when(jwt.extractUserId("user-token")).thenReturn(userId);
    }

    @AfterEach void close() { if (context != null) context.close(); }

    @Test void anonymousOrdersAndCheckoutAreDeniedBeforeBusinessAccess() throws Exception {
        assertEquals(401, mvc.perform(get("/api/v1/orders/" + orderId)).andReturn().getResponse().getStatus());
        assertEquals(401, mvc.perform(get("/api/v1/orders/my-orders")).andReturn().getResponse().getStatus());
        assertEquals(401, mvc.perform(post("/api/v1/orders/checkout").contentType(MediaType.APPLICATION_JSON)
                .content("{\"planCode\":\"BASIC\"}")).andReturn().getResponse().getStatus());
        verifyNoInteractions(orders, invitations);
    }

    @Test void ownOrderReadPreservesSnapshotAndNeverAdvertisesSampleReceiver() throws Exception {
        var order = new PricingOrderEntity(); order.setId(orderId); order.setUserId(userId);
        order.setPlanCode("PREMIUM"); order.setAmountVnd(new BigDecimal("399000")); order.setPaymentStatus("PAID");
        when(orders.findByIdAndUserId(orderId, userId)).thenReturn(Optional.of(order));
        var response = mvc.perform(get("/api/v1/orders/" + orderId).header("Authorization", "Bearer user-token")).andReturn().getResponse();
        assertEquals(200, response.getStatus(), response.getContentAsString());
        assertTrue(response.getContentAsString().contains("399000"));
        assertFalse(response.getContentAsString().contains("0988888888"));
        assertFalse(response.getContentAsString().contains("img.vietqr.io"));
        verify(orders).findByIdAndUserId(orderId, userId); verify(orders, never()).findById(any());
    }

    @Test void foreignAndMissingOrdersReturnIdenticalNotFound() throws Exception {
        UUID missing = UUID.randomUUID();
        when(orders.findByIdAndUserId(any(), eq(userId))).thenReturn(Optional.empty());
        var foreignResponse = mvc.perform(get("/api/v1/orders/" + orderId).header("Authorization", "Bearer user-token")).andReturn().getResponse();
        var missingResponse = mvc.perform(get("/api/v1/orders/" + missing).header("Authorization", "Bearer user-token")).andReturn().getResponse();
        assertEquals(404, foreignResponse.getStatus()); assertEquals(404, missingResponse.getStatus());
        var json = new tools.jackson.databind.ObjectMapper();
        var foreignBody = json.readTree(foreignResponse.getContentAsByteArray());
        var missingBody = json.readTree(missingResponse.getContentAsByteArray());
        assertEquals(foreignBody.path("message"), missingBody.path("message"));
        assertFalse(foreignBody.path("success").asBoolean()); assertTrue(foreignBody.path("data").isNull());
        assertFalse(missingBody.path("success").asBoolean()); assertTrue(missingBody.path("data").isNull());
        verify(orders, never()).save(any());
    }

    @Test void checkoutForAnotherCustomersInvitationIsNotFoundAndCreatesNothing() throws Exception {
        UUID invitation = UUID.randomUUID();
        var response = mvc.perform(post("/api/v1/orders/checkout").header("Authorization", "Bearer user-token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"planCode\":\"PREMIUM\",\"invitationId\":\"" + invitation + "\"}"))
                .andReturn().getResponse();
        assertEquals(404, response.getStatus(), response.getContentAsString());
        verify(invitations).findByIdAndUserId(invitation, userId); verifyNoInteractions(orders);
    }

    @Test void paidCheckoutRemainsPendingAndUsesOnlyBackendApprovedPrice() throws Exception {
        var order=new PricingOrderEntity();order.setId(orderId);order.setUserId(userId);order.setPlanCode("VIP");order.setAmountVnd(new BigDecimal("259000"));order.setPaymentStatus("PENDING");
        when(context.getBean(AdminCommerceService.class).createCustomerOrder(eq(userId),any())).thenReturn(OrderResponse.fromEntity(order));
        var response = mvc.perform(post("/api/v1/orders/checkout").header("Authorization", "Bearer user-token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"planCode\":\"VIP\"}"))
                .andReturn().getResponse();
        assertEquals(201, response.getStatus(), response.getContentAsString());
        String body = response.getContentAsString(); assertTrue(body.contains("259000")); assertTrue(body.contains("PENDING"));
        assertFalse(body.contains("img.vietqr.io")); verify(invitations, never()).save(any());
    }

    @Test void mockConfirmationIsDeniedForCustomersAndDoesNotWritePayment() throws Exception {
        assertEquals(403, mvc.perform(post("/api/v1/orders/" + orderId + "/confirm-mock")
                .header("Authorization", "Bearer user-token")).andReturn().getResponse().getStatus());
        verifyNoInteractions(orders, invitations);
    }

    @Test void mockConfirmationIsDeniedEvenForOwner() throws Exception {
        var owner = new UserEntity(); owner.setId(userId); owner.setRole("OWNER");
        when(context.getBean(UserRepository.class).findById(userId)).thenReturn(Optional.of(owner));
        assertEquals(403, mvc.perform(post("/api/v1/orders/" + orderId + "/confirm-mock")
                .header("Authorization", "Bearer user-token")).andReturn().getResponse().getStatus());
        verifyNoInteractions(orders, invitations);
    }

    @Test void myOrdersUsesCallerAndCannotSupplyAUserOverride() throws Exception {
        when(orders.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(List.of());
        assertEquals(200, mvc.perform(get("/api/v1/orders/my-orders").param("userId", UUID.randomUUID().toString())
                .header("Authorization", "Bearer user-token")).andReturn().getResponse().getStatus());
        verify(orders).findByUserIdOrderByCreatedAtDesc(userId); verify(orders, never()).findAll();
    }
}
