# Feature Specification: C47 Preview Convergence & Clean Photo Repair (023)

**Feature Branch**: `023-c47-preview-convergence`
**Created**: 2026-11-18
**Status**: In Progress

## Overview
Verify and finalize wedding invitation template `C47` (`thiep-cuoi-47` / `CL-047`) alongside shared preview/modal/video-demo runtime rules per requirements A–D.

## Key Audit Findings for C47 (`thiep-cuoi-47`)
1. **Watermark-Damaged Couple Faces**:
   - `c8135150-3043-4174-b50b-e9c500be0e15.jpeg` (`a16996d5...`): automated watermark removal damaged the bride's smiling teeth/mouth & cheek (`b2`).
   - `b1f9e370-6046-4f50-82ee-67fc2c42b0ba.jpeg` (`9a0acca5...`): automated removal fused/smudged the groom's eyebrows (`b1`).
   - `b05ac3fe-06d9-49a0-81d1-0b9cef3d5959.jpeg` (`f59cc931...`): subtle facial/nose-bridge smear over `b2`.
   - Fix locally using high-res crops + feathered mask compositing (`outsideRegionExact: true`) and register in `specs/023-c47-preview-convergence/reviewed-c47-assets.json` + `templateImagePolicy.json`.
2. **Hyperlinks, INVITATION, Calendar, RSVP & Overlay Cleanup**:
   - C47 has 4 Google Maps direction links (`4WfRT_ygLS`, `ffhTLj2vsA`, `8A6z2O4ZXB`, `oubOrReWeS`), `INVITATION` (`_hJy-aBPLo`), `PluginCalendar` (`USGEIEod33`), and `3` RSVP forms — verify all on desktop `1280px` & mobile `390px` (Video demo & Detail modal), confirming zero legacy `#cinelove-toolbar` / `.toolbar-toggle-button`, zero floating wish eye toggle, and crisp offline QR.
3. **Shared `MaterialBox` (`materialType: "svg"`) Runtime Hydration**:
   - Archived Cinelove SSR HTML omits the inner SVG shapes inside `<div class="... material-component"></div>` (13 shapes in C47 including `#611010` burgundy info cards `mZKRHqxmms`/`sB8iNRGVfj`, `#fcf4f4` direction pills `DHYFmgM9lF`/`WiuhHJTYDy`, `#611010` route pills `ujS95UZ_yB`/`_YLQhYsBhW`, calendar header banner `O4aWbVDInB`, vertical crimson badge `gYAYbVP0Rt`, and hairline dividers; 1,025 nodes catalog-wide).
   - Fix in shared `installArchivedInteractions(doc)` (`archivedTemplateRepairs.ts`) for both standalone HTML and embedded preview runtime: resolve local `/legacy/cinelove/_external/...` shape SVGs, preserve `borderRadius`/`border`/`boxShadow`/`color`, fill plain rectangle shapes (`5j9b0oqlp77r51ggbqxnzp.svg`) synchronously to full box dimensions, and inline other monochrome vector SVGs with `preserveAspectRatio="none"` while ensuring C42's vertical timeline override (`aYUE311Jkd`) cleanly uses `replaceChildren(svg)`.
