# Implementation Plan: Batch 28 Follow-up Convergence

1. **Image Repairs & Pipeline (`CL-011`)**:
   - Use `image-generator` to cleanly remove the diagonal `cinelove.me` watermark from `e28b3d7090e87845b7e95e89.webp` (passing `9c2063fa` / `e28b3d70`), composite strictly within a local polygon/bounding mask so outside pixels differ by `0`, save as `/legacy/cinelove/repaired/e28b3d7090e87845b7e95e89-v2.webp`, and visually inspect.
   - Clean faint crimson-wall ghost smears in `5ae1ecce8e410179f907b7e3-v2.webp`, `932d788a74a039a92e600378-v2.webp`, `e707e45ec9cde131cf3b207f.webp`, and `132fe766f7a046701fcc777a.webp` via localized backdrop texture smoothing (`-v2`/`-v3`) with `0` outside-mask delta, visually inspect.
   - Record all accepted outputs in `specs/030-batch28-followups-convergence/reviewed-batch30-assets.json`, register in `templateImagePolicy.json`, and run `build-clean-image-manifest.py` + `import-cinelove-source.py`.

2. **Curtain Assets, Presentation & Post-Click Entrance Choreography (`CL-110`, `CL-060`, `CL-023`)**:
   - **`legacyTemplatePreparation.ts`**: Rewrite `https://(?:assets|img|cdn).cinelove.me/assets/opening-effects/...` URLs (including HTML-escaped `&quot;` inside CSS custom properties `--b`/`--c`) to local `/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/...`. Also rewrite CSS vars dynamically in `sourceOpening.ts` if needed.
   - **`archivedTemplateRepairs.ts`** (zero external imports): Add `applyOpeningCurtainEmblem` to render a harmonized centerpiece crest/label (`"Thiệp Mời Cưới"`, couple names when available, `"Chạm để mở thiệp"` pulsing CTA) on plain curtains (`curtain-blue`, `curtain-pink`, `curtain-yellow`) without affecting `curtain-red`'s native Song Hỷ emblem; add `applyC08Presentation(doc, slug)` for `thiep-cuoi-8` layout/readability repairs. Call both cleanly from `templateDomSync.ts` / `legacyTemplatePreparation.ts`.
   - **`sourceOpening.ts`**: Toggle `.card-opening-container.o` with snappy ~1.1s parting motion so both left/right panels clearly separate instead of fading while still `4s` stalled; dispatch `cl:cover-open` / `cl:cover-close` events to synchronize entrance reveal timing.
   - **`animationEngine.ts`**:
     - Defer reveal behind active closed fullscreen covers (`hasClosedFullscreenCover(doc)`) until `'cl:cover-open'` arrives, and re-arm on `'cl:cover-close'`.
     - For `CL-060` (`thiep-cuoi-60`) / closed-cover hero nodes whose source omitted transitions or used `>0.85s` delays, choreograph crisp hero fades/slides right after opening click.
     - For templates where `0` nodes have source transitions/continuous animations (`CL-023`), assign subtle position/type-aware entrance reveals (`scale-in` photos, `slide-up`/`fade-in` text/cards) honoring reduced motion and editor mode.

3. **`CL-008` Typography & Overlap Repairs (`archivedTemplateRepairs.ts`)**:
   - Hide obscured duplicate/stub nodes and behind-form mockup shapes (`uNsbRSIVMs`, `nBLw8LaZvG`, `4epIi9bDSU`, `0ADGls6QqG`, `FHZWNW8_B1`, `9HJzXw4Hym`, `vGLx1ZNIiH`, `gtW4UQxtjJ`, `3NI4KTNbma`, `5NlxvTmXX4`, `5ixtxEtlBG`, `q85Crwttrr`).
   - Reposition/tighten overlapping verses (`fM12om4JsW`, `CLdIf6FiFK`, `JdY-4pCT-H`, `Dfcaigpj4c`) cleanly clear of neighboring photos.
   - Replace muddy `0 0 10px rgba(0,0,0,0.5)` halo shadows and improve contrast/legibility on paper (`#6a1a1a` / `#561616` for dark ink and paper-bound boxes `QWDKQJT-dp`, `FRppO_ofLD`) and tight shadows on crimson cards.

4. **`CL-028` Thumbnail Resilience & Search (`TemplateCard.tsx`, `catalogService.ts`, `fullTemplateCatalog.json` verify)**:
   - Ensure catalog search indexes `cl28` (no hyphen/zero), keep `TemplateCard.tsx` image resilient with fallback `onError` to original `/legacy/...` if needed, and verify `dist/` serving of `b208f443625cae6c533eb6b8.webp` across all pages & viewports.

5. **Build, Real Chrome QA & Cleanup**:
   - Run `npx oxlint`, `npx tsc -b`, `npx vite build`.
   - Execute `verify-batch30.cjs` in real headless Chrome (`390×844` & `1280×800`, `https://*` aborted) and inspect screenshots via `read_file`.
   - Remove temporary verification scripts (`specs/029-.../inspect-6-bugs.cjs`, `scratch/`) and check `Remaining QA processes: 0`.
