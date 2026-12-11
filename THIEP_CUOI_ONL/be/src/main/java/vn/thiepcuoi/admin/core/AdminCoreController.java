package vn.thiepcuoi.admin.core;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import vn.thiepcuoi.common.response.ApiResponse;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminCoreController {
    private final AdminCoreService core;
    public AdminCoreController(AdminCoreService core){this.core=core;}
    private <T> ResponseEntity<ApiResponse<T>> ok(T data){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(data,"Đã cập nhật dữ liệu quản trị"));}
    @GetMapping("/templates") public Object templates(@RequestParam(defaultValue="")String query,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int size){return ok(core.list("templates",query,page,size));}
    @GetMapping("/templates/{id}") public Object template(@PathVariable UUID id){return ok(core.template(id));}
    @PostMapping("/templates") public Object create(@RequestBody JsonNode body){return ok(core.saveTemplate(null,body));}
    @PutMapping("/templates/{id}") public Object update(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.saveTemplate(id,body));}
    @PostMapping("/templates/{id}/duplicate") public Object duplicate(@PathVariable UUID id,@RequestBody(required=false)JsonNode body){return ok(core.duplicateTemplate(id,body));}
    @PatchMapping("/templates/{id}/status") public Object status(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.templateStatus(id,body));}
    @PostMapping(value="/templates/media",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public Object upload(@RequestParam("file")MultipartFile file){return ok(core.upload(file));}
    @GetMapping("/customers") public Object customers(@RequestParam(defaultValue="")String query,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int size){return ok(core.list("customers",query,page,size));}
    @GetMapping("/customers/{id}") public Object customer(@PathVariable UUID id){return ok(core.customer(id));}
    @PatchMapping("/customers/{id}/notes") public Object notes(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.customerNotes(id,body));}
    @PatchMapping("/customers/{id}/status") public Object customerStatus(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.customerStatus(id,body));}
    @PatchMapping("/customers/{id}/plan") public Object customerPlan(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.customerPlan(id,body));}
    @GetMapping("/invitations") public Object invitations(@RequestParam(defaultValue="")String query,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int size){return ok(core.list("invitations",query,page,size));}
    @GetMapping("/invitations/{id}") public Object invitation(@PathVariable UUID id){return ok(core.invitation(id));}
    @PatchMapping("/invitations/{id}") public Object editInvitation(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.changeInvitation(id,body,false));}
    @PostMapping("/invitations/{id}/republish") public Object republish(@PathVariable UUID id,@RequestBody JsonNode body){return ok(core.changeInvitation(id,body,true));}
}
