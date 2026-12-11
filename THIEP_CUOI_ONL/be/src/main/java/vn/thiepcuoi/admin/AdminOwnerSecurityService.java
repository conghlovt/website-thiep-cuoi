package vn.thiepcuoi.admin;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.thiepcuoi.auth.admin.*;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@Service
public class AdminOwnerSecurityService {
    private final JdbcTemplate jdbc;
    private final AdminOperationsSupport support;
    private final AdminAuthRepository repository;
    private final AdminCrypto crypto;
    private final PasswordEncoder passwords;
    private final AdminRateLimiter limiter;
    private final AdminAuditService failureAudit;
    public AdminOwnerSecurityService(JdbcTemplate jdbc,AdminOperationsSupport support,AdminAuthRepository repository,AdminCrypto crypto,PasswordEncoder passwords,AdminRateLimiter limiter,AdminAuditService failureAudit) {
        this.jdbc=jdbc;this.support=support;this.repository=repository;this.crypto=crypto;this.passwords=passwords;this.limiter=limiter;this.failureAudit=failureAudit;
    }
    private UUID owner() { return support.actor(); }
    /** Match authentication's session-before-MFA order, including pending sessions
     * that a credential change will revoke. A stable order also serializes two
     * sensitive operations started from separate Owner tabs. */
    private void lockOwnerSessions() {
        jdbc.queryForList("SELECT id FROM admin_auth_sessions WHERE user_id=? AND revoked_at IS NULL ORDER BY id FOR UPDATE",UUID.class,owner());
    }
    private void verifyCode(String code) {
        UUID user=owner();
        try {
            limiter.take("owner-step-up:"+user,10,300,Instant.now());
            var mfa=repository.mfa(user,true).filter(AdminAuthRepository.Mfa::enabled).orElseThrow(()->new AdminAuthFailure(401,"Cần thiết lập xác thực hai bước."));
            long step=AdminCrypto.matchingStep(crypto.decrypt(user,mfa.encryptedSecret()),code,Instant.now(),mfa.lastStep());
            if(step<0) throw new AdminAuthFailure(401,"Mã xác thực chưa đúng hoặc đã được sử dụng. Hãy đợi mã mới.");
            repository.acceptStep(user,step);
        } catch(AdminAuthFailure failure) {
            // Independent transaction: rejection rolls back the operation, not its security history.
            failureAudit.failure(user,"OWNER_STEP_UP_FAILURE");throw failure;
        }
    }
    private void verifyPassword(String value) {
        UUID user=owner();
        try {
            limiter.take("owner-sensitive-password:"+user,10,300,Instant.now());
            var hashes=jdbc.queryForList("SELECT password_hash FROM users WHERE id=? AND role='OWNER' AND account_status='ACTIVE' FOR NO KEY UPDATE",String.class,user);
            if(value==null || value.getBytes(StandardCharsets.UTF_8).length>72 || hashes.size()!=1 || !passwords.matches(value,hashes.getFirst()))
                throw new AdminAuthFailure(401,"Mật khẩu hiện tại không chính xác.");
        } catch(AdminAuthFailure failure) {
            // FOR NO KEY UPDATE remains compatible with the audit transaction's user FK check.
            failureAudit.failure(user,"OWNER_PASSWORD_FAILURE");throw failure;
        }
    }
    @Transactional
    public void stepUp(String code) {
        lockOwnerSessions();
        verifyCode(code);
        int changed=jdbc.update("UPDATE admin_auth_sessions SET reauthenticated_at=CURRENT_TIMESTAMP WHERE user_id=? AND token_hash=? AND state='AUTHENTICATED' AND revoked_at IS NULL AND expires_at>CURRENT_TIMESTAMP",owner(),support.sessionHash());
        if(changed!=1) throw new AdminAuthFailure(401,"Phiên quản trị đã hết hạn.");
        support.audit("OWNER_REAUTHENTICATED","owner-session","Xác thực lại thao tác nhạy cảm");
    }
    @Transactional
    public void profile(Map<String,Object> input) {
        lockOwnerSessions();
        UUID user=owner(); String fullName=text(input,"fullName",150),email=text(input,"email",255).toLowerCase(Locale.ROOT);
        if(fullName.isBlank() || !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) throw new AdminAuthFailure(400,"Tên và email không hợp lệ.");
        String previous=jdbc.queryForObject("SELECT email FROM users WHERE id=? FOR NO KEY UPDATE",String.class,user);
        boolean emailChanged=!email.equalsIgnoreCase(previous);
        if(emailChanged) {
            verifyPassword(password(input,"currentPassword"));verifyCode(text(input,"code",6));
            Integer duplicate=jdbc.queryForObject("SELECT count(*) FROM users WHERE lower(email)=? AND id<>?",Integer.class,email,user);
            if(duplicate!=null && duplicate>0) throw new AdminAuthFailure(409,"Email này đã được sử dụng.");
        }
        jdbc.update("UPDATE users SET full_name=?,email=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",fullName,email,user);
        if(emailChanged) jdbc.update("UPDATE admin_auth_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE user_id=? AND token_hash<>? AND revoked_at IS NULL",user,support.sessionHash());
        support.audit("OWNER_PROFILE_UPDATED","users:"+user,"Cập nhật hồ sơ Owner");
    }
    @Transactional
    public void changePassword(Map<String,Object> input) {
        lockOwnerSessions();
        verifyPassword(password(input,"currentPassword"));verifyCode(text(input,"code",6));
        String password=password(input,"newPassword");
        if(password.codePointCount(0,password.length())<12 || password.getBytes(StandardCharsets.UTF_8).length>72 || password.codePoints().anyMatch(Character::isISOControl))
            throw new AdminAuthFailure(400,"Mật khẩu mới cần ít nhất 12 ký tự, tối đa 72 byte UTF-8.");
        jdbc.update("UPDATE users SET password_hash=?,password_changed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",passwords.encode(password),owner());
        repository.revokeAll(owner(),Instant.now());
        support.audit("OWNER_PASSWORD_CHANGED","users:"+owner(),"Đổi mật khẩu và đăng xuất mọi thiết bị");
    }
    @Transactional
    public List<String> regenerateRecovery(Map<String,Object> input) {
        lockOwnerSessions();
        verifyPassword(password(input,"currentPassword"));verifyCode(text(input,"code",6));
        UUID user=owner(); jdbc.update("DELETE FROM admin_recovery_codes WHERE user_id=?",user);
        var codes=new ArrayList<String>();
        for(int index=0;index<10;index++) { String code=AdminCrypto.recoveryCode(); codes.add(code);repository.recovery(user,AdminCrypto.recoveryHash(user,code),Instant.now()); }
        support.audit("OWNER_RECOVERY_REGENERATED","users:"+user,"Thay toàn bộ mã khôi phục");
        return List.copyOf(codes);
    }
    @Transactional(readOnly=true)
    public Map<String,Object> snapshot() {
        UUID user=owner();
        var profile=jdbc.queryForMap("SELECT full_name,email,password_changed_at FROM users WHERE id=?",user);
        Long remaining=jdbc.queryForObject("SELECT count(*) FROM admin_recovery_codes WHERE user_id=? AND consumed_at IS NULL",Long.class,user);
        var current=repository.session(support.sessionHash(),false).orElseThrow(()->new AdminAuthFailure(401,"Phiên đã hết hạn."));
        var sessions=repository.sessions(user,current.id(),Instant.now()).stream().map(row->{
            var mapped=new LinkedHashMap<String,Object>();mapped.put("id",row.get("id"));mapped.put("device",Boolean.TRUE.equals(row.get("current"))?"Trình duyệt hiện tại":"Phiên quản trị khác");
            mapped.put("location","Không thu thập vị trí");mapped.put("lastActive",row.get("lastSeenAt"));mapped.put("isCurrent",row.get("current"));return mapped;
        }).toList();
        var result=new LinkedHashMap<String,Object>();result.put("ownerName",profile.get("full_name"));result.put("ownerEmail",profile.get("email"));result.put("twoFactorEnabled",repository.mfa(user,false).map(AdminAuthRepository.Mfa::enabled).orElse(false));
        result.put("recoveryCodesRemaining",remaining);Object changed=profile.get("password_changed_at");result.put("lastPasswordChange",changed instanceof java.sql.Timestamp timestamp?timestamp.toInstant().toString():changed==null?"":changed.toString());result.put("sessions",sessions);result.put("auditLogs",audit(0,100).get("items"));return result;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> audit(int page,int size) {
        owner(); int checkedPage=Math.max(0,page),checkedSize=Math.min(100,Math.max(1,size));
        if(checkedPage>100000) throw new AdminAuthFailure(400,"Trang không hợp lệ.");
        String normalized="""
                SELECT id,actor_id,action,resource,reason,correlation_id,created_at,'SUCCESS'::text outcome
                FROM admin_business_audit
                UNION ALL
                SELECT id,user_id AS actor_id,action,'owner-authentication'::text resource,
                    CASE WHEN outcome='SUCCESS' THEN 'Xác thực quản trị thành công' ELSE 'Xác thực quản trị bị từ chối' END reason,
                    correlation_id,created_at,outcome
                FROM admin_security_audit
                """;
        var items=jdbc.query("SELECT a.*,COALESCE(u.full_name,'Hệ thống') actor FROM ("+normalized+") a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC,a.id DESC LIMIT ? OFFSET ?",(r,n)->{
            var row=new LinkedHashMap<String,Object>();row.put("id",r.getObject("id"));row.put("action",r.getString("action"));row.put("resource",r.getString("resource"));row.put("reason",r.getString("reason"));row.put("outcome",r.getString("outcome"));row.put("correlationId",r.getObject("correlation_id"));row.put("actor",r.getString("actor"));row.put("ip","Không thu thập IP");row.put("createdAt",r.getTimestamp("created_at").toInstant());return row;
        },checkedSize,checkedPage*checkedSize);
        Long total=jdbc.queryForObject("SELECT (SELECT count(*) FROM admin_business_audit)+(SELECT count(*) FROM admin_security_audit)",Long.class);
        return Map.of("items",items,"total",Objects.requireNonNull(total),"page",checkedPage,"size",checkedSize);
    }
    static String text(Map<String,Object> input,String key,int maximum) {
        Object raw=input.get(key); if(raw==null) return "";
        if(!(raw instanceof String value) || value.length()>maximum || value.indexOf('\0')>=0) throw new AdminAuthFailure(400,"Trường "+key+" không hợp lệ.");
        return value.strip();
    }
    private static String password(Map<String,Object> input,String key) {
        Object raw=input.get(key); if(!(raw instanceof String value) || value.length()>200) throw new AdminAuthFailure(400,"Mật khẩu không hợp lệ.");
        return value;
    }
}
