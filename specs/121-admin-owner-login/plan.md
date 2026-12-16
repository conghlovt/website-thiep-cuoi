# Implementation Plan: Owner login

Date2026-12-07. Spec:spec.md. Constitution2.0.0 applies unchanged.

## Technical context
Existing React19/TypeScript/Vite admin5184, Spring Boot4/Java27/PostgreSQL16/Flyway API8093.
Reuse users and BCrypt12. No framework replacement or secrets in browser storage.
JDK crypto/JdbcTemplate/Spring Security suffice; no new infrastructure dependency.

## Constitution check
PASS: source authority in DB, no public Owner registration, no business seed after login,
sanitized audit, additive migrations and preserved customer/editor/public behavior.

## Architecture and phases
Separate order0 chain matches /api/v1/admin-auth/** and /api/v1/admin/**. No customer JWT
bypass. Opaque random cookie stored hashed, current OWNER/ACTIVE rechecked each request.
Pending5min permits MFA only, active8h max; rotate after MFA. Exact admin CORS/Origin,
session-bound X-Admin-CSRF on unsafe requests; login Origin+JSON. Lock session/credential/
recovery rows to prevent races/replay. Existing OAuth1/JWT2 chains remain.

Parallel domains: auth service/controllers/SQL/V20/crypto tests; privileged setup command/
local launcher; real AuthApp/frontend. Then isolated database and real-browser acceptance,
full regression, actual local provisioning/startup and final report.

Admin MFA AES key externally supplied; local launcher creates persistent private random
key separate from JWT key. Cookie Secure defaults true, explicit local HTTP override.
Missing admin crypto config returns503 for admin operations without breaking customers.
Setup runs standalone through Boot PropertiesLauncher, input JSON on stdin, no public
endpoint, explicit promotion/reset, BCrypt/audit and remote DB guard.

Frontend: login, MFA setup/challenge/recovery, one-time recovery save/ack, real dashboard
and sessions/logout. Only theme persists. Demo stays explicit development opt-in.
Unknown business modules show truthful unavailable state rather than seeded screens.

## Follow-up: restore the incumbent workspace

Extract a presentational AdminShellFrame from the existing designed AdminShell; pass
identity, theme, navigation counters, search results and actions through props. The
existing AdminShell remains a development demo adapter; the authenticated real adapter
must not import its store/seed. Restore the eight-section rail, command/search header,
mobile drawer, sheet spacing, brand and light/dark controls. Render current real counts
with the incumbent overview composition, leaving unsupported finance/triage values
unavailable. Preserve the real security API at settings/security with old /security alias.

Separate DemoWorkspace from its router and lazy-load it only after authenticated Owner
explicitly chooses the design preview in development. No nested BrowserRouter; logout
continues to use the real session. Production builds eliminate preview entry/store/pages.
Do not add global business endpoints or financial migrations merely to restore design.
Verify desktop1440/mobile390, navigation/search/drawer/theme, return from preview and
logout, missing network states, anonymous/pending gates and production artifact exclusion.

## Follow-up: remove the design-preview mode

The user's next instruction removes the separate preview. Delete its DemoApp entry
and all OwnerWorkspace lazy import, preview state, mode controls and preview branch.
Keep AdminShellFrame and real overview/security unchanged. The live browser runner
returns to exercising logout/revocation in the real workspace; prior preview reports
remain historical evidence. Check removal in DEV desktop/mobile, auth regression,
lint/build and artifact guard. No backend, DB or customer-data change is needed.

## Verification and rollback
Test pending/active rotation, cookie flags/no token JSON, role/lock/expiry, exact Origin,
CSRF, OTP/recovery replay and two-session logout-all. Unit tests and real PostgreSQL+HTTP
plus browser1440/390; mock error tests reported separately. Preserve current OAuth/editor
suites, admin/web builds/lint and artifact demo exclusion. Provision test-domain identity
only in local DB after tests. No production deployment. Keep additive V20 on rollback;
retain MFA key+DB together and revoke sessions, never enable password-only admin fallback.
