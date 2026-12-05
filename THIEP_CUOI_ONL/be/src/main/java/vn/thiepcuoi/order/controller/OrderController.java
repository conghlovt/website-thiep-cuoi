package vn.thiepcuoi.order.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.order.service.OrderService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<OrderResponse>> checkout(
            @AuthenticationPrincipal UUID userId,
            @Valid @RequestBody CreateOrderRequest req
    ) {
        // Nếu chưa đăng nhập, dùng UUID mặc định của khách vãng lai
        UUID effectiveUserId = userId != null ? userId : UUID.fromString("00000000-0000-0000-0000-000000000001");
        OrderResponse order = orderService.createOrder(effectiveUserId, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(order, "Tạo đơn hàng thanh toán thành công"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(@PathVariable UUID id) {
        OrderResponse order = orderService.getOrderById(id);
        return ResponseEntity.ok(ApiResponse.ok(order, "Lấy thông tin đơn hàng thành công"));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(@AuthenticationPrincipal UUID userId) {
        UUID effectiveUserId = userId != null ? userId : UUID.fromString("00000000-0000-0000-0000-000000000001");
        List<OrderResponse> orders = orderService.getMyOrders(effectiveUserId);
        return ResponseEntity.ok(ApiResponse.ok(orders, "Lấy danh sách đơn hàng thành công"));
    }

    @PostMapping("/{id}/confirm-mock")
    public ResponseEntity<ApiResponse<OrderResponse>> confirmOrderMock(@PathVariable UUID id) {
        OrderResponse order = orderService.confirmOrderMock(id);
        return ResponseEntity.ok(ApiResponse.ok(order, "Xác nhận thanh toán đơn hàng thành công"));
    }
}

