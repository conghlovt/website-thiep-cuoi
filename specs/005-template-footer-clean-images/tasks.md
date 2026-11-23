# Tasks
- [x] T001 [US1] Inspect C42 source/runtime and identify end-of-scroll reveal boundary mismatch.
- [x] T002 [US1] Clamp to exact bottom and flush reveals before cleanup in templateDomSync.ts.
- [x] T003 [US1] Add and run focused automatic footer visibility regression.
- [x] T004 [US2] Record user authorization and AI-per-image preference; inventory source references and local candidate images.
- [x] T005 [US2] Detect watermark-bearing local images and retouch each through authorized local AI inpainting, preserving originals and recording metadata.
- [x] T006 [US2] Resolve cleaned images consistently in HTML, DOM and catalog, preserving cropped variants.
- [x] T007 [US2] Identify all unavailable remote originals and produce a traceable remaining-work queue.
- [x] T008 Run build, existing regression checks and final visual review; record actual results.

Dependencies: T001 -> T002 -> T003. T004 -> T005 -> T006; T007 independent of footer. Browser suites run sequentially.

Current scope update: exact CDN source recovery restored2486/2489 original assets. User asks to fill missing images while preserving the original template. Shared registry supports restored originals and reviewed AI outputs. The user authorized local AI inpainting through Python for the full library. The primary audit covers2427 unique input hashes;961 small inputs receive an additional enlarged/contrast-enhanced OCR pass. Source recovery/fallback details are in image-source-recoveries.json.

Validation update: the prior build and existing suites pass; focused footer test additionally decodes16 original/cleaned C42 image views at all3 widths. Final bulk publication and post-publication validation passed. Three failed URLs have rendering recoveries/fallbacks, including a same-album substitute for the deleted C63 photograph.

User decision: local AI inpainting through Python is explicitly authorized for the entire recovered library. T005 now uses masked LaMa inference, exact outside-mask/alpha preservation, deduplication, residual OCR and visual review.

- [x] T009 Fix CineLove C63 song-hy opening cover: dismiss/restore slr-root, bind its open button, and support prepared HTML opening handler. Focused browser regression covers actual button opening, replay and scrolling to inner content; production build passed.

## Original image restoration (2026-11-16)

User reported facial damage in the C1/C44 mountain photograph and requested restoration of all images. Previous OCR and outside-mask pixel checks did not establish visual fidelity inside the masks. This request supersedes watermark removal for the current library.

- [x] T010 Restore original-image registries and archive aliases from checksum-verified originals; retain retouched alternatives separately.
- [x] T011 Persist original-image publication policy so regenerating manifests cannot reactivate retouched images.
- [x] T012 Regenerate all188 source configurations; verify original hashes, image URL/crop resolution, absence of active retouched references and frontend production build.
