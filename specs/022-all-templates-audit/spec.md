# Feature Specification: All-Template Audit & Preview Convergence (022)

**Feature Branch**: `022-all-templates-audit`
**Created**: 2026-11-18
**Status**: In Progress

## Overview & Convergence Rules
Extend verification and shared runtime fixes across all 277 catalog templates (`188` CineLove + `89` Chung Đôi) against functional requirements A–D, preserving individual template layouts/content and resolving remaining systemic defects discovered during whole-catalog auditing.

### Functional Requirements Audited Across All Templates
- **A. Template Content (`188` CineLove + `89` Chung Đôi)**:
  - **Cover & Envelope Opening**: Every `.envelope-container` template (`thiep-cuoi-41`, `42`, `44`, `48`, `53`) and `openingEffect` template (`invitation-card`, `curtain`, `animated-image`, `sliding-door`, `opening-envelope`, `intro-page`, `photobooth`) must start closed cleanly, hide cover hints (including Unicode NFD `Chạm để mở thiệp` on `thiep-cuoi-48`) when opened, and render `<img class="letter-image">` cleanly inside `.letter` without `.words` skeleton bars.
  - **INVITATION**: Sufficient visible text inside container without unintended horizontal overflow/clipping.
  - **Google Maps**: All `UnifiedMap`/`SimpleMap` nodes (including 40 nodes with empty `props.address` across 37 templates) must resolve nearby venue addresses when available, attach `[data-cl-map-address]` fallback links, and repair `"Chỉ đường"` buttons whose `props.hyperlink` pointed to placeholder `https://cinelove.me/`.
  - **Calendar & Dates / Timeline Divider**: `2025/DEC` and vertical timeline lines on affected templates verified; localized clean photos preserved without returning watermarked sources.
  - **RSVP**: Inputs, radios, counts work via mouse, touch, keyboard under demo guard.
- **B–D. Shared Catalog Hover, Detail Modal Cover-First, 24 Wishes & Demo Form Guard**:
  - Verified across CineLove (real DOM) and Chung Đôi (long listing image), desktop `1280px` & mobile `390px`.
  - **2026-11-18 Convergence Updates (per latest user feedback)**:
    - Generate demo/share QR codes locally offline via ISO/IEC 18004 SVG (`src/utils/qrCode.ts`) replacing `api.qrserver.com`.
    - Serve original `.wax-seal` (`wax-seal.webp`) locally from `/legacy/cinelove/_external/assets.cinelove.me/assets/plugins/wax-seal.webp`.
    - Upgrade map address inference so every `UnifiedMap`/`SimpleMap` across all `188` templates resolves a concrete Google Maps query & link (no bare generic maps fallback).
    - Hide Cinelove's legacy `#cinelove-toolbar`, `.toolbar-toggle-button` (circular pink avatar + `X` pill), `#blessing-box`, and `.received-gifts-wrapper` in both Detail Modal (e.g., `CL-039`) and Video Demo.
    - Remove the circular `(X / Eye)` toggle button from `TemplatePreviewMessages.tsx` while keeping floating wish bubbles and the `"Gửi lời chúc…"` composer bar.
