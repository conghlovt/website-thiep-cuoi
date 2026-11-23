# Implementation Plan: C47 Preview Convergence

1. Repair the 3 watermark-damaged C47 couple face photos via localized `image-generator` patches + strict mask compositing (`outsideRegionExact: true`).
2. Register `specs/023-c47-preview-convergence/reviewed-c47-assets.json` in `templateImagePolicy.json` and rebuild clean image manifest + source configs.
3. Hydrate empty `MaterialBox` (`materialType: "svg"`) vector/shape nodes inside shared `archivedTemplateRepairs.ts` (`installArchivedInteractions`) so dark burgundy cards, button pills, calendar header banners, and dividers render cleanly offline in both standalone and embedded viewers (updating `applyC42Presentation` to use `replaceChildren(svg)`).
4. Run `oxlint`, `tsc -b && vite build`, static checks, dedicated `verify-c47.cjs` (390px & 1280px Video demo + Detail modal), and the 7-suite production regression (`run_production_suite.cjs`).
5. Visually inspect all generated C47 & repair comparison screenshots, confirm zero background test processes, and report results.
