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
import org.springframework.web.bind.annotation.RequestParam;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.order.service.OrderService;

import java.util.List;
import java.util.UUID;
import java.util.Map;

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
        OrderResponse order = orderService.createOrder(userId, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(order, "Tạo đơn hàng thanh toán thành công"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(
            @AuthenticationPrincipal UUID userId, @PathVariable UUID id) {
        OrderResponse order = orderService.getOrderById(userId, id);
        return ResponseEntity.ok(ApiResponse.ok(order, "Lấy thông tin đơn hàng thành công"));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(@AuthenticationPrincipal UUID userId) {
        List<OrderResponse> orders = orderService.getMyOrders(userId);
        return ResponseEntity.ok(ApiResponse.ok(orders, "Lấy danh sách đơn hàng thành công"));
    }

    @GetMapping("/quote")
    public ResponseEntity<ApiResponse<Map<String,Object>>> quote(@AuthenticationPrincipal UUID userId,@RequestParam String planCode) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.quote(userId,planCode), "Đã tính giá thanh toán."));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancel(@AuthenticationPrincipal UUID userId,@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.cancel(userId,id), "Đã cập nhật đơn hàng."));
    }

}

