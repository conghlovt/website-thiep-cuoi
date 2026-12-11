package vn.thiepcuoi.admin.commerce;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

/** Separate provider-authenticated endpoint: never accepts a customer or Owner session as proof. */
@RestController
public class SepayWebhookController {
    private final AdminCommerceService service;
    public SepayWebhookController(AdminCommerceService service) {this.service=service;}
    @PostMapping(value="/api/v1/webhooks/sepay",consumes="application/json")
    public Map<String,Boolean> receive(@RequestHeader(value="Authorization",required=false) String authorization,@RequestBody Map<String,Object> body) {
        service.webhook(authorization,body);return Map.of("success",true);
    }
}
