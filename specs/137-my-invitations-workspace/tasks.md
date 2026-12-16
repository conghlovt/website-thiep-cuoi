# Tasks: Quản lý thiệp của tôi

**Input**: Design documents in `/specs/137-my-invitations-workspace/`  
**Dependencies**: plan.md, spec.md, research.md, data-model.md, contracts/dashboard.md

## Phase 1: Setup

- [x] T001 Confirm existing local QR and invitation service contracts in `THIEP_CUOI_ONL/fe/web/src/utils/qrCode.ts` and `THIEP_CUOI_ONL/fe/web/src/services/invitationService.ts`.

## Phase 2: Foundational

- [x] T002 Add invitation management route parsing and exact owned-item resolution in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/AccountDashboard.tsx`.
- [x] T003 Add accessible tab query helpers and view types in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.

## Phase 3: User Story 1 - Tìm và mở một thiệp (Priority: P1)

**Goal**: Filter, find, sort and manage the right invitation from the collection.

**Independent Test**: On `/dashboard/invitations`, search, status filters and sorting update cards and counts; card actions open the correct invitation detail/editor/public URL.

- [x] T004 [US1] Add all/published/draft/expired counts, filtering, empty states and sort controls to `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/DashboardCollections.tsx`.
- [x] T005 [US1] Update invitation cards with status, available view counts, and direct management action in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/DashboardCollections.tsx`.
- [x] T006 [US1] Route each card's manage action to its encoded invitation key in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/AccountDashboard.tsx`.
- [x] T007 [US1] Style list filters, card actions, and invitation management header responsively in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/dashboard.css`.
- [x] T022 [US1] Add confirmed server/local deletion from each invitation card in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/DashboardCollections.tsx` and `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/AccountDashboard.tsx`.

## Phase 4: User Story 2 - Chia sẻ và quản lý thông tin thiệp (Priority: P1)

**Goal**: Show a real preview and enable owner-safe share, edit, URL copy, and QR actions.

**Independent Test**: Open published and draft invitations, verify public actions are only available for valid published server URLs, copy feedback appears, QR is generated locally, and edit opens the same invitation.

- [x] T008 [US2] Build share tab with invitation metadata, preview, edit/open/copy/share actions and local QR in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.
- [x] T009 [US2] Render invitation-specific preview and sharing states for drafts and device-only invitations in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.
- [x] T010 [US2] Add responsive share panel, preview, QR dialog and visible keyboard focus in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/dashboard.css`.

## Phase 5: User Story 3 - Theo dõi khách và tương tác (Priority: P2)

**Goal**: Manage guests and inspect response/wish statistics for the selected invitation.

**Independent Test**: Guests, wishes and RSVP values are scoped to the selected invitation; device-only invitations show a truthful unavailable state; loading, empty and error states are understandable.

- [x] T011 [US3] Load and display guests using `guestService` for the selected server invitation in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.
- [x] T012 [US3] Add safe guest creation, copy guest link, sent state and delete confirmation through existing `guestService` methods in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.
- [x] T013 [US3] Show invitation-scoped response counts, RSVP rows, and wishes from loaded dashboard data in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.
- [x] T014 [US3] Add responsive guest and response layouts, status/loading/empty/error styles in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/dashboard.css`.

## Phase 6: User Story 3 - Cài đặt quyền truy cập (Priority: P2)

**Goal**: Expose existing publish/unpublish, duplicate and confirmed deletion capabilities without fabricated quota values.

**Independent Test**: Existing publication calls use server revisions; deletion requires confirmation; local duplication clears server identity; unsupported per-invitation quota data is not shown as real.

- [x] T015 [US3] Add settings tab for publish/unpublish, package panel, local duplicate and confirmed delete using existing APIs in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/InvitationManagementPage.tsx`.
- [x] T016 [US3] Refresh dashboard data after successful setting mutations and return safely after deletion in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/AccountDashboard.tsx`.
- [x] T017 [US3] Add responsive settings, confirmation dialog and success/error feedback styles in `THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/dashboard.css`.

## Phase 7: Polish and verification

- [ ] T018 Run security-audit against the changed code, focusing on ownership, route keys, guest tokens, share URL handling, and destructive actions.
- [ ] T019 Inspect rendered dashboard at 1440px and 390px; verify keyboard navigation, all tab actions, loading/empty/error states, and horizontal overflow.
- [x] T020 Run TypeScript/Vite production build and `python scripts/verify-workspace.py` from the workspace root.
- [x] T021 Update Graphify using the configured `THIEP_CUOI_ONL` code-only scope and export HTML.

## Dependencies and execution order

- T001 -> T002 -> T003 provides route foundation.
- User Story 1: T004-T007.
- User Story 2: T008-T010; relies on item selection from US1.
- User Story 3: T011-T017; relies on selected detail context from US1.
- T018-T021 follow all implementation work.
- MVP: T001-T010 delivers the collection and share workflow; guest, response and settings tabs complete the full screenshot set.

## Parallel opportunities

After shared route/context work, list styling (T007) can be completed separately from share actions (T008-T009). Guest and response presentation (T011-T014) can be developed independently from settings actions (T015-T017), though they share the same detail component file and should be integrated serially to avoid file conflicts.
