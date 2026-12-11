package vn.thiepcuoi.plan;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.time.Instant;
import java.util.LinkedHashMap;

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
public class PlanExceptionHandler {
    @ExceptionHandler(PlanFeatureException.class)
    public ResponseEntity<?> handle(PlanFeatureException error) {
        var body=new LinkedHashMap<String,Object>();body.put("success",false);body.put("data",null);
        body.put("message",error.getMessage());body.put("code",error.code());body.put("timestamp",Instant.now());
        return ResponseEntity.status(error.status()).body(body);
    }
}
