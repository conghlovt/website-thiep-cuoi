# Implementation Plan: Editor V2
**Branch**: feat/lovea-editor-v2-20261205 | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)
## Summary
Incrementally upgrade the existing iframe/DOM editor. Phase1 closes unauthorized access and separates authoritative draft/public snapshots; later phases build typed document/manifests/history/media and guided workflows on that contract.
## Technical Context
React19/TypeScript7/Vite8 in fe/web; Java27/Spring Boot4.0.10/JPA/Flyway in be; PostgreSQL, localStorage and existing upload filesystem. Testing uses current CDP helpers, Maven/JUnit/Mockito, isolated local API/database QA and full-catalog regression. Do not claim FPS/latency without measurements. Scope is every active catalog template and AC001-020, not only representative samples.
## Constitution Check
Pass: domain-local changes, operational accessibility, explicit FE/BE contracts, build/visual/integrity gates, no unrequested dependency or destructive migration. Public/admin/auth unrelated flows retain their contract. Re-evaluated after design: additive schema, legacy snapshot preservation and source backup satisfy integrity; publication/access gates are intentional behavior fixes.
## Project Structure
Retain features/cinelove-editor; extract core document/history/manifest/validation/event helpers there rather than create a parallel renderer. Keep invitation domain/controller/service/DTOs in be. Add migrations after V11, focused tests and artifacts under this feature.
## Phase gates
1. P0 ownership, draft/published revisions, validation/slug and safe restore/switch. Gate: security + snapshot + conflict tests.
2. Manifest, SSOT, history, scoped persistence and owned media. Gate: binding/history/media/migration tests.
3. Guided/advanced, all supported modules, responsive/preview. Gate: functional/browser and template identity tests.
4. Guest tokens, version access, multi-device/performance/accessibility. Gate: API/integration/measured results.
5. All26 TC and per-template six-state visual/animation/security regression, documentation and open-issues reconciliation.
## Rollback
Preserve pre-V2 source zip and existing uncommitted changes. Additive columns only; never remove legacy editor_data or existing uploads. Code rollback must not re-enable unsafe production mutation routes. No production deployment/push.
