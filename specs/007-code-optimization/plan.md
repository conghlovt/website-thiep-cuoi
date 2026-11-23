# Implementation Plan: Application code optimization
Date: 2026-11-16 | Spec: [spec.md](spec.md)

## Summary
Separate catalog navigation from preview rendering; lazy-load the demo modal. Keep catalog thumbnails independent of the full image registry. Make local catalog filtering synchronous and memoized. Throttle redundant progress notifications without reducing scroll/reveal cadence. Bound backend fallback queries and close upload resources. Index crop references once in source tooling.

## Technical Context
TypeScript/React/Vite frontend; Java25/Spring Boot3.5/Maven backend; Python/Pillow source scripts. Existing versions remain unchanged. PostgreSQL interfaces retain their contracts. Validation uses existing Chrome CDP harness, Node assertions, Maven/JUnit/Mockito and Python source checks. Windows is the development platform; browser build remains portable. Baseline entry JS1762096bytes; homepage target is at least50% reduction. Source originals, uploads, DB and archives are preserved.

## Constitution Check
The constitution is an unfilled template, so no invented gates apply. Existing FE/BE boundaries remain. Post-design check passes: no migration or public response schema change.

## Project Structure
Application: THIEP_CUOI_ONL/frontend/src/{app/router,components/common,services,pages,features/invitation}; backend/src/{main,test}/java/vn/thiepcuoi. Source pipeline: scripts/build-clean-image-manifest.py and restore-original-image-manifest.py. Regression checks: THIEP_CUOI_ONL/tests/layout-qa. Evidence and audit: specs/007-code-optimization.

## Phases
0. Baseline and bounded FE/BE research.
1. Record contracts and data invariants.
2. Implement independent FE, BE and tooling optimizations from tasks.md.
3. Compare production bundle/network, run regressions and backend tests, then converge.

## Risks and Mitigations
Lazy preview shows a short accessible loading state. Catalog parity checks cover all current image URLs and filter sorts. Progress callbacks retain exact100 at completion. Backend fallback order is explicitly deterministic. Database-dependent SQL tuning/pagination is documented separately, since changing array response contracts would require a distinct feature.
