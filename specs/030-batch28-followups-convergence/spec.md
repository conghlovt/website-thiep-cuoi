# Feature Specification: Batch 28 Follow-up Convergence (`CL-023`, `CL-008`, `CL-110`, `CL-060`, `CL-028`, `CL-011`)

**Feature Branch**: `030-batch28-followups-convergence`
**Created**: 2026-11-18
**Status**: In Progress

## Problem Statement

After Batch 28 QA, user testing flagged six concrete issues across six CineLove templates and shared preview/runtime layers:
1. **CL-023 (`thiep-cuoi-23`)**: Missing scroll/entrance motion inside the invitation (`58/58` nodes in source export have `effectEnabled: false, effectType: 'none'` and `continuousAnimation.type: 'none'`).
2. **CL-008 (`thiep-cuoi-8`)**: Genuine poem lines covered by adjacent photos (`fM12om4JsW`, `CLdIf6FiFK`, `JdY-4pCT-H`, `Dfcaigpj4c`), stray obscured text/form-stub boxes bleeding behind containers/photos (`uNsbRSIVMs`, `nBLw8LaZvG`, `4epIi9bDSU`, `0ADGls6QqG`, `FHZWNW8_B1`, `9HJzXw4Hym`, `vGLx1ZNIiH`, `gtW4UQxtjJ`, `3NI4KTNbma`, `5NlxvTmXX4`, `5ixtxEtlBG`, `q85Crwttrr`), and hard-to-read blurred halo typography (`text-shadow: 0 0 10px rgba(0,0,0,0.5)` on thin serif text + pale `#f7f4f4` text over tan parchment `QWDKQJT-dp`, `FRppO_ofLD`).
3. **CL-110 (`thiep-cuoi-tone-xanh`)**: When opening the modal preview, the curtain overlay renders as an external/plain pastel-blue rectangle ("chỉ có khung màu xanh không") lacking a local rewritten asset, emblem/crest, and "Chạm để mở thiệp" CTA; additionally, top hero entrance animations play behind the closed curtain before click, leaving zero post-click entrance effect.
4. **CL-060 (`thiep-cuoi-60`)**: Same root causes as `CL-110` for `curtain-pink` (unrewritten `--b`/`--c` URLs, plain blank pastel-pink panels without emblem/CTA, premature hero reveals before click, plus un-animated hero text/date nodes and sluggish >1.5s delays).
5. **CL-028 (`cl-thiep-cuoi-28`)**: Verify and harden card thumbnail visibility, fallback resilience, and search aliases (`CL-028` / `cl28`) on `/mau-thiep` and `/mau-thiep/cinelove` across mobile (`390px`) and desktop (`1280px`) viewports.
6. **CL-011 (`thiep-cuoi-11`)**: Residual diagonal white `cinelove.me` watermark remains on `inpainted/e28b3d7090e87845b7e95e89.webp` (`9c2063fa-6906-45cb-8a6a-1757665b758e.jfif`) across the veil and groom's ear/neck/cheek, plus faint backdrop ghost smears on `5ae1ecce8e410179f907b7e3-v2.webp`, `932d788a74a039a92e600378-v2.webp`, `e707e45ec9cde131cf3b207f.webp`, and `132fe766f7a046701fcc777a.webp`.

## Acceptance Criteria
- `CL-023`: Elements animate cleanly on open and scroll in Modal, Standalone, and Video Demo while preserving layout, palette, fonts, and `prefers-reduced-motion` support.
- `CL-008`: Zero covered poem characters; all obscured duplicate/form-stub boxes hidden; crisp readable typography across all cream, beige, and crimson bands.
- `CL-110` & `CL-060`: Local curtain cloud assets load offline (`https://*` blocked), plain curtains display a tasteful harmonized centerpiece crest + couple/label + `"Chạm để mở thiệp"` callout, curtains split smoothly on click/keyboard, and top hero text/photo elements animate into view AFTER opening click.
- `CL-028`: Card thumbnail loads `naturalWidth > 0` across catalog pages (`390px` & `1280px`), search (`CL-028`, `cl28`), hover preview, modal, and video demo.
- `CL-011`: Zero visible `cinelove.me` watermarks or ghost backdrop smears on any photo; outside-mask pixel check = `0`; manifest & catalog rebuilt cleanly.
- Static checks (`npx oxlint`, `npx tsc -b`, `npx vite build`) pass and production Chrome verification screenshots across `390×844` and `1280×800` are visually inspected.
