# Specification: Batch 39 — 24 CineLove Templates & Shared Runtime Convergence

**Feature Branch**: `039-batch39-24templates-convergence`
**Status**: In Progress

## Target Templates (24)
- **14 Wedding Templates**: `CL-124` (`thiep-cuoi-124`), `CL-129` (`thiep-cuoi-129`), `CL-130` (`thiep-cuoi-130`), `CL-131` (`thiep-cuoi-131`), `CL-134` (`thiep-cuoi-134`), `CL-135` (`thiep-cuoi-135`), `CL-138` (`thiep-cuoi-138`), `CL-141` (`thiep-cuoi-141`), `CL-142` (`thiep-cuoi-142`), `CL-145` (`thiep-cuoi-145`), `CL-152` (`thiep-cuoi-152`), `CL-153` (`thiep-cuoi-153`), `CL-161` (`thiep-cuoi-161`), `CL-162` (`thiep-cuoi-162`).
- **10 Event / Birthday / Graduation / Mid-Autumn / Valentine Templates**: `CL-113` (`thiep-sinh-nhat-01`), `CL-156` (`thiep-sinh-nhat-05`), `CL-166` (`thiep-sinh-nhat-06`), `CL-170` (`thiep-sinh-nhat-10`), `CL-178` (`thiep-tat-nien-6`), `CL-179` (`thiep-tot-nghiep-1`), `CL-185` (`thiep-tot-nghiep-8`), `CL-186` (`thiep-trung-thu-1`), `CL-187` (`thiep-trung-thu-2`), `CL-188` (`thiep-valentine-1`).

## Baseline Audit Findings
1. **Watermarked / Branded Image Assets (3 sources)**:
   - `CL-131` (`136e48e0-394f-41a8-8f6d-9c1617aad972.jpg`): 3 diagonal `cinelove.me` watermarks across couple portrait; clean `inpainted/1591f6a6ba04541c1922c8aa.webp` donor + localized speck cleanup available.
   - `CL-156` (`97068ebf-434e-47a0-8402-aed693290396.png`): diagonal `cinelove.me` marks across balloon, numeral `1`, and bear paws while preserving RGBA transparency; clean `long_thumbnail` donor available.
   - `CL-124` thumbnail (`09bc99ee-784d-49cb-9d92-8f0def90e3b5.webp`): contains `"Khách sạn CineLove"` brand text in flat olive-green thumbnail backdrop.
2. **Shared Runtime**:
   - `templateDomSync.ts`: `detectTemplateSlugFromDoc` only matches `thiep-cuoi-\d+|mau-den-trang`, skipping all 10 non-wedding slugs (`thiep-sinh-nhat-*`, `thiep-tat-nien-*`, `thiep-tot-nghiep-*`, `thiep-trung-thu-*`, `thiep-valentine-*`).
3. **Per-Template Layout, Typography, Calendar, Countdown & Theme Contrast**:
   - `T2..CN` weekday headers missing on `template-three` calendars (`CL-131`, `CL-138`, `CL-141`, `CL-152`, `CL-170`).
   - Horizontal text overflows (`ovX`) & overlapping/duplicate text nodes (`CL-113`, `CL-124`, `CL-129`, `CL-130`, `CL-134`, `CL-142`, `CL-152`, `CL-153`, `CL-186`, `CL-187`, `CL-188`).
   - Unstyled/low-contrast countdowns & typo `'Cowntdown'` (`CL-129`, `CL-142`, `CL-145`, `CL-188`), multi-`&nbsp;` runs (`CL-152`, `CL-156`), brand credit nodes (`CL-162`, `CL-186`, `CL-187`), pale pink text (`CL-166`), and washed-out white/gold festival copy on white `#ffffff` canvas in `CL-186` & `CL-187`.
   - Motion choreography depth ordering missing across all 24 slugs in `templateLayoutCorrections.ts`.

## Acceptance Criteria
- Zero `cinelove.me` photo watermarks and zero brand leaks across all 24 templates + catalog thumbnails; `restored/` untouched.
- Covers open cleanly on click/touch/keyboard (`CL-124`, `CL-134`, `CL-138`, `CL-141`, `CL-145`, `CL-161`).
- Depth-ordered Motion Choreography (`Layer 0 -> 1 -> 2 -> 3`) across all 24 templates with `hiddenAfterScroll === 0`.
- Zero `ovX`, zero `nbsp` gaps, readable contrast on calendars/countdowns/footers/festival cards, dual-QR modal on `CL-141`, working RSVP demo guard.
- Pass `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`, and full Chrome production verification (`390×844` & `1280×800`).
