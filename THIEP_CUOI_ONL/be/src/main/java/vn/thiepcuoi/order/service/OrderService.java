package vn.thiepcuoi.order.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.common.exception.BusinessException;
import vn.thiepcuoi.common.exception.ResourceNotFoundException;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.order.dto.PricingPlanResponse;
import vn.thiepcuoi.order.entity.PricingOrderEntity;
import vn.thiepcuoi.order.repository.PricingOrderRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final PricingOrderRepository orderRepository;
    private final WeddingInvitationRepository invitationRepository;

    public OrderService(PricingOrderRepository orderRepository,
                        WeddingInvitationRepository invitationRepository) {
        this.orderRepository = orderRepository;
        this.invitationRepository = invitationRepository;
    }

    public List<PricingPlanResponse> getPricingPlans() {
        return List.of(
                new PricingPlanResponse(
                        "FREE",
                        "Gói Trải Nghiệm",
                        BigDecimal.ZERO,
                        "0đ",
                        "3 ngày",
                        false,
                        "Dành cho cặp đôi muốn tự tay thiết kế và xem thử thiệp cưới online trước khi chính thức gửi.",
                        List.of(
                                "Toàn quyền sử dụng tất cả 277 mẫu thiệp",
                                "Đầy đủ hiệu ứng nhạc, phong bì mở thiệp",
                                "Chỉnh sửa nội dung & ảnh không giới hạn",
                                "Xác nhận tham dự RSVP & Hộp mừng cưới",
                                "Thời hạn lưu trữ 3 ngày kể từ khi tạo"
                        )
                ),
                new PricingPlanResponse(
                        "BASIC",
                        "Gói Hạnh Phúc",
                        new BigDecimal("199000"),
                        "299.000đ",
                        "6 tháng",
                        true,
                        "Gói được 85% cặp đôi lựa chọn nhiều nhất để gửi thiệp cưới trang trọng đến bạn bè & quan khách.",
                        List.of(
                                "Mở khóa toàn bộ 277 mẫu thiệp cao cấp",
                                "Không giới hạn số lượng khách mời nhận thiệp",
                                "Thời hạn lưu trữ trọn vẹn 6 tháng",
                                "Tải mã QR thiệp chất lượng cao",
                                "Quản lý danh sách RSVP & lời chúc xuất file Excel",
                                "Hỗ trợ kỹ thuật 24/7 trong suốt mùa cưới"
                        )
                ),
                new PricingPlanResponse(
                        "PREMIUM",
                        "Gói Vĩnh Cửu",
                        new BigDecimal("399000"),
                        "599.000đ",
                        "Trọn đời (Vĩnh viễn)",
                        false,
                        "Lưu giữ kỷ niệm đám cưới mãi mãi như một trang web nhật ký tình yêu đẹp đẽ cho tương lai.",
                        List.of(
                                "Tất cả quyền lợi của Gói Hạnh Phúc",
                                "Lưu trữ thiệp và album ảnh cưới vĩnh viễn",
                                "Hỗ trợ gắn tên miền riêng (domain riêng của cặp đôi)",
                                "Tùy biến hiệu ứng nền & cánh hoa độc quyền",
                                "Gửi lời cảm ơn tự động qua SMS/Zalo tới khách mời"
                        )
                )
        );
    }

    @Transactional
    public OrderResponse createOrder(UUID userId, CreateOrderRequest req) {
        BigDecimal amount;
        String planCode = req.planCode().toUpperCase();
        switch (planCode) {
            case "FREE" -> amount = BigDecimal.ZERO;
            case "BASIC" -> amount = new BigDecimal("199000");
            case "PREMIUM" -> amount = new BigDecimal("399000");
            default -> throw new BusinessException("Gói dịch vụ không hợp lệ: " + req.planCode());
        }

        PricingOrderEntity order = new PricingOrderEntity();
        order.setUserId(userId);
        order.setInvitationId(req.invitationId());
        order.setPlanCode(planCode);
        order.setAmountVnd(amount);
        order.setPaymentStatus(amount.compareTo(BigDecimal.ZERO) == 0 ? "PAID" : "PENDING");

        PricingOrderEntity saved = orderRepository.save(order);
        return OrderResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(UUID orderId) {
        PricingOrderEntity order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderId));
        return OrderResponse.fromEntity(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(UUID userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    @Transactional
    public OrderResponse confirmOrderMock(UUID orderId) {
        PricingOrderEntity order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderId));

        order.setPaymentStatus("PAID");
        PricingOrderEntity updated = orderRepository.save(order);
        return OrderResponse.fromEntity(updated);
    }
}
