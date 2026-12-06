# Tasks: Unified Lovea brand

## Foundation
- [x] T001 Capture source/HTML/manifest/migration baseline and private DB backup before apply in specs/116-unified-lovea-brand.
- [x] T002 Inspect Graphify, existing UI, source/engine/storage contracts and record design decisions in plan.md/research.md.

## US1 — current brand
- [x] T010 [US1] Migrate admin seed/store/settings/logo/meta to Lovea in fe/admin; preserve configured contacts and records.
- [x] T011 [US1] Update current PRODUCT/DESIGN/governance/docs; inventory visible branding and required provenance exceptions.

## US2 — canonical code/source
- [x] T020 [P] [US2] Rename web editor/preview modules and all consumers in fe/web/src; centralize brand identity aliases.
- [x] T021 [US2] Unify catalog source metadata and builder input to LOVEA, add canonical demo namespace in tooling with legacy alias/integrity resolution.

## US3 — data compatibility
- [x] T030 [P] [US3] Add source/engine adapters and V17 in be; keep old migrations/document bytes.
- [x] T031 [US3] Add tests for old/new engine/source validation, admin storage migration and URL alias security.
- [x] T032 [US3] Validate actual QA old/new save/publish/history, apply migration after backup, compare protected records.

## Verification
- [x] T040 Build/lint web+admin, full BE tests, catalog/integrity and image/source fingerprints.
- [x] T041 Inspect real desktop/mobile renders and opening/preview behavior; report legacy exceptions and local/published status.
- [x] T042 Refresh Graphify exact app scope and export HTML; reconcile completed tasks.

Dependencies: T001/T002 → T010/T020/T030 in parallel by separate file ownership → T021/T031 → T032/T040/T041 → T042. No automatic commit/push or production deployment implied by this rebrand request.

## Follow-up: user-visible brand audit
- [x] T050 Inspect actual public/account/editor renders at 1440/768/390 and all 157 standalone previews; retain pre-fix evidence.
- [x] T051 Fix fallback favicon and provider placeholders in source defaults without rewriting source data or editor-owned text.
- [x] T052 Verify default/dirty text boundaries in a real DOM, recheck affected surfaces and all 157 previews, build/lint/integrity, refresh Graphify and report remaining historical/external limits.
