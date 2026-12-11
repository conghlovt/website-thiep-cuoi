package vn.thiepcuoi.admin;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.thiepcuoi.admin.core.AdminCoreService;
import vn.thiepcuoi.admin.commerce.AdminCommerceService;
import vn.thiepcuoi.common.response.ApiResponse;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@PreAuthorize("hasAuthority('OWNER_MFA')")
public class AdminWorkspaceController {
    private final AdminCoreService core;
    private final AdminCommerceService commerce;
    private final AdminOwnerSecurityService security;
    public AdminWorkspaceController(AdminCoreService core,AdminCommerceService commerce,AdminOwnerSecurityService security) {
        this.core=core;this.commerce=commerce;this.security=security;
    }
    @GetMapping("/api/v1/admin/workspace")
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public ResponseEntity<?> workspace() {
        var result=new LinkedHashMap<String,Object>(core.snapshot());
        var financial=commerce.snapshot();result.putAll(financial);
        var settings=new LinkedHashMap<String,Object>();
        if(financial.get("settings") instanceof Map<?,?> sections) sections.forEach((key,value)->settings.put(key.toString(),value));
        settings.put("security",security.snapshot());result.put("settings",settings);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(result,"Dữ liệu quản trị hiện tại"));
    }
}
