# Tasks: Compact account and real social authentication

## Setup and foundations
- [x] T001 Read constitution, Impeccable/Graphify context and source; capture baseline.
- [x] T002 Audit auth/config truth without disclosing secrets; define safe callback/exchange contract.
- [x] T003 Specify feature, plan and external credential dependency; ask only essential missing setup.

## User story 1 — Mobile menu
- [x] T004 [P] Add scoped compact auth header/menu, alternate auth action, current state and keyboard dismissal.

## User story 2 — Compact forms
- [x] T005 [P] Compact login/register layout without tall mobile hero/promotional blocks; preserve validation/session/consent.
- [x] T006 Add provider status and callback/exchange frontend with clear pending/unavailable/error states.

## User story 3 — Real OAuth
- [x] T007 [P] Backend conditional Google/Facebook OAuth clients and isolated session chain.
- [x] T008 [P] Stable provider identity persistence, validated profile and safe no-auto-link behavior.
- [x] T009 [P] Pending60s single-use session exchange with exact Origin, controlled fixed redirects/errors.
- [x] T010 Backend security/auth tests, example environment and console callback setup docs.

## Polish and verification
- [x] T011 Browser review all required widths and states, email regression, frontend/backend integration checks.
- [x] T012 Independent security/visual review, TypeScript/build/lint/backend tests; resolve material issues.
- [x] T013 Update scoped design/docs, Graphify and verified local preview/screenshots/report.
- [ ] T014 External activation after delivery: live Google/Facebook with owner credentials/allowlists. User explicitly chose preparation + instructions without keys; this is excluded from the current completion claim.

Dependencies: T004/T005/T007 can run independently; T006 follows agreed endpoint shape; T009 depends on identity and security; verification follows integration. T014 cannot be claimed from mock-provider tests.
