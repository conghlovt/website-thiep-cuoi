# Preview118 independent finish review

Reviewed 2026-12-06. This pass is read-only for application code and uses the supplied product brief in place of another design interview. No approved comp was supplied; the original inline toolbar and dark surround are incumbent evidence and the stated anti-reference. The review applies Impeccable's Operate, layout, polish, and craft-floor guidance with the editor's established Paper, Wine, and Inter identity.

## Scope

Review the responsive preview toolbar/dialog, device-sized viewport, inline demo transport, error/retry presentation, and palette surround shared with public viewing and the template feed. Preserve invitation content, photographs, fonts, opening/animation behavior, API/database contracts, and unrelated feature116/117 work. No image generation is needed for these controls and color surfaces.

Read `spec.md`, `plan.md`, `source-before/preview-toolbar.txt`, `layout-before.json`, and the editor `DESIGN.md`; inspect `EditorPreviewToolbar.tsx`, `editor-preview.css`, `EditorPreviewViewport.tsx`, `EditorModal.tsx`, the preview lifecycle/block in `LoveaEditorPage.tsx`, `invitationSurround.ts`, and the surround integrations in `InvitationViewPage.tsx` and `LoveaFeedPreview.tsx`. Graphify located the preview/public relationships; its broad query was truncated, so actual source established the reviewed boundaries.

## Evidence validity

Opened the actual rendered files, rather than relying on filenames or detector status:

- `browser-checks/after/preview-{1440x1000,768x1024,390x844,320x740,844x390}.png`, `preview-desktop-mode.png`, `demo-desktop.png`, `demo-mobile.png`, and `error-mobile-desktop-mode.png`.
- `browser-checks/public-proof/public-CL39-1440-opened.png`, `public-CL17-1440-opened.png`, and `browser-checks/feed-proof/feed-CL17-1440.png`.
- The original desktop/phone captures in `browser-checks/before/` for the redesign comparison.

The supplied `suite-summary.json` records16 passing cases assembled from15 successful source-action cases plus a targeted recovery rerun. The initial failed harness runs remain retained; the corrected recovery loads an actually empty iframe document and uses the real Retry control. That recovery checks reachability and behavior, but does not check button-label contrast; the visual defect below survives those passing assertions. `public-proof.json` records12 cases across four palettes and three widths; `feed-proof.json` records four cases; helper evidence records seven passing checks. Build/lint logs pass. Recorded business writes and runtime exceptions are zero.

The render/interaction evidence is local Edge Chromium emulation. This independent review did not run a browser or rebuild the application. Physical devices, Safari, and an authenticated published slug were not verified. The supplied action/render artifacts do not show a dedicated200% browser-zoom or Tab-cycle focus-containment check; Escape/focus return is observed, while native-dialog focus containment is supported by source. The early-pause case below is a source-derived defect, not a recorded browser reproduction.

## Material findings

1. **Fix before shipping — Retry has an unreadable label.** The actual `after/error-mobile-desktop-mode.png` shows a wine-filled button with no legible action text. `editor-workspace.css:81` supplies `background:#790c24`; `editor-preview.css:33` overrides its text to the same Wine value while leaving that background in place. The real label remains in the DOM, so action lookup and clicking pass, but a viewer cannot identify the recovery action visually. Give this rule an explicit contrasting background/text pair and recapture the failure state, including a computed contrast check. The existing44px target and unscaled overlay should be retained.

2. **Fix before shipping — Pausing before the first progress tick drops the demo transport.** `LoveaEditorPage.tsx` renders the transport only when `isPreviewMotionDemoPlaying || previewMotionProgress > 0`. `handleReplayPreviewMotionDemo` sets progress to0 and starts a400ms delay. Pausing during that interval clears the timer and sets playing to false, leaving progress0; the transport disappears and the toolbar also loses its paused state. This violates FR-006's persistent paused transport and makes the next primary action restart rather than resume that session. Track an active demo session independently of progress/playing, retain it while paused, and clear it on explicit Stop/close/replay lifecycle as appropriate. Verify pause immediately after starting and normal pause/resume after progress begins. The recorded passing pause check currently starts at progress1 and does not cover this edge.

No additional material layout or theming defect was found in the inspected captures. Existing invitation typography/artwork is outside this change and is not treated as a preview-shell defect.

## Quality bar

The composition meets the requested direction: the invitation leads, related device controls form a clear group, secondary actions recede, and the recipient row is distinct without an extra card. Desktop presents a quiet wide workspace; tablet moves controls below identity; phone uses the available width; the short landscape capture keeps the close/action row reachable and leaves a visible invitation stage. Real long-title wrapping and long recipient text stay within the shown composition. The recorded geometry shows44px controls and no page/control overflow at the seven tested sizes. Focus is visibly styled in the captures and device selection is exposed through `aria-pressed`; mobile recipient input uses16px type.

Demo controls remain in the layout above the artwork in the inspected desktop/mobile demo states. Speed, sound, progress, replay, pause/resume, and stop are present; the state coverage needs the early-pause correction above. The error overlay is correctly outside the scaled invitation; only its Retry color pair fails the finish bar.

The CL39 paper surround and CL17 dark wine surround visibly belong to their invitations, replacing the unrelated dark gutters. Public source/theme proof records preserved artwork/identity and an unchanged mobile document. The feed's dark-surround text correction is visible: main-stage labels use the pale foreground, while the light sidebars and round icon controls keep their existing treatments. Recorded label contrast is5.04:1 for CL39 and16.57:1 for CL17. Source validation and the shared601px threshold constrain the injected style to outer html/body surfaces; no new photo or background URL is introduced.

The detector's one Inter warning is intentionally overridden by the pinned editor identity and Operate guidance. Its13 advisories are refinement evidence rather than proof of a broken design. An arbitrary font replacement would harm consistency. The new toolbar is a coherent restrained tool surface; it does not require a rebuild or a different visual world.

## Disposition

**Fix.** Keep the chosen responsive composition and invitation-specific surround. Correct the Retry foreground/background pair and retain a demo session through a pause at0% progress, then recapture those affected states and add targeted assertions. A clean error-state capture and a passing early-pause/resume/stop check are required before this review can change to **ship**. No whole-surface rebuild is warranted.
