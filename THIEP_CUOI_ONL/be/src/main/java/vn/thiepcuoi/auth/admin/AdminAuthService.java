package vn.thiepcuoi.auth.admin;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;

@Service
public class AdminAuthService {
    public record User(UUID id,String email,String fullName,String role) { }
    public record SessionView(String state,User user,String csrfToken,Instant expiresAt) { }
    public record Issued(String token,SessionView session,List<String> recoveryCodes) { }
    public record Enrollment(String secret,String otpauthUri) { }
    private final AdminAuthRepository repository;
    private final AdminCrypto crypto;
    private final AdminRateLimiter limiter;
    private final AdminAuditService audit;
    private final PasswordEncoder passwords;
    private final String timingPassword;
    public AdminAuthService(AdminAuthRepository repository,AdminCrypto crypto,AdminRateLimiter limiter,AdminAuditService audit,PasswordEncoder passwords) {
        this.repository=repository; this.crypto=crypto; this.limiter=limiter; this.audit=audit; this.passwords=passwords;
        this.timingPassword=passwords.encode(AdminCrypto.token());
    }
    public static SessionView anonymous() { return new SessionView("ANONYMOUS",null,null,null); }
    private static User user(AdminAuthRepository.Session session) { var a=session.account(); return new User(a.id(),a.email(),a.fullName(),a.role()); }
    private static AdminAuthFailure expired() { return new AdminAuthFailure(401,"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."); }
    private static boolean tokenFormat(String token) { return token!=null && token.matches("[A-Za-z0-9_-]{43}"); }
    private Optional<AdminAuthRepository.Session> find(String token,boolean lock) {
        if (!tokenFormat(token)) return Optional.empty();
        return repository.session(AdminCrypto.hash(token),lock).filter(s->s.revokedAt()==null && s.expiresAt().isAfter(Instant.now()) && s.account().owner());
    }
    @Transactional
    public Optional<AdminAuthRepository.Session> context(String token) {
        var found=find(token,false);
        if(found.isPresent()) {
            crypto.requireConfigured();
            var session=found.get();
            if ("AUTHENTICATED".equals(session.state()) && repository.mfa(session.userId(),false).filter(AdminAuthRepository.Mfa::enabled).isEmpty()) return Optional.empty();
            repository.seen(session.id(),Instant.now());
        }
        return found;
    }
    public SessionView view(AdminAuthRepository.Session session,String token) {
        String state="AUTHENTICATED".equals(session.state()) ? "AUTHENTICATED" : repository.mfa(session.userId(),false).filter(AdminAuthRepository.Mfa::enabled).isPresent() ? "MFA_REQUIRED" : "MFA_SETUP_REQUIRED";
        return new SessionView(state,user(session),AdminCrypto.csrf(token),session.expiresAt());
    }
    @Transactional
    public Issued login(String email,String password,String ip,String oldToken) {
        crypto.requireConfigured();
        Instant now=Instant.now(); String normalized=email==null?"":email.strip().toLowerCase(Locale.ROOT);
        limiter.take("login-ip:"+ip,30,900,now); limiter.take("login-email:"+normalized,5,900,now);
        var account=repository.accountByEmail(normalized);
        boolean valid=password!=null && password.getBytes(StandardCharsets.UTF_8).length<=72
                && passwords.matches(password,account.map(AdminAuthRepository.Account::passwordHash).orElse(timingPassword));
        if(!valid || account.isEmpty() || !account.get().owner()) {
            audit.failure(account.map(AdminAuthRepository.Account::id).orElse(null),"LOGIN_FAILURE");
            throw new AdminAuthFailure(401,"Email hoặc mật khẩu không chính xác.");
        }
        limiter.clear("login-email:"+normalized);
        find(oldToken,true).ifPresent(s->repository.revoke(s.userId(),s.id(),now));
        var owner=account.get(); UUID id=UUID.randomUUID(); String token=AdminCrypto.token(); Instant expiry=now.plusSeconds(300);
        repository.createSession(id,owner.id(),AdminCrypto.hash(token),now,expiry);
        repository.audit(owner.id(),"LOGIN_PASSWORD_VERIFIED","SUCCESS");
        return new Issued(token,view(new AdminAuthRepository.Session(id,owner.id(),"PENDING",now,now,expiry,null,owner),token),List.of());
    }
    private AdminAuthRepository.Session pending(String token) {
        crypto.requireConfigured(); var s=find(token,true).orElseThrow(AdminAuthService::expired);
        if(!"PENDING".equals(s.state())) throw expired(); return s;
    }
    @Transactional
    public Enrollment enroll(String token) {
        var session=pending(token); UUID user=session.userId();
        var existing=repository.mfa(user,true);
        if(existing.filter(AdminAuthRepository.Mfa::enabled).isPresent()) throw new AdminAuthFailure(409,"Tài khoản đã bật xác thực hai bước. Hãy nhập mã xác thực.");
        if(existing.isEmpty() || !session.id().equals(existing.get().enrollmentSessionId())) repository.enroll(user,session.id(),crypto.encrypt(user,AdminCrypto.secret()));
        var credential=repository.mfa(user,true).orElseThrow(AdminAuthService::expired);
        // A concurrent activation must never reveal an already-enabled secret to another pending login.
        if(credential.enabled() || !session.id().equals(credential.enrollmentSessionId())) throw new AdminAuthFailure(409,"Thiết lập xác thực đã thay đổi. Hãy đăng nhập lại.");
        String secret=crypto.decrypt(user,credential.encryptedSecret());
        String label=URLEncoder.encode("Lovea:"+session.account().email(),StandardCharsets.UTF_8).replace("+","%20");
        repository.audit(user,"MFA_ENROLLMENT_STARTED","SUCCESS");
        return new Enrollment(secret,"otpauth://totp/"+label+"?secret="+secret+"&issuer=Lovea&algorithm=SHA1&digits=6&period=30");
    }
    @Transactional
    public Issued verify(String token,String code,boolean recovery) {
        var session=pending(token); UUID user=session.userId(); Instant now=Instant.now();
        limiter.take("mfa:"+user,10,300,now);
        var credential=repository.mfa(user,true).orElseThrow(()->new AdminAuthFailure(400,"Hãy thiết lập ứng dụng xác thực trước."));
        boolean initial=!credential.enabled(); List<String> codes=new ArrayList<>();
        if(recovery) {
            if(initial || code==null || code.length()>64 || !repository.consumeRecovery(user,AdminCrypto.recoveryHash(user,code),now)) return failedMfa(user,"RECOVERY_FAILURE");
        } else {
            if(initial && !session.id().equals(credential.enrollmentSessionId())) throw new AdminAuthFailure(409,"Thiết lập xác thực đã thay đổi. Hãy thiết lập lại.");
            long step=AdminCrypto.matchingStep(crypto.decrypt(user,credential.encryptedSecret()),code,now,credential.lastStep());
            if(step<0) return failedMfa(user,"MFA_FAILURE");
            repository.acceptStep(user,step);
            if(initial) for(int i=0;i<10;i++) { String recoveryCode=AdminCrypto.recoveryCode(); codes.add(recoveryCode); repository.recovery(user,AdminCrypto.recoveryHash(user,recoveryCode),now); }
        }
        String rotated=AdminCrypto.token(); Instant expiry=now.plus(Duration.ofHours(8));
        repository.activate(session.id(),AdminCrypto.hash(rotated),now,expiry);
        repository.audit(user,recovery?"RECOVERY_USED":initial?"MFA_ACTIVATED":"MFA_VERIFIED","SUCCESS");
        return new Issued(rotated,new SessionView("AUTHENTICATED",user(session),AdminCrypto.csrf(rotated),expiry),List.copyOf(codes));
    }
    private Issued failedMfa(UUID user,String action) { audit.failure(user,action); throw new AdminAuthFailure(401,"Mã xác thực chưa đúng hoặc đã được sử dụng."); }
    private AdminAuthRepository.Session active(String token) {
        // Revoking other sessions must not hold a lock on the caller's session:
        // two callers revoking each other (or all sessions) would otherwise deadlock.
        var s=find(token,false).orElseThrow(AdminAuthService::expired);
        if(!"AUTHENTICATED".equals(s.state()) || repository.mfa(s.userId(),false).filter(AdminAuthRepository.Mfa::enabled).isEmpty()) throw expired(); return s;
    }
    @Transactional
    public void logout(String token,boolean all) {
        var session=all?active(token):find(token,true).orElseThrow(AdminAuthService::expired);
        if(all) repository.revokeAll(session.userId(),Instant.now()); else repository.revoke(session.userId(),session.id(),Instant.now());
        repository.audit(session.userId(),all?"LOGOUT_ALL":"LOGOUT","SUCCESS");
    }
    @Transactional
    public List<Map<String,Object>> sessions(String token) { var s=active(token); return repository.sessions(s.userId(),s.id(),Instant.now()); }
    @Transactional
    public void revokeSession(String token,UUID id) {
        var s=active(token);
        if(repository.sessions(s.userId(),s.id(),Instant.now()).stream().noneMatch(row->id.equals(row.get("id")))) throw new AdminAuthFailure(404,"Không tìm thấy phiên đăng nhập.");
        repository.revoke(s.userId(),id,Instant.now()); repository.audit(s.userId(),"SESSION_REVOKED","SUCCESS");
    }
    @Transactional
    public Map<String,Long> dashboard(String token) { active(token); return repository.dashboard(); }
}
