package vn.thiepcuoi.auth.admin;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class AdminAuditService {
    private final AdminAuthRepository repository;
    public AdminAuditService(AdminAuthRepository repository) { this.repository=repository; }
    @Transactional(propagation=Propagation.REQUIRES_NEW)
    public void failure(UUID user,String action) { repository.audit(user,action,"FAILURE"); }
}
