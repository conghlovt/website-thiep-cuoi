# Validation and scope

Current implementation,2026-11-14. Full-library local AI restoration is complete:2427 unique sources audited,961 small sources additionally checked with enlarged/contrast-enhanced OCR,1152 local outputs published, zero final residual OCR flags. status.json records final counts.

- Frontend production build: PASS. The full restored asset map is used during HTML preparation, with only per-template maps injected into iframes. It is not imported into the app initial JS bundle.
- Existing CineLove regression suite: PASS after all code changes,188 templates/12,271 animation keys, geometry38/42/61/81/100, scrolling, replay, lifecycle, editor/modal, local guest fixture.
- C42 loaded-font/typography suite: PASS at360/390/430/768/1280.
- New footer regression: PASS at390/768/1280; playback reaches exact bottom, final caption opacity1, text Thank you, progress100. Actual background gallery/crop images decode successfully in browser (16 unique image views).
- Clean image resolver checks: PASS for1284 registry entries; original asset hashes unchanged; supported aliases/CDN/archived URLs and known crop variants map correctly.
- Restored original checks: PASS for2486 cached assets, verifying SHA-256 of each public copy and resolution to a local URL.
- Workspace invariants: PASS, six canonical archive checksums,277 catalog demo paths, FE/BE catalogs equal.
- Lint: exits0 with15 existing React/editor warnings. Build retains existing large-chunk warnings.

## Remaining work
Superseded on2026-11-16: the user requested restoration of all originals after reporting facial damage. The watermark-removal publication described below is historical and is no longer active. See the restoration verification at the end of this document.
The user explicitly authorized local Python AI inpainting for the full library. Primary OCR, enhanced small-image OCR, masked LaMa restoration and independent output OCR have completed. Final publication includes1152 local outputs,1284 reviewed source/alias mappings and371 crop views. Original hashes, exact outside-mask RGBA values and original alpha are independently checked in pixel-verification.json.

Three source URLs failed after origin/CDN/format endpoint retries. C8's truncated original paper image was decoded and re-encoded. The housewarming background was reconstructed from this same template's cover, excluding cover text. C63's deleted Photo5 uses another existing photograph from the same template album; the missing original pose was not recovered. See image-source-recoveries.json for exact provenance.

Backend code/schema unchanged; no new BE validation was needed for this frontend/asset change. This run does not claim all restored-source watermarks have been removed.

## Final verification after full publication
- Production build passed after final registry generation.
- CineLove regression passed:188 templates,12271 animation keys, geometry, automatic scroll transitions, replay, lifecycle, editor and local guest fixture.
- C42 typography passed at360/390/430/768/1280; captions not obscured.
- Thank you footer passed at390/768/1280; exact bottom, opacity1, progress100,16 decoded image views.
- Clean-image resolver passed1284 entries and2486 exact restored originals.
- Independent pixel verification passed all1152 published outputs:0 changed pixels outside masks,0 changed alpha pixels,0 failures.
- All image AI/OCR/verification processes exited; assistant test server and headless test browser stopped. The pre-existing user development server remains available.

## Original image restoration — 2026-11-16

The C1/C44 mountain photograph confirmed damage inside the former wide watermark masks. OCR and outside-mask invariance did not establish inside-mask fidelity. The current publication policy is `originals`; watermark removal is disabled for manifest regeneration.

- Restored2486 exact CDN originals plus archived originals:2685 file-hash checks passed (includes duplicate source records).
- Published2622 source mappings and1575 aliases, including former retouched local URLs and crop views for saved editor documents. One removed resized envelope cache resolves to a crop of its full original.
- Both shared registries contain original/recovered image URLs; no retouched output is active. Retouched files and processing metadata are retained separately.
- Recovered887 absent source media files with three bounded download workers, including decorative resources and source thumbnails.
- Regenerated188 configurations:12479 nodes,6301 localized references; graph and source comparison checks passed.
- Image resolver checks passed4197 entries,2486 exact CDN originals and2685 recorded file hashes; no retouched references in source configurations.
- Browser checks: C1/C44 both load the original1052x708 mountain photo. C42 footer and17 decoded gallery images pass at390/768/1280; Thank you remains visible at exact bottom.
- Final production build and workspace archive/catalog verification passed. Build retains the pre-existing large-chunk warning.
- Eight uploaded source images (nine URLs) remain unavailable from the earlier archive/source import; this rollback does not recreate missing originals. The three documented source recoveries/fallbacks are retained.
