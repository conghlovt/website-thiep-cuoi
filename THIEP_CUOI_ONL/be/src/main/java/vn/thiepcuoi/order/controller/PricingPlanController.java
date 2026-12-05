package vn.thiepcuoi.order.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.order.dto.PricingPlanResponse;
import vn.thiepcuoi.order.service.OrderService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pricing-plans")
public class PricingPlanController {

    private final OrderService orderService;

    public PricingPlanController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PricingPlanResponse>>> getPricingPlans() {
        List<PricingPlanResponse> plans = orderService.getPricingPlans();
        return ResponseEntity.ok(ApiResponse.ok(plans, "Lấy danh sách bảng giá thành công"));
    }
}
