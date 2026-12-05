# Quickstart

From THIEP_CUOI_ONL:
- npm run dev:web / npm run dev:admin / npm run dev:be
- npm run build / npm run lint / npm run test:be
- npm run db:up (existing Compose, same volume)
- start-all.bat remains available.

From workspace root:
- python scripts/verify-workspace.py (known baseline failures documented separately)
- python specs/110-fe-be-restructure/migration-check.py --after
- node specs/108-editor-ui-remediation/save-checks/run.mjs
- node specs/109-all-screen-ui-audit/browser-checks/checks.cjs
- node specs/109-all-screen-ui-audit/browser-checks/identity.cjs

See verification.vi.md for actual results and untested platforms. See plan.md for rollback.
