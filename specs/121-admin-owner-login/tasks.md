# Tasks: Admin Owner login

## Foundation
- [x] T001 [FR001] Audit gate/auth/shell/graph/source/render and provisioning options.
- [x] T002 [FR001-010] Clarify credentials, spec/plan/model/contracts/checklist/analysis.

## Implementation
- [x] T003 [FR002-006] Isolated admin chain/session/cookie/CSRF/Origin/rate limit, V20/audit.
- [x] T004 [FR004] Encrypted TOTP/enrollment/replay defense, one-use recovery, rotation.
- [x] T005 [FR007] Privileged Owner command/secure script/local MFA key, promote/reset tests.
- [x] T006 [FR001,006,008-009] Real auth/MFA/recovery/protected dashboard/sessions/logout/proxy; demo isolated.

## Acceptance
- [x] T007 [FR002-007,010] Unit/security and real DB HTTP role/CSRF/expiry/OTP/recovery/revocation tests.
- [x] T008 [FR001,008-010] Browser1440/390 login/setup/recovery/reload/logout, error states, keyboard/axe/render.
- [x] T009 [FR007,010] Provision authorized fake local account and start actual app, safe use instructions.
- [x] T010 [FR009-010] Full regression/build/artifact/integrity, graph refresh, report/convergence.

## Follow-up: preserve the designed workspace

- [x] T011 [FR001,008-009] Extract the incumbent presentational shell; restore eight-section navigation/header/mobile/theme and real overview/security within it.
- [x] T012 [FR002,008-009] Preserve all original design pages in explicit authenticated DEV-only lazy preview; return to real mode and real logout; production excludes demo.
- [x] T013 [FR001-010] Browser1440/390 real workspace and full design preview, auth gates/errors/logout, live API integration and production artifact guard.
- [x] T014 [FR010] Update usage/design/report, regression build/integrity, graph extract/export and convergence for this follow-up.

## Follow-up: remove the design-preview mode

- [x] T015 [FR001,008-009] Remove design-preview controls/loading/state and entry; preserve the real Liquid Glass workspace.
- [x] T016 [FR008-010] Verify DEV desktop/mobile and auth regression, lint/build/artifact guard; align current docs and refresh graph.
