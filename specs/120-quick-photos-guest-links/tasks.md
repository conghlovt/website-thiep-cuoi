# Tasks: Quick photos and guest links

## Foundation
- [x] T001 Audit existing photo, guest, snapshot/ownership dependencies via graph+source.
- [x] T002 Specify user choice CSV, design model/API/regression/rollback and consistency review.

## Implementation
- [x] T003 [US1] [FR001-003] Add reviewed quick-photo mapping/batch upload + image-only one-history patch preserving crop/motion/stale scope (lovea-editor).
- [x] T004 [US2] [FR004-006] Add guest bulk preview/atomic commit validation/duplicate skip/locking and existing CRUD extensions (be/guest).
- [x] T005 [US3] [FR008-009] V19 timestamps, revoked/public+RSVP validation and atomic open counts; preserve original guest/RSVP.
- [x] T006 [US2] [FR005-007] CSV template/parser/preview/import/export and loading/errors; real guest service UI.
- [x] T007 [US3] [FR004,007,010] Published-slug link copy/export, edit/sent/revoke/regenerate and publish-success CTA.

## Acceptance
- [x] T008 [FR009] Unit/security tests for patch/CSV/server ownership/invalid bulk/replay/token invariants.
- [x] T009 [FR003,009] Isolated migration+HTTP database flow: real image upload/save/reload/publish, guest import/manual/link/RSVP/revoke/cross-account.
- [x] T010 [FR010] Browser1440/390 full interactions/file preview/errors/keyboard/render and mechanical design checks.
- [x] T011 [FR009-010] Full backend verify, web build/lint, integrity, graph refresh, convergence and user instructions/report.
