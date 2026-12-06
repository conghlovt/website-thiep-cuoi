# Tasks: Responsive Invitation Preview

**Input**: Design documents in `/specs/118-responsive-invitation-preview/`.

**Prerequisites**: spec.md, plan.md, research.md, data-model.md, contracts/preview-ui.md, quickstart.md.

**Tests**: Use existing static gates and meaningful rendered/interaction verification. No new automated suite was requested. Task completion requires actual evidence; implementation and validation items remain unchecked until the root owner verifies them.

## Phase 1: Setup

- [X] T001 Resolve the composed specification template, create the feature specification at `specs/118-responsive-invitation-preview/spec.md`, and set `.specify/feature.json` without switching branches.
- [X] T002 Run setup-plan and record scope, decisions, transient model, UI contract, and validation guide in `specs/118-responsive-invitation-preview/plan.md`, `research.md`, `data-model.md`, `contracts/preview-ui.md`, and `quickstart.md`.

## Phase 2: Foundational

- [X] T003 Preserve the current dirty tree, confirm existing ignore coverage, and capture the current preview at relevant widths under `specs/118-responsive-invitation-preview/browser-checks/` before changing the UI.
- [X] T004 Read Impeccable context/playbooks/craft-floor and inspect current rendered preview; confirm the lifecycle/source boundaries in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/LoveaEditorPage.tsx`, `EditorPreviewViewport.tsx`, and `THIEP_CUOI_ONL/fe/web/src/pages/InvitationViewPage.tsx`.

**Checkpoint**: Preserve the current source, dialog/iframe ownership, template identity, and unrelated feature 116/117 work before editing.

## Phase 3: User Story 1 - Responsive controls (Priority: P1; MVP)

**Goal**: All preview actions are clear and reachable on phone, tablet, and desktop.

**Independent Test**: Check 320/390px portrait, 844×390 landscape, 768px tablet, and 1440px desktop with a long guest name and all three device modes.

- [X] T005 [US1] Extract a controlled toolbar with heading, temporary guest field, device selector, replay, demo toggle, original-template, and close callbacks in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/EditorPreviewToolbar.tsx`.
- [X] T006 [US1] Add focused paper/wine responsive styles, 44px compact targets, visible focus, 16px mobile inputs, safe areas, bounded controls height, and usable short-screen stage in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/editor-preview.css`.
- [X] T007 [US1] Integrate the toolbar and stage in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/LoveaEditorPage.tsx` and adjust `EditorPreviewViewport.tsx` while preserving `mobile`, `tablet`, `desktop` widths 390/768/1200, existing source/key/ref, and the active document across device/resize changes.

## Phase 4: User Story 3 - Reliable accessible preview (Priority: P1)

**Goal**: Preserve truthful states, keyboard behavior, guest sandbox, and every playback control.

**Independent Test**: Controlled load failure/retry, long recipient, keyboard focus/Escape/return, and full demo controls pass without business writes or unintended restarts.

- [X] T008 [US3] Preserve page-owned load/slow/error/retry deadlines, guest demonstration guard, focus containment, iframe Escape, and opener focus return in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/LoveaEditorPage.tsx` and `EditorModal.tsx`; device/resize changes must not reload the iframe.
- [X] T009 [US3] Keep inline preview demo transport available while paused, play only after user action, and fit narrow/short screens while retaining enable/disable, play/pause, replay, mute/unmute, speed, progress/status, exit, and cleanup in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/LoveaEditorPage.tsx` and `editor-preview.css`.

## Phase 5: User Story 2 - Template-colored wide surrounds (Priority: P2)

**Goal**: Wide editor/public viewing surrounds match each template without altering artwork.

**Independent Test**: Compare three distinct palettes above 600px in editor/public/feed consumers and confirm original artwork/opening/mobile behavior, unchanged feed source/layout/key, and readable local rail controls.

- [X] T010 [P] [US2] Add validated source→reviewed V5→catalog→neutral solid/gradient color resolution and an idempotent disposable html/body-only installer at min-width: 601px in `THIEP_CUOI_ONL/fe/web/src/features/invitation/invitationSurround.ts`; optional `getInvitationSurroundForeground(background, preferred?)` validates contrast across gradient stops. No CSS urls, background photos, extra asset requests, polling, or persistent observers.
- [X] T011 [US2] Integrate the helper after existing loaded canvas design application with current source identity and cleanup in `THIEP_CUOI_ONL/fe/web/src/pages/InvitationViewPage.tsx`; preserve public authority, structured rendering, guests, errors, and routes. Integrate the same helper as the third consumer in `THIEP_CUOI_ONL/fe/web/src/features/invitation/LoveaFeedPreview.tsx`, changing only the main background and readable local rail foreground, with no layout/source/key changes.
- [X] T012 [US2] Apply the same resolved colors to the outer stage and loaded preview document in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/LoveaEditorPage.tsx` without changing template roots/content/animation/open state or iframe identity.

## Phase 6: Polish and Verification

- [X] T013 [P] Record the final preview/surround rules in `THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/DESIGN.md` and `THIEP_CUOI_ONL/fe/web/.impeccable/surfaces/src-features-lovea-editor-editorpreviewviewport-tsx.md`, preserving existing sections and unrelated context warnings; review the edited TSX against React best practices.
- [X] T014 Run frontend build/lint and Impeccable detect/finish for changed surfaces; record actual results and pre-existing failures in `specs/118-responsive-invitation-preview/verification.md`.
- [X] T015 Verify the implemented quickstart scenarios across responsive, long-name, keyboard, loading/retry, device/session, complete demo, source/fallback surround, mobile-artwork, and public renderer/snapshot integration; save actual evidence and explicitly identify unexercised browser/device/auth scenarios in `specs/118-responsive-invitation-preview/browser-checks/` and `verification.md`.
- [X] T016 Run `scripts/verify-workspace.py`, review final source/asset/data/dirty-tree integrity and zero business writes; record results in `specs/118-responsive-invitation-preview/verification.md`.
- [X] T017 Refresh `graphify-out/graph.json` once with `graphify extract ./THIEP_CUOI_ONL --code-only --out .`, export `graphify-out/graph.html`, and record any limitation in `specs/118-responsive-invitation-preview/verification.md`.
- [X] T018 Reconcile spec/plan/tasks against actual evidence, mark only proven tasks complete, and record final acceptance/limits in `specs/118-responsive-invitation-preview/verification.md`.

## Dependencies and Parallel Execution

Setup→Foundational→US1/US3 and US2 helper→integration→verification. US3 shares LoveaEditorPage/CSS with US1, so edits there are sequential under one owner. T010 can run in parallel with T005–T009 because it owns a different file. T011 follows T010; T012 follows T010 and the page-owner's prior edits. T013 can run alongside static verification after implementation settles.

Parallel example: toolbar/page owner performs T005–T009 while the surround owner performs T010 then T011; the page owner integrates T012. US1 can be checked independently, US3 verifies retained behavior, and US2 can be checked independently in public viewing before shared final verification.

## Implementation Strategy

Start with the existing behavior and smallest toolbar extraction; validate its responsive layout. Preserve accessibility/loading/demo contracts during integration. Add the shared color helper and its consumers, then compare contrasting templates. Complete required checks and evidence before convergence. No commit, publish, or deploy step is authorized.
