package vn.thiepcuoi.auth.admin;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.time.Instant;
import java.sql.Timestamp;
import java.util.*;

@Repository
public class AdminAuthRepository {
    public record Account(UUID id,String email,String fullName,String passwordHash,String role,String status) {
        boolean owner() { return "OWNER".equals(role) && "ACTIVE".equals(status); }
    }
    public record Session(UUID id,UUID userId,String state,Instant createdAt,Instant lastSeenAt,Instant expiresAt,Instant revokedAt,Account account) { }
    public record Mfa(UUID userId,String encryptedSecret,boolean enabled,long lastStep,UUID enrollmentSessionId) { }
    private final JdbcTemplate jdbc;
    public AdminAuthRepository(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    public Optional<Account> accountByEmail(String email) {
        // Legacy customer emails may retain their original casing. Never choose between
        // multiple case variants: provisioning rejects the same ambiguous identity.
        var matches=jdbc.query("select id,email,full_name,password_hash,role,account_status from users where lower(email)=? limit 2",(r,n)->new Account(r.getObject(1,UUID.class),r.getString(2),r.getString(3),r.getString(4),r.getString(5),r.getString(6)),email);
        return matches.size()==1?Optional.of(matches.getFirst()):Optional.empty();
    }
    public Optional<Session> session(String tokenHash,boolean lock) {
        String sql="select s.id,s.user_id,s.state,s.created_at,s.last_seen_at,s.expires_at,s.revoked_at,u.email,u.full_name,u.password_hash,u.role,u.account_status from admin_auth_sessions s join users u on u.id=s.user_id where s.token_hash=?"+(lock?" for update of s":"");
        return jdbc.query(sql,(r,n)->new Session(r.getObject(1,UUID.class),r.getObject(2,UUID.class),r.getString(3),r.getTimestamp(4).toInstant(),r.getTimestamp(5).toInstant(),r.getTimestamp(6).toInstant(),r.getTimestamp(7)==null?null:r.getTimestamp(7).toInstant(),new Account(r.getObject(2,UUID.class),r.getString(8),r.getString(9),r.getString(10),r.getString(11),r.getString(12))),tokenHash).stream().findFirst();
    }
    public void createSession(UUID id,UUID user,String hash,Instant now,Instant expires) { jdbc.update("insert into admin_auth_sessions(id,user_id,token_hash,state,created_at,last_seen_at,expires_at) values(?,?,?,'PENDING',?,?,?)",id,user,hash,Timestamp.from(now),Timestamp.from(now),Timestamp.from(expires)); }
    public void seen(UUID id,Instant now) { jdbc.update("update admin_auth_sessions set last_seen_at=? where id=? and revoked_at is null",Timestamp.from(now),id); }
    public void activate(UUID id,String hash,Instant now,Instant expires) { jdbc.update("update admin_auth_sessions set token_hash=?,state='AUTHENTICATED',last_seen_at=?,reauthenticated_at=?,expires_at=? where id=? and revoked_at is null",hash,Timestamp.from(now),Timestamp.from(now),Timestamp.from(expires),id); }
    public void revoke(UUID user,UUID id,Instant now) { jdbc.update("update admin_auth_sessions set revoked_at=? where user_id=? and id=? and revoked_at is null",Timestamp.from(now),user,id); }
    public void revokeAll(UUID user,Instant now) { jdbc.update("update admin_auth_sessions set revoked_at=? where user_id=? and revoked_at is null",Timestamp.from(now),user); }
    public Optional<Mfa> mfa(UUID user,boolean lock) { return jdbc.query("select user_id,encrypted_secret,enabled,last_accepted_step,enrollment_session_id from admin_mfa_credentials where user_id=?"+(lock?" for update":""),(r,n)->new Mfa(r.getObject(1,UUID.class),r.getString(2),r.getBoolean(3),r.getLong(4),r.getObject(5,UUID.class)),user).stream().findFirst(); }
    public void enroll(UUID user,UUID session,String encrypted) { jdbc.update("insert into admin_mfa_credentials(user_id,encrypted_secret,enrollment_session_id) values(?,?,?) on conflict(user_id) do update set encrypted_secret=excluded.encrypted_secret,enrollment_session_id=excluded.enrollment_session_id where admin_mfa_credentials.enabled=false",user,encrypted,session); }
    public void acceptStep(UUID user,long step) { jdbc.update("update admin_mfa_credentials set enabled=true,last_accepted_step=?,enrollment_session_id=null where user_id=?",step,user); }
    public void recovery(UUID user,String hash,Instant now) { jdbc.update("insert into admin_recovery_codes(id,user_id,code_hash,created_at) values(?,?,?,?)",UUID.randomUUID(),user,hash,Timestamp.from(now)); }
    public boolean consumeRecovery(UUID user,String hash,Instant now) { return jdbc.update("update admin_recovery_codes set consumed_at=? where user_id=? and code_hash=? and consumed_at is null",Timestamp.from(now),user,hash)==1; }
    public List<Map<String,Object>> sessions(UUID user,UUID current,Instant now) {
        return jdbc.query("select id,created_at,expires_at,last_seen_at from admin_auth_sessions where user_id=? and state='AUTHENTICATED' and revoked_at is null and expires_at>? order by created_at desc",(r,n)->Map.<String,Object>of("id",r.getObject(1,UUID.class),"createdAt",r.getTimestamp(2).toInstant(),"expiresAt",r.getTimestamp(3).toInstant(),"lastSeenAt",r.getTimestamp(4).toInstant(),"current",current.equals(r.getObject(1,UUID.class))),user,Timestamp.from(now));
    }
    public Map<String,Long> dashboard() {
        return Map.of("totalCustomers",count("select count(*) from users where role='USER'"),"totalInvitations",count("select count(*) from wedding_invitations"),"publishedInvitations",count("select count(*) from wedding_invitations where is_published=true"),"totalTemplates",count("select count(*) from wedding_templates"),"pendingOrders",count("select count(*) from pricing_orders where payment_status='PENDING'"));
    }
    private long count(String sql) { return Objects.requireNonNull(jdbc.queryForObject(sql,Long.class)); }
    public void audit(UUID user,String action,String outcome) { jdbc.update("insert into admin_security_audit(id,user_id,action,outcome,correlation_id,created_at) values(?,?,?,?,?,?)",UUID.randomUUID(),user,action,outcome,UUID.randomUUID(),Timestamp.from(Instant.now())); }
}
