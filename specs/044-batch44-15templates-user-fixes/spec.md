# Specification: Batch 44 — CineLove 15-Template Fixes & Motion Choreography

**Feature Branch**: `044-batch44-15templates-user-fixes`
**Status**: Completed

## Target Templates (15 Reported Templates)
- `CL-132` (`thiep-cuoi-132`): Duplicate `"love"` label fix (`"love"` + `"you"`).
- `CL-137` (`thiep-cuoi-137`): Smooth curated editorial scroll choreography replacing harsh jumps.
- `CL-124` (`thiep-cuoi-124`): Separate `"Tình yêu của chúng ta"` labels from overlapping 5 orange dots.
- `CL-134` (`thiep-cuoi-134`): Align vertical countdown `Pgy9eq3lmZ` alongside photo `ArTI4Z_FWX`.
- `CL-152` (`thiep-cuoi-152`): Varied editorial scroll motion choreography + gentle crest accent.
- `CL-153` (`thiep-cuoi-153`): Replace heavy inline SVG crop with native JPG + lock guestbook photo against flicker.
- `CL-162` (`thiep-cuoi-162`): High-contrast crisp typography (`Quicksand`/`Be Vietnam Pro`) & `"Lời Ngỏ"` spacing.
- `CL-178` (`thiep-tat-nien-6`): Hydrate empty RSVP trigger `y4bk20Makr` into full inline ivory-gold RSVP card.
- `CL-185` (`thiep-tot-nghiep-8`): Hydrate empty RSVP trigger `-wiNrnqaq7` into full inline mauve-blush RSVP card.
- `CL-156` (`thiep-sinh-nhat-05`): Hide missing broken bottom asset `13d2RG4qpR`, clip `NOagBG_qTq`, trim blank footer (`6790px`).
- `CL-188` (`thiep-valentine-1`): Upgrade spindly fonts, align envelope quote & polaroid captions, expand letter & separate signature.
- `CL-179` (`thiep-tot-nghiep-1`): Upgrade hairline fonts, darken pale blues/grays, add scrim behind white `TIMELINE` text on `rdwH3DARSn`.
- `CL-176` (`thiep-tat-nien-4`): Hydrate YouTube `0VPq-PiT9E` embed iframe (`A-7t7DrKHsc`), lock static reveal, tighten timeline cadence.
- `CL-177` (`thiep-tat-nien-5`): Replace `"YOUR LOGO"` image `otbybJR1Kj` with gold-on-crimson metallic emblem.
- `CL-174` (`thiep-tat-nien-2`): Hide `"logo"` text `YfWNH1LWqm`, mount gold emblem in circular crest `T3MgIvqrTz`, add full scroll animation choreography across 51 nodes.

## Acceptance Criteria
1. All fixes work identically in embedded React viewer (`/preview/cl-<slug>`) and `.toString()` standalone HTML (`/legacy/cinelove/cinelove.me/template/<slug>/preview.html?open=true`).
2. `[data-cl-dirty]` edits from user customization are respected.
3. Zero `pageerror`s, `oxlint`, `tsc -b`, and `vite build` pass cleanly; Chrome visual checks pass at `390×844` and `1280×800`.
