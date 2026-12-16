# Validation and usage

Backend be/mvn.cmd verify; admin npm run lint/build/verify:production. New opt-in tests
use explicitly local disposable PostgreSQL schemas and test-only accounts. Browser1440/
390 login/MFA/recovery/reload/logout with real API; mocked failure states separately.

Build jar then run be/setup-owner.ps1 with secure password prompt, or privileged stdin
command for explicitly authorized local test account. start-local.ps1 supplies ignored
JWT/MFA keys and local cookie config. Open http://localhost:5184/admin/login. Set up
Authenticator and keep one-time recovery codes privately. No production deployment.

Final results:194 backend tests (36 suites), zero failures/errors/skips with LOVEA_DB_QA;
11 mocked auth checks,12 workspace checks/45 route visits and9 live browser checks/29
real API responses after restoring the original Liquid Glass frame. See report.vi.md and
guide.vi.md. Actual local Owner password accepted at5184; enrollment intentionally left
for user, pending smoke session logged out. Working schema is V20.
