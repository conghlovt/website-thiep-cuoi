# Implementation Plan: Codebase cleanup

## Technical Context
Existing React 19 / TypeScript 7 / Vite 8 web/admin, Spring Boot 4 / Java 27 API, Windows PowerShell. No new production dependency.

## Constitution Check
Keep feature/domain ownership, UI/accessibility, persistence contracts and local DB. Original archives and runtime assets remain protected. Broad audit does not authorize speculative API redesign. File removals are evidence-based and recoverable for source.

## Structure
Keep fe/web, fe/admin and be. Add a bounded legacy preparation cache under fe/web/tooling. Keep audit, benchmark, deletion manifests and removed-source archive in specs/111-codebase-cleanup. Root cleanup tooling uses explicit allowlist and absolute containment validation.

## Research / Selected Changes
1. AST parser (installed Rolldown/Oxc) found no parse errors or nonliteral dynamic imports in either FE. Web has 17 unreachable files; templateImagePolicy.json and retiredTemplateSlugs.json are tooling inputs and retained. Other 15 files have no executable consumers, confirmed by Graphify/repository references. Admin graph has no unreachable modules.
2. Four unused web runtime dependencies: @hookform/resolvers, @tanstack/react-query, react-hook-form, zod. Remove without changing retained package versions.
3. 37 project QA browser profiles occupy about 6.5 GiB. Select only closed isolated profiles with Local State + Default markers. Keep screenshots/reports, scratch code and restore snapshots. Python bytecode caches are reproducible.
4. Repeated legacy previews cost ~33–40 ms warm locally. Cache prepared HTML by raw/config signatures and filtered media availability, retaining all security checks, bounded by 16 entries/16 MiB. Build output preparation remains uncached and byte-identical.
5. Template identity lookup repeatedly allocates/scans static catalog. Preindex aliases while retaining first-catalog-match/source-filter semantics; compare all catalog aliases before/after and benchmark. Remove eager filtered allocation in autosave resolver only after regression tests.
6. Backend components have Spring/controller consumers; do not delete because no direct import from FE. Existing service streaming/transaction boundaries reviewed; no unmeasured DB/schema changes.

## Execution
Baseline build, prepared HTML hashes, lookup fixtures/benchmark and rendered geometry. Archive/remove 15 source files. Prune unused packages with scripts disabled and verify lock versions. Delete only validated cache allowlist, independently of source mutations. Implement bounded cache/index, run focused correctness and performance checks. Build/lint both FE, Maven test/package, save and browser regressions. Verify protected data/path boundaries, baseline integrity and Graphify refresh.

## Performance Claims
Report actual storage reclaimed, retained dependency versions, CSS/JS byte counts and per-operation timings. Distinguish warm cache speed from cold output cost; no promise that every file was removable or every runtime path faster.

## Rollback
Deleted source zip plus manifest hashes restores exact pre-cleanup bytes without resetting working tree. Browser caches are reproducible from QA runners. Source/config optimizations are scoped file diffs, backed up locally before edits. Do not reimport templates or alter DB.
