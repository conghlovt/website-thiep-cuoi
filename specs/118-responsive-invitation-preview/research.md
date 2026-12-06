# Research: Responsive Invitation Preview

## Preserve the preview lifecycle

**Decision**: Extract a controlled toolbar; retain lifecycle and iframe ownership in LoveaEditorPage.

**Rationale**: The page already owns device selection, guest greeting, source identity, slow/error/retry states, native-dialog focus/Escape handling, and demo controls. EditorPreviewViewport scales the surrounding stage. Retaining these owners avoids restarts and guest/business side effects.

**Alternatives considered**: A second modal or device-specific iframes duplicate lifecycle and reset state. Merely reordering the large inline block leaves maintenance difficult.

## Separate control and invitation palettes

**Decision**: Use existing paper/wine/Inter controls and template-derived surround colors.

**Rationale**: `fe/web/PRODUCT.md` establishes Lovea's identity. The editor DESIGN.md explicitly preserves invitation fonts, colors, content, and animations. A single dark backdrop cannot support every template palette.

**Alternatives considered**: A new control identity exceeds scope. Repeated or blurred template photos distort artwork and add asset work/distraction.

## Use existing source information

**Decision**: Prefer loaded cover/source solid colors or validated gradients without URLs, then reviewed V5 colors, catalog colors, and neutral fallback. Paint the React stage and embedded html/body above 600px only. Editor preview, public canvas, and LoveaFeedPreview share the resolver. The feed changes only its main background and locally contrasting rail foreground; its layout/source/key remain intact.

**Rationale**: Loaded source best reflects the actual invitation. Metadata covers transparent or image-only sources. Avoiding template roots preserves mobile artwork and opening behavior.

**Alternatives considered**: Template rewrites are too broad; image sampling adds fetch/CORS work; continuous observation is unnecessary for a load-time color decision.

## Verify rendered behavior

**Decision**: Existing build/lint/integrity gates plus browser renders/interactions; use local fixtures for controlled failures/public snapshots without business writes.

**Rationale**: Screenshots alone miss iframe resets and keyboard behavior; implementation-mirroring tests do not prove visual quality.

## Evidence and limits

- Read root/app AGENTS, constitution, package.json, PRODUCT.md, and editor/invitation DESIGN.md.
- Graphify located LoveaEditorPage(), EditorPreviewViewport(), and InvitationViewPage(). Its broad result was truncated; actual relevant source verified the boundaries. No unseen graph edge is asserted.
- Actual source confirmed the 390/768/1200px selector and named controls.
- No unresolved product decision requires a question. This document claims no runtime, screenshot, build, lint, or integrity results.
