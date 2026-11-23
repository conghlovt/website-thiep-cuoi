# Implementation Plan: C02 Preview Convergence

1. Repair the 3 watermark-scarred C02 photos locally (`ecfe2ea7...-v2.webp`, `6f285b19...-v2.webp`, `c8d32820...-v2.webp`) with exact pixel preservation outside watermark masks (`outsideRegionExact: true`), save `c02-v2-review.jpg`, register `reviewed-c02-assets.json` in `templateImagePolicy.json`, and rebuild clean manifest + source configs.
2. Update shared `installArchivedInteractions(doc)` (`archivedTemplateRepairs.ts`) to remove `<style>` and set `shape.style.fill` on fetched inline `MaterialBox` SVGs (`FH5miMTtwn`) and scrub residual visible `Cinelove` placeholder venue strings (`vqZ6IVuMYl`).
3. Run `oxlint`, `tsc -b && vite build`, static checks, dedicated `verify-c02.cjs` (`390px` & `1280px` Video demo + Detail modal), and the 7-suite `run_production_suite.cjs`.
4. Visually inspect all C02 screenshots & comparison sheet, verify zero lingering processes, and complete report.
