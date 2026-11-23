# Verification results

Date 2026-11-16.

| Check | Result | Evidence |
|---|---|---|
| Original archive decode and complete supplemental equality | 188 passed, 12,479 nodes | source-audit.json |
| Graph, props, local resources and component catalog | Passed, 22 types | source-verification.json |
| Repeated generation | 190 JSON files unchanged | deterministic-import.json |
| Browser source catalog | 188 passed | catalog-browser-results.json |
| Saved override preservation and undo | Passed across catalog | catalog-browser-results.json |
| Audio and video metadata | 49 passed | playable-media-results.json |
| Legacy initialization, early cancellation and cleanup | Passed, 126 nodes | legacy-fallback-results.json |
| Reduced-motion preference | Passed | reduced-motion-results.json |
| Existing CineLove regression | Passed, 188 templates and 12,271 keys, editor and guest fixtures | verify-cinelove-regressions.js output |
| C42 closing Thank you | Passed at 390/768/1280 | feature005/footer-results.json |
| C42 font and text visibility | Passed at 360/390/430/768/1280 | feature003/evidence/c42/development-typography-results.json |
| C63 real opening button, replay and inner scroll | Passed | verify-c63-opening.cjs output |
| Production build | Passed | production-verification.json |
| Prepared production templates | 188 JSON payloads match normalized files | production-verification.json |
| Source media presence in production | All mapped local resources present | production-verification.json |
| Full legacy catalog on initial page | Deferred to legacy documents | production-verification.json |
| Workspace checksums/catalog consistency | Passed, six historical archives, 277 demos | verify-workspace.py output |
| Lint | Exit0, existing React/editor warnings | npm run lint output |

Browser catalog success covers source identity, text, canvas dimensions, configured motion, opening/replay, scrolling, saved edits and decodability of mapped local images. Source gaps are explicitly tracked in source-gaps.json. Eight missing original uploads and six font families require original resources for exact visual recovery. Source-C16 zero crop is normalized to its full original image. Archived same-ID image variants and earlier recovery records retain provenance.

The normalized renderer reuses original widget markup/CSS and applies recovered data before existing saved overrides. Specialized components retain their existing DOM adapters. Backend persistence and schema use the existing project implementation.
