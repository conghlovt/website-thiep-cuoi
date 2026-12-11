package vn.thiepcuoi.auth.admin;

import org.springframework.core.annotation.Order;
import org.springframework.core.Ordered;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import vn.thiepcuoi.common.response.ApiResponse;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(assignableTypes=AdminAuthController.class)
public class AdminAuthAdvice {
    @ExceptionHandler(AdminAuthFailure.class)
    public ResponseEntity<ApiResponse<Void>> failure(AdminAuthFailure failure) {
        var response=ResponseEntity.status(failure.status()).cacheControl(CacheControl.noStore());
        if(failure.retryAfter()>0) response.header(HttpHeaders.RETRY_AFTER,String.valueOf(failure.retryAfter()));
        return response.body(ApiResponse.error(failure.getMessage()));
    }
}
