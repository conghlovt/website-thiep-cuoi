package vn.thiepcuoi.admin;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.common.response.ApiResponse;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(basePackages={"vn.thiepcuoi.admin","vn.thiepcuoi.order.controller"})
public class AdminOperationsAdvice {
    @ExceptionHandler(AdminAuthFailure.class)
    ResponseEntity<ApiResponse<Void>> failure(AdminAuthFailure error) {
        var response=ResponseEntity.status(error.status()).cacheControl(CacheControl.noStore());
        if(error.retryAfter()>0) response.header("Retry-After",String.valueOf(error.retryAfter()));
        return response.body(ApiResponse.error(error.getMessage()));
    }
    @ExceptionHandler({DataIntegrityViolationException.class,OptimisticLockingFailureException.class})
    ResponseEntity<ApiResponse<Void>> conflict(RuntimeException error) {
        return ResponseEntity.status(409).cacheControl(CacheControl.noStore()).body(ApiResponse.error("Dữ liệu đã tồn tại, đang được tham chiếu hoặc đã thay đổi. Vui lòng tải lại và kiểm tra."));
    }
}
