# Security change report — T006/T007

Date: 2026-12-06. Scope: the first access-control slice of Phase 1; not the complete Owner authentication foundation.

## Implemented behavior

- `JwtAuthenticationFilter` resolves the signed subject through `UserRepository` on every authenticated request. Persisted `ACTIVE` status and role `USER`/`OWNER` grant authority; token role claims do not grant privileges. Deleted, locked and unsupported-role accounts remain anonymous. A previous token immediately loses Owner access after role removal.
- `UserEntity.canAuthenticate()` supplies the same account/role policy to the JWT filter, password login and OAuth token completion. Locked/deleted/inactive-role OAuth completion issues no token. No account is promoted to Owner.
- `JwtService.extractUserId` rejects missing or noncanonical-length UUID subjects. The filter treats malformed subjects and JWT parse/expiry races as anonymous, preserving the protected API's 401 instead of leaking a server error.
- `SecurityConfig` enables method authorization and requires Owner for `/api/v1/admin/**`. Orders require authentication; the removed `confirm-mock` route is also explicitly denied in the security chain.
- Public authentication access is limited to POST login/register/OAuth exchange and GET OAuth providers. `/auth/me`, future auth routes and unknown guest-response paths require authentication. Only POST `/api/v1/guest-responses` remains public, preserving anonymous RSVP submission.
- CORS uses only the configured exact origin list. No implicit localhost-port or LAN wildcard allowances remain. Existing configured HTTPS-origin/proxy behavior and Google OAuth session isolation are preserved.
- V18 adds `users.account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'`, constrained to ACTIVE/LOCKED. It preserves existing account IDs, roles and profile data. V1–V17 are unchanged.

## Executed validation

From `THIEP_CUOI_ONL/be`:

```powershell
mvn -B '-Dtest=JwtAuthoritySecurityTest,LockedAccountLoginTest,OAuthAccountServiceTest,OAuthSecurityFlowTest,OwnerRsvpSecurityTest' test
```

Initial targeted execution: **41 tests, zero failures/errors/skips**, completed 20:36:33 Asia/Saigon. Covered current database roles overriding conflicting signed claims, immediate demotion/lock/deletion, inactive/unknown/null roles, signed malformed/missing UUID subjects, foreign signatures, expiry, Owner method checks, CORS configured/unknown local/LAN origins, locked password/OAuth issuance and existing OAuth/RSVP regression flows. Root subsequently ran the final canonical source through `mvn verify`: **145 tests, zero failures/errors, three opt-in database tests skipped**, including the later narrowed-public-route and canonical UUID additions.

```powershell
$env:LOVEA_DB_QA = 'true'
mvn -B '-Dtest=AccountStatusMigrationTest' test
```

Migration execution: **1 test, zero failures/errors/skips**, completed 20:36:43 Asia/Saigon. PostgreSQL 16.15 at documented local port 15433, UUID-named disposable schema. Migrated V1–V17, inserted an existing USER, applied and validated V18, checked ACTIVE backfill/default, preserved USER role/name, allowed LOCKED, rejected invalid/null values, checked new-user default. The schema was dropped in `finally`. No working customer tables were modified and no credential file was read.

Follow-up database regression completed 20:40:17 Asia/Saigon: `AccountStatusMigrationTest,LoveaBrandDatabaseTest`, **two tests, zero failures/errors/skips**. The V17 brand test originally compared every post-upgrade migration except V17 and therefore incorrectly included new V18 in the old checksum set. Its checksum assertion now compares only the explicit original V1–V16 versions, retaining content preservation and API alias assertions while allowing additive migrations. No applied migration was changed. Both disposable schemas were cleaned up.

These local verification results do not establish production acceptance or load capacity.

## Remaining gates and limits

- TOTP/recovery, Owner bootstrap, refresh rotation, revocable sessions, logout-all, rate limiting, step-up and immutable security audit persistence remain pending Phase 1 work. These changes do not implement them.
- Unsupported roles have no authenticated identity in this slice and therefore receive 401 on protected routes; authenticated USER receives 403 for Owner-only routes.
- Existing public template/pricing reads, invitation publication/RSVP reads, authorized media content and static asset routes are preserved. Swagger/static exposure, storage/privacy and production profile hardening require their planned environment/media reviews.
- CORS is a browser origin boundary; backend authorization remains mandatory for every request. Bearer credentials are supplied through Authorization headers; future cookie-based refresh must add appropriate CSRF/origin checks.
- Rollback may leave the additive V18 column/constraint in place; never roll back to public orders or the hardcoded ROLE_USER filter. No applied migration was edited, and no production merge/deployment was performed.
