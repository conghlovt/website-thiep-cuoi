# Admin authentication contract

ApiResponse envelopes, no-store responses. Cookie lovea_owner_session HttpOnly,
SameSiteStrict,Path=/api/v1,Secure defaulttrue; local launcher explicit false.
Exact admin origins localhost5184/127.0.0.1:5184 via ADMIN_ALLOWED_ORIGINS. Supplied bad
Origin denied on reads too. Unsafe requests require allowed Origin+X-Admin-CSRF, except
login requires Origin+JSON only. Customer JWT cannot access the separate admin chain.

SessionDTO={state:ANONYMOUS|MFA_SETUP_REQUIRED|MFA_REQUIRED|AUTHENTICATED,
user:{id,email,fullName,role}|null,csrfToken:string|null,expiresAt:string|null}.

| Method/path | Input | Result |
|---|---|---|
| GET /api/v1/admin-auth/session | optional cookie | SessionDTO |
| POST /api/v1/admin-auth/login | {email,password} | pending5min SessionDTO/cookie; generic401 or429 |
| POST /api/v1/admin-auth/mfa/enroll | pending/no enabled MFA,CSRF | {secret,otpauthUri} |
| POST /api/v1/admin-auth/mfa/verify | {code},pending,CSRF | {session:SessionDTO,recoveryCodes:string[]} new active cookie |
| POST /api/v1/admin-auth/mfa/recover | {code},pending,CSRF | same shape,codes empty; one-use |
| POST /api/v1/admin-auth/logout | pending/active,CSRF | revoke/clear cookie,204 |
| POST /api/v1/admin-auth/logout-all | active,CSRF | revoke all/clear cookie,204 |
| GET /api/v1/admin/sessions | active | [{id,createdAt,expiresAt,lastSeenAt,current}] |
| DELETE /api/v1/admin/sessions/{id} | active,CSRF | revoke own session,204 |
| GET /api/v1/admin/dashboard | active | {totalCustomers,totalInvitations,publishedInvitations,totalTemplates,pendingOrders} |

TOTP6digit/SHA1/30sec,tolerance±1step; lock last accepted step. AES-GCM ADMIN_MFA_KEY
external, no fallback; missing config503 for admin only. Login/OTP rate limits bounded
per-process/IP/account (single-instance initial deployment). Future multi-instance needs
shared limiter. OWNER ACTIVE checked per request; pending/expired/private access401,
CSRF/Origin403,invalid400,throttled429. No normal DTO exposes token/hash/MFA secret.

Setup stdin JSON {email,password,fullName,promoteExisting:boolean,resetPassword:boolean};
no web route. Local DB default; remote explicit opt-in. Audit create/promote/reset;
preserve UUID/OAuth/data, reset revokes sessions. User authorized local fake identity and
fixed password; test-domain account provisioned explicitly, never a production default.
