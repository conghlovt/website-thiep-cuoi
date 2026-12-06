# Tasks — cleanup

## Foundation
- [x] T001 Snapshot dirty source/status and fingerprints; record import/storage/integrity baseline.
- [x] T002 Confirm actual consumers for orphan candidates; approve only regenerable, contained cleanup entries.

## US1 — exact unused-file cleanup
- [x] T010 Audit web/admin/tooling/Java discovery and record retained source candidates.
- [x] T011 Delete verified closed QA profiles/Python caches with native PowerShell containment/reparse/active-process checks; report exact count/bytes.

## US2 — simpler maintained code
- [x] T020 Extract photo tray state into a focused component; keep markup, selection, dimensions and resolve private thumbnails consistently.
- [x] T021 Consolidate event visibility/publication validation into invitation domain and simplify RSVP orchestration without changing contract/messages.
- [x] T022 Remove redundant legacy-cover effect with a single opening phase and timer cleanup; preserve skipCover latch and1-second opening.

## US3 — verification and delivery
- [x] T030 Verify hover isolation/private thumbnails/legacy-cover transitions and rendered desktop/mobile against baseline.
- [x] T031 Run existing editor invariants, FE/admin build+lint, BE real DB tests/package and relevant browser flows.
- [x] T032 Recheck imports/fingerprints/integrity/diff, update Graphify, report deleted/retained files and limits.

Dependencies: T001→T002/T010→T020–22→T030/T031→T011→T032. Independent read-only audits/builds may run together. No UI redesign, DB cleanup or push/deploy.

Evidence and pre-existing limitations: [Vietnamese delivery report](report.vi.md). Browser tests use actual QA API/media, separate from the unchanged public schema. Integrity's five pre-existing failures and Graphify's partial TSX extraction are recorded, not marked fixed.
