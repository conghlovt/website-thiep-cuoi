# Specification: Batch 38 — 23 CineLove Templates & Shared Runtime Convergence

**Feature Branch**: `038-batch38-23templates-convergence`
**Status**: In Progress

## Target Templates (23)
`CL-139`, `CL-122`, `CL-127`, `CL-140`, `CL-144`, `CL-149`, `CL-151`, `CL-158`, `CL-045` (`mau-den-trang`), `CL-116`, `CL-119`, `CL-120`, `CL-125`, `CL-126`, `CL-132`, `CL-133`, `CL-137`, `CL-143`, `CL-146`, `CL-150`, `CL-159`, `CL-115`, `CL-118`.

## Baseline Audit Findings
1. **Watermarked Restored Photos (4 references / 3 unique sources)**:
   - `CL-139` (`feae69a1-5502-4bf9-a707-d78ae8d74261.jpg`) & `CL-149` (`930b2966-2194-444b-b340-c307e367d995.jpg`): diagonal `cinelove.me` watermarks across groom hair/glasses, sleeve, and skirt; clean unwatermarked donor pixels available in `long_thumbnail`.
   - `CL-140` (`220dd505-6695-4bbb-bf7b-247e8e6da700.jpg`): diagonal `cinelove.me` watermarks on tree, bride shoulder/veil, and grass; clean unwatermarked donor pixels available in `long_thumbnail`.
   - `CL-151` (`17bb9b50-da6a-4f28-91b8-8b421005e0fe.jpg`): diagonal `cinelove.me` watermarks on upper-left wall, bride neckline, and skirt; clean donor pixels available in `long_thumbnail`.
2. **Shared Runtime Issues**:
   - `animationEngine.ts`: `atEnd` bottom-of-page tolerance (`-2px`) misses end-of-scroll when CSS `zoom` is active or when window scroll is used, leaving final-screen nodes stuck at `opacity: 0`.
   - `templateDomSync.ts`: `detectTemplateSlugFromDoc` misses non-numeric slug `mau-den-trang` (`CL-045`).
   - `archivedTemplateRepairs.ts`: `PluginQrBox` nodes with empty `qrBankAccounts` (`CL-045`, `CL-122`, `CL-127`, `CL-146`, `CL-159`) have no fallback QR modal handler; `thiep-cuoi-127` sliding door cover uses dark `seal-02.png` and low-contrast `#9B2A2A` tap hint on `#6B1C23` doors and references remote `textures/` URLs.
3. **Per-Template Layout, Typography, Calendar, Countdown & Motion Issues**:
   - Missing `T2..CN` weekday headers on 11 `template-three` calendars (`CL-045`, `119`, `122`, `133`, `144`, `146`, `149`, `150`, `151`, `158`, plus manual weekday alignment + dark backdrop on `CL-127`).
   - Bare or invisible countdown widgets (`CL-120` `fontSize: 0`, `CL-149` white-on-white, `CL-150` white-on-white, `CL-115`, `CL-116`, `CL-118`, `CL-143`, and off-center `CL-127`).
   - Text-on-text overlaps, text occluded behind photos (`CL-045`, `120`, `125`, `137`, `150`, `151`), `PluginForm` invisible top padding overlapping prompts above it (`CL-115`, `118`, `119`, `127`, `133`, `139`, `146`, `158`), horizontal text overflows (`CL-045`, `122`, `127`, `132`, `140`, `143`, `150`), faint white footer thank-you copy over bright gowns, scrubbed `'Grand Palace'` placeholder in `CL-119`, and motion choreography layer-ordering violations across all 23 templates.

## Acceptance Criteria
- Zero `cinelove.me` photo watermarks and zero brand leaks across all 23 templates; all repaired images registered via `reviewed-batch38-assets.json` -> `templateImagePolicy.json` -> `build-clean-image-manifest.py` + `import-cinelove-source.py` without touching immutable `restored/` files.
- Opening covers work via click and keyboard; `CL-127` cover seal and tap hint are clearly visible.
- Depth-ordered Motion Choreography (`Layer 0 -> Layer 1 -> Layer 2 -> Layer 3`) applied to all 23 templates; zero stuck unrevealed nodes on normal scroll to bottom.
- Zero critical text-on-text, text-under-photo, or horizontal overflow defects verified via `getBoundingClientRect()` and visual screenshot inspection on both `390×844` mobile and `1280×800` desktop builds.
- Static checks (`verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`) pass cleanly.
