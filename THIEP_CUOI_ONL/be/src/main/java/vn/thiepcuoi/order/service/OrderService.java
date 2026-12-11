package vn.thiepcuoi.order.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.order.dto.PricingPlanResponse;
import vn.thiepcuoi.order.repository.PricingOrderRepository;
import vn.thiepcuoi.admin.commerce.AdminCommerceService;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

@Service
public class OrderService {
    private final PricingOrderRepository orders;
    private final WeddingInvitationRepository invitations;
    private final AdminCommerceService commerce;
    public OrderService(PricingOrderRepository orders, WeddingInvitationRepository invitations, AdminCommerceService commerce) {
        this.orders=orders;this.invitations=invitations;this.commerce=Objects.requireNonNull(commerce);
    }
    public List<PricingPlanResponse> getPricingPlans() { return commerce.publicPricingPlans(); }
    @Transactional
    public Map<String,Object> quote(UUID user,String target) { requireUser(user);return commerce.quoteCustomerOrder(user,target); }
    @Transactional
    public OrderResponse createOrder(UUID user,CreateOrderRequest request) {
        requireUser(user);
        if(request.invitationId()!=null)invitations.findByIdAndUserId(request.invitationId(),user).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thiệp cưới của bạn."));
        return commerce.createCustomerOrder(user,request);
    }
    @Transactional
    public OrderResponse getOrderById(UUID user,UUID id) {
        requireUser(user);
        return commerce.customerOrder(orders.findByIdAndUserId(id,user).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy đơn hàng của bạn.")));
    }
    @Transactional
    public List<OrderResponse> getMyOrders(UUID user) {
        requireUser(user);return orders.findByUserIdOrderByCreatedAtDesc(user).stream().map(commerce::customerOrder).toList();
    }
    @Transactional
    public OrderResponse cancel(UUID user,UUID id) {requireUser(user);return commerce.cancelCustomerOrder(user,id);}
    private static void requireUser(UUID user) {
        if(user==null)throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập.");
    }
}
