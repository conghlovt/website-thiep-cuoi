# Implementation Plan: Responsive Invitation Preview

**Branch**: `118-responsive-invitation-preview` (feature identifier; retain current checkout) | **Date**: 2026-12-06 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/118-responsive-invitation-preview/spec.md`

## Summary

Extract a controlled preview toolbar and responsive paper/wine CSS while retaining the current native dialog, iframe, guest sandbox, readiness, and playback lifecycle. Add one shared template-color resolver/installer for editor, public canvas, and template feed surrounds. Paint only the outer stage and embedded html/body; preserve template roots and artwork. The feed changes only its main background and locally contrasting rail foreground, retaining layout/source/key.

## Technical Context

**Language/Version**: TypeScript~7.0.2, React 19.3.1, CSS, from existing package.json.

**Primary Dependencies**: Existing React, Vite 8, Lucide React, native dialog; no new packages.

**Storage**: Existing state read unchanged. New presentation state is transient; no schema/persistence change.

**Testing**: Existing `npm run build` (`tsc -b && vite build`), `npm run lint`, workspace verification, Impeccable detect/finish, browser visual and interaction checks. Local fixtures for controlled failures/public snapshots; no redundant implementation-mirroring test suite.

**Target Platform**: Modern desktop/mobile browsers; verify 320/390px portrait, 844×390 landscape, 768px tablet, 1440px desktop, zoom/reduced motion where relevant.

**Project Type**: Existing frontend web application in `THIEP_CUOI_ONL/fe/web`.

**Performance Goals**: Stable iframe across device/resize changes; zero extra assets, polling, or ongoing surround observers. Reuse and clean up the existing viewport ResizeObserver.

**Constraints**: 44px compact targets; readable 16px mobile inputs; short-screen stage/safe areas;390/768/1200px virtual widths; loaded-source→reviewed V5→catalog→neutral colors; injected surround CSS only at min-width: 601px; no background photos/CSS urls, root/content overrides, or automatic envelope opening.

**Scale/Scope**: One preview dialog/toolbar and three shared-surround consumers; preserve 157 template identities and dirty feature 116/117 work.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Design compliance |
| --- | --- |
| I. Domain boundaries | Toolbar in lovea-editor, presentation helper in invitation; no business-state coupling. |
| II. Accessibility | Retain native dialog lifecycle;44px targets, visible focus, WCAG AA control contrast, truthful selected/loading/error states. |
| III. Contract-driven state | Reuse page/settings/demo/guest contracts; no API/auth/storage or saved-data format changes. |
| IV. Verification and integrity | Require build/lint, browser evidence, workspace verification, and dirty-tree review. Unverified results stay pending. |
| V. Simplicity and scope | One toolbar extraction and one color helper; no dependencies, template rewrites, speculative systems, or deployment. |

Pre-design review passes without exception. Post-design review passes against [research.md](research.md), [data-model.md](data-model.md), and [contracts/preview-ui.md](contracts/preview-ui.md); runtime proof remains required.

## Project Structure

### Documentation (this feature)

```text
specs/118-responsive-invitation-preview/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/preview-ui.md
├── checklists/requirements.md
├── tasks.md
└── browser-checks/
```

### Source Code (repository root)

```text
THIEP_CUOI_ONL/fe/web/src/
├── features/lovea-editor/
│   ├── LoveaEditorPage.tsx
│   ├── EditorPreviewToolbar.tsx
│   ├── EditorPreviewViewport.tsx
│   ├── EditorModal.tsx
│   ├── editor-preview.css
│   └── DESIGN.md
├── features/invitation/
│   ├── invitationSurround.ts
│   └── LoveaFeedPreview.tsx
└── pages/InvitationViewPage.tsx
```

**Structure Decision**: Keep existing feature boundaries. Root owns toolbar/CSS/viewport/LoveaEditorPage and the feed's narrowly scoped presentation integration; a separate owner handles invitationSurround.ts and InvitationViewPage.tsx. Spec artifacts have a separate owner. Final task marking, evidence, convergence, and Graphify refresh follow actual verification.

## Phase 0 — Research

[research.md](research.md) records decisions. Graphify located the relevant preview/public components; the broad result was truncated, so actual source and product/design documents verified boundaries. No external research or unresolved technical choice is required.

## Phase 1 — Design

- Toolbar props delegate current actions; the page retains refs, source/key, focus/Escape, guest/load/retry, and demo state.
- CSS groups actions within safe areas, bounds the controls region, and gives remaining height to the invitation. Mobile is full bleed; short landscape uses a compact bar. All controls retain 44px targets. Loading/retry remain outside scaling. The inline demo transport persists while paused and plays only after user action.
- EditorPreviewViewport scales a real 390/768/1200px viewport without remounting its iframe or imposing an arbitrary tall minimum.
- EditorModal's optional frameSession rebinds iframe keyboard handling after explicit replay/retry; a Tab-only fallback returns focus to the active preview dialog if native frame navigation leaves it. Ordinary modal instances keep the existing lifecycle.
- Shared `resolveInvitationSurround` uses safe already available solid colors or gradients with validated stops and no URLs. `installInvitationSurround` injects an idempotent disposable html/body rule at min-width: 601px and does not touch template roots, content, photos, animation, or open state. Shell/embedded wide-surround rules share the 601px threshold.
- Apply after existing design work when needed, with no mutation observer or fetch. Public canvas uses the same helper and existing cleanup. LoveaFeedPreview uses only the shared background and local rail foreground; optional `getInvitationSurroundForeground(background, preferred?)` validates contrast against gradient stops without changing feed layout/source/key.
- Validate contrasting templates and failure/focus/session behavior using [quickstart.md](quickstart.md).
