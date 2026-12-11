package vn.thiepcuoi.admin.commerce;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.common.response.ApiResponse;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasAuthority('OWNER_MFA')")
public class AdminCommerceController {
    private final AdminCommerceService service;
    public AdminCommerceController(AdminCommerceService service) { this.service=service; }
    @GetMapping("/orders") public ApiResponse<Map<String,Object>> orders(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="25") int size,@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="") String status) {return ApiResponse.ok(service.orders(page,size,q,status),"Đã tải đơn hàng.");}
    @GetMapping("/orders/{id}") public ApiResponse<Map<String,Object>> order(@PathVariable UUID id) {return ApiResponse.ok(service.getOrder(id),"Đã tải chi tiết đơn hàng.");}
    @PostMapping("/orders/{id}/confirm") public ApiResponse<Void> confirm(@PathVariable UUID id,@RequestBody Map<String,Object> body) {service.confirm(id,body);return ok("Đã ghi nhận bằng chứng thanh toán và cấp quyền lợi.");}
    @PostMapping("/orders/{id}/refund") public ApiResponse<Void> refund(@PathVariable UUID id,@RequestBody Map<String,Object> body) {service.refund(id,body);return ok("Đã ghi sổ khoản hoàn tiền có chứng từ. Ứng dụng không chuyển tiền.");}
    @PostMapping("/orders/{id}/cancel") public ApiResponse<Void> cancel(@PathVariable UUID id,@RequestBody Map<String,Object> body) {service.cancel(id,body);return ok("Đã hủy đơn chờ thanh toán.");}
    @PutMapping("/plans/{code}") public ApiResponse<Void> plan(@PathVariable String code,@RequestBody Map<String,Object> body) {service.updatePlan(code,body);return ok("Đã lưu phiên bản gói; đơn đã mua giữ nguyên điều khoản.");}
    @PostMapping("/expenses") public ApiResponse<Void> expense(@RequestBody Map<String,Object> body) {service.addExpense(body);return ok("Đã lưu khoản chi.");}
    @PatchMapping("/expenses/{id}") public ApiResponse<Void> expense(@PathVariable UUID id,@RequestBody Map<String,Object> body) {service.updateExpense(id,body);return ok("Đã xác nhận khoản chi có chứng từ.");}
    @DeleteMapping("/expenses/{id}") public ApiResponse<Void> voidExpense(@PathVariable UUID id,@RequestBody Map<String,Object> body) {service.voidExpense(id,body);return ok("Đã lưu điều chỉnh khoản chi; lịch sử được giữ lại.");}
    @PostMapping("/fundings") public ApiResponse<Void> funding(@RequestBody Map<String,Object> body) {service.addFunding(body);return ok("Đã ghi nhận nguồn vốn, tách riêng doanh thu.");}
    @DeleteMapping("/fundings/{id}") public ApiResponse<Void> voidFunding(@PathVariable UUID id,@RequestBody Map<String,Object> body) {service.voidFunding(id,body);return ok("Đã lưu điều chỉnh nguồn vốn; lịch sử được giữ lại.");}
    @PutMapping("/settings/general") public ApiResponse<Void> general(@RequestBody Map<String,Object> body) {service.updateGeneral(body);return ok("Đã lưu cấu hình chung.");}
    @PutMapping("/settings/payments") public ApiResponse<Void> payments(@RequestBody Map<String,Object> body) {service.updatePayments(body);return ok("Đã lưu cấu hình thanh toán.");}
    private static ApiResponse<Void> ok(String message){return ApiResponse.ok(null,message);}
}
