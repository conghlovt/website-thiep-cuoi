# Editor V2 — dependency ordered tasks

## Phase 0 — evidence and design
- [x] T001 Audit current FE/BE, preserve source and user request in specs/114-lovea-editor-v2.
- [x] T002 Resolve Spec Kit templates, constitution, spec, research, data model and API contract.
- [x] T003 Complete source inventory/reference evidence and baseline test results.

## Phase 1 — P0 ownership and version integrity (US1)
- [x] T010 Add negative access/unknown-ID tests in be/src/test/java/vn/thiepcuoi/invitation.
- [x] T011 Enforce authenticated invitation/media routes and principal; reject missing owner IDs.
- [x] T012 Add non-destructive draft/public revision/snapshot migration and entity fields.
- [x] T013 Implement owner draft save, optimistic conflict, validated atomic publish/unpublish and server slug.
- [x] T014 Update FE save/publish, remote restore and public view to authoritative server versions.
- [x] T015 Scope local drafts/backups by account, retain legacy recovery and prevent automatic guest adoption.
- [x] T016 Verify authenticated two-owner API/database and draft/public isolation before phase2.

## Phase 2 — document, binding, history and media (US2/US4)
- [x] T020 Build manifests/capabilities from real source for every active template and mark unresolved nodes.
- [x] T021 Normalize document/version adapters, bidirectional bindings and detach/relink.
- [x] T022 Add full transaction undo/redo, keyboard shortcuts, safe switch and complete restore.
- [x] T023 Implement owned/private media library, references and non-destructive Base64 migration.
- [x] T024 Add independent event linkage, lunar/calendar/countdown and common Google/ICS data.
- [x] T025 Test data/history/media/template invariants and migration compatibility.

## Phase 3 — guided and advanced UX (US3)
- [x] T030 Build resumable7-step navigation from capabilities over the same document.
- [x] T031 Extend supported couple/family/story, cover/motion/music/media controls without generic overrides.
- [x] T032 Complete tablet/guest/motion previews and safe sandbox utilities.
- [x] T033 Responsive bottom navigation/sheets, virtual keyboard, keyboard/focus, loading/validation/error states.
- [x] T034 Verify no iframe reset, data loss or original animation regression across modes.

## Phase 4 — extension and polish (US4/US5)
- [x] T040 Token-based guests, RSVP/wishes/settings, confirmed gift accounts and validation navigation.
- [x] T041 Cloud version recovery, conflict resolution and measured performance/memory/audio cleanup.
- [x] T042 Incrementally extract modules from editor/bridge and document interfaces.

## Phase 5 — acceptance evidence
- [x] T050 Run TC001-TC026 with security/API/database/browser evidence.
- [x] T051 Run six-state visual/animation regression per active template, count all pass/fail/blocked.
- [x] T052 Run FE/admin/BE builds, regression and workspace integrity, update Graphify.
- [x] T053 Complete requested17 handoff reports, remaining issues and rollback/run instructions.

Dependencies: phase0 → phase1 → phase2 → phase3 → phase4 → phase5. Within phase1, tests and DTO/migration planning can proceed independently; no later gate is marked passed from fixture-only evidence. Individual tasks may iterate on failures before advancing. All task marks represent implementation evidence, unlike the requirements quality checklist.

Phase1 evidence (05/12/2026): database-flow.log (isolated PostgreSQL, V11 legacy retained), browser-checks/version-flow.json (14/14 actual FE/API assertions). Working database and port8093 have not yet been migrated/restarted. Later media changes require a fresh gate run before final acceptance.

## Phase 6: Convergence

- [x] T060 [FR004/FR011; partial; HIGH] Complete event metadata (type/end time/description/order/visibility), compact controls, native-node visibility, shared Calendar/ICS end-time resolution and public RSVP filtering/validation. Preserve legacy event order and independent dates; verify DST and hidden-event behavior in FE/BE/browser.
- [x] T061 [SC002; partial; MEDIUM] Complete the photograph-based 157×6 render run, decode actual replacement photographs and inspect contact sheets; report unresolved source bindings separately from verified mappings.
- [x] T062 [SC001/SC006; partial; HIGH] Reconcile all26 acceptance scenarios and17 reports with actual final build/API/database/browser evidence, retaining unavailable physical-browser checks and baseline workspace failures as explicit limitations.
- [x] T063 [FR003/FR009; contradicts; HIGH] Fix the confirmed cover photograph reset on guest-only data updates. Verify uploaded private photograph across body/cover/Preview, guest personalization, reset and publication; capture settled preview frames in the final visual evidence.

Evidence06/12/2026: backend109/109 including opt-in real PostgreSQL integration; document54, bindings23, cloud19, guided25, media15, drop/QR18, split dates66, events UI17 (Chrome+Edge)/public policy13, cover private/reset12/published keyboard10,942 catalog states and157 Preview rechecks. Reports11–17 define the exact scope. T050/051 mark executed scenarios and reported results, not universal cross-browser/semantic acceptance:39 name-pair/5 date-only compatibility cases, physical-device gaps,16 dev long tasks and5 baseline integrity failures remain explicit in17. Source112/113 and public data retained; noV2 commit/push/deploy.
