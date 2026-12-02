# Tasks: Liquid Glass Admin Frontend (`THIEP_CUOI_ONL/frontend-admin`)

**Input**: Design documents from `specs/048-admin-liquid-glass-ui/`
**Prerequisites**: `plan.md`, `spec.md`, `data-model.md`, `contracts/admin-routes-and-store.md`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Create project structure and `package.json`, `tsconfig*.json`, `vite.config.ts` (port `5174`) in `THIEP_CUOI_ONL/frontend-admin/`
- [X] T002 Create `THIEP_CUOI_ONL/frontend-admin/index.html` with Vietnamese metadata and `Be Vietnam Pro` + `JetBrains Mono` Google Fonts
- [X] T003 [P] Create Impeccable `PRODUCT.md` and record surface brief via `impeccable surface-brief write` for `THIEP_CUOI_ONL/frontend-admin/src/App.tsx`

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T004 Create Liquid Glass design tokens, Frosted Daylight Pearl & Obsidian Dark Glass variables, refractive glass classes, and motion rules in `THIEP_CUOI_ONL/frontend-admin/src/styles/liquid-glass.css`
- [X] T005 [P] Define all domain TypeScript interfaces in `THIEP_CUOI_ONL/frontend-admin/src/types/admin.ts`
- [X] T006 [P] Create VND/date formatters in `THIEP_CUOI_ONL/frontend-admin/src/utils/formatters.ts`
- [X] T007 Create rich Vietnamese wedding platform seed dataset in `THIEP_CUOI_ONL/frontend-admin/src/data/seedData.ts`
- [X] T008 Implement stateful `localStorage`-backed `AdminStoreContext` with cross-entity reconciliation and toast notifications in `THIEP_CUOI_ONL/frontend-admin/src/store/AdminStoreContext.tsx`
- [X] T009 [P] Build shared UI primitives (`StatusBadge.tsx`, `EmptyState.tsx`, `ConfirmInline.tsx`) in `THIEP_CUOI_ONL/frontend-admin/src/components/ui/`
- [X] T010 Build `AdminShell.tsx` (glass nav rail, mobile drawer, command search, theme toggle, reset seed button) and `SubNavTabs.tsx` in `THIEP_CUOI_ONL/frontend-admin/src/components/layout/`
- [X] T011 Build self-contained interactive `LiveInvitationStage.tsx` (cover layouts, 8 opening effects, 5 scroll presets, auto-scroll demo) in `THIEP_CUOI_ONL/frontend-admin/src/components/preview/LiveInvitationStage.tsx`

## Phase 3: User Story 1 - Tổng quan vận hành (`/admin`) 🎯 MVP

- [X] T012 [US1] Implement `OverviewPage.tsx` with triage queue (pending payments, publish errors, refund requests), monthly net revenue KPIs, and interactive daily SVG chart in `THIEP_CUOI_ONL/frontend-admin/src/pages/overview/OverviewPage.tsx`

## Phase 4: User Story 2 - Mẫu thiệp & Studio hiệu ứng (`/admin/templates*`)

- [X] T013 [P] [US2] Implement `TemplatesListPage.tsx` with search, multi-facet filters, stylized mini cover previews, publish/hide toggle, and duplicate action in `THIEP_CUOI_ONL/frontend-admin/src/pages/templates/TemplatesListPage.tsx`
- [X] T014 [US2] Implement `TemplateEditorPage.tsx` for `/admin/templates/new` and `/admin/templates/:id` (cover, demo images, layout order/toggles, opening effect, scroll effect, live preview stage) in `THIEP_CUOI_ONL/frontend-admin/src/pages/templates/TemplateEditorPage.tsx`

## Phase 5: User Story 3 - Đơn hàng & Hoàn tiền (`/admin/orders*`)

- [X] T015 [P] [US3] Implement `OrdersListPage.tsx` with status/channel filters and VietQR reference search in `THIEP_CUOI_ONL/frontend-admin/src/pages/orders/OrdersListPage.tsx`
- [X] T016 [US3] Implement `OrderDetailPage.tsx` with VietQR verification details, confirm payment flow, inline refund workflow, and linked invitation/plan lookup in `THIEP_CUOI_ONL/frontend-admin/src/pages/orders/OrderDetailPage.tsx`

## Phase 6: User Story 4 - Thiệp của khách (`/admin/invitations*`)

- [X] T017 [P] [US4] Implement `InvitationsListPage.tsx` with search, publish status filters, public URL copy, and linked order badge in `THIEP_CUOI_ONL/frontend-admin/src/pages/invitations/InvitationsListPage.tsx`
- [X] T018 [US4] Implement `InvitationDetailPage.tsx` with publish error diagnostics, slug repair & republish, live preview, and order/customer links in `THIEP_CUOI_ONL/frontend-admin/src/pages/invitations/InvitationDetailPage.tsx`

## Phase 7: User Story 5 - Khách hàng (`/admin/customers*`)

- [X] T019 [P] [US5] Implement `CustomersListPage.tsx` with search, plan tier filter, invitation count, and total spend in `THIEP_CUOI_ONL/frontend-admin/src/pages/customers/CustomersListPage.tsx`
- [X] T020 [US5] Implement `CustomerDetailPage.tsx` with customer profile, editable care notes, owned invitations list, and purchase history in `THIEP_CUOI_ONL/frontend-admin/src/pages/customers/CustomerDetailPage.tsx`

## Phase 8: User Story 6 - Gói & giá (`/admin/plans*`)

- [X] T021 [P] [US6] Implement `PlansListPage.tsx` with tier cards/table and feature comparison matrix in `THIEP_CUOI_ONL/frontend-admin/src/pages/plans/PlansListPage.tsx`
- [X] T022 [US6] Implement `PlanDetailPage.tsx` with price, duration, quotas, entitlement toggles, and dynamic feature list editor in `THIEP_CUOI_ONL/frontend-admin/src/pages/plans/PlanDetailPage.tsx`

## Phase 9: User Story 7 - Tài chính, Chi phí & Nguồn vốn (`/admin/finance*`)

- [X] T023 [P] [US7] Implement `FinanceOverviewPage.tsx` with collected revenue, refunds, payment fees, operating expenses, owner capital, net balance, monthly chart, and filterable ledger in `THIEP_CUOI_ONL/frontend-admin/src/pages/finance/FinanceOverviewPage.tsx`
- [X] T024 [P] [US7] Implement `FinanceExpensesPage.tsx` with category filters, add expense form, status toggle, and delete in `THIEP_CUOI_ONL/frontend-admin/src/pages/finance/FinanceExpensesPage.tsx`
- [X] T025 [P] [US7] Implement `FinanceFundingPage.tsx` with owner capital injection/return ledger and payback summary in `THIEP_CUOI_ONL/frontend-admin/src/pages/finance/FinanceFundingPage.tsx`

## Phase 10: User Story 8 - Cài đặt (`/admin/settings/*`)

- [X] T026 [P] [US8] Implement `SettingsGeneralPage.tsx` (brand identity, domain, support info, watermark, maintenance toggle) in `THIEP_CUOI_ONL/frontend-admin/src/pages/settings/SettingsGeneralPage.tsx`
- [X] T027 [P] [US8] Implement `SettingsPaymentsPage.tsx` (VietQR bank account, SePay auto-reconciliation, gateway fee %, refund window) in `THIEP_CUOI_ONL/frontend-admin/src/pages/settings/SettingsPaymentsPage.tsx`
- [X] T028 [P] [US8] Implement `SettingsSecurityPage.tsx` (owner info, password update, 2FA toggle, active device sessions, security audit log) in `THIEP_CUOI_ONL/frontend-admin/src/pages/settings/SettingsSecurityPage.tsx`
- [X] T029 Wire all 19 routes and fallback redirects in `THIEP_CUOI_ONL/frontend-admin/src/App.tsx` and `THIEP_CUOI_ONL/frontend-admin/src/main.tsx`

## Phase 11: Polish, Visual Review & Documentation

- [X] T030 Run `npm install` and `npm run build` inside `THIEP_CUOI_ONL/frontend-admin`
- [X] T031 Start Vite dev server on port `5174`, capture `.impeccable/review/desktop.png` and `mobile.png` via `impeccable first-viewport`, and inspect sub-routes
- [X] T032 Run `impeccable detect --json` on source and running URL; resolve any findings in a single clean batch
- [X] T033 Run fresh Finish Reviewer pass and generate root `DESIGN.md` + `.impeccable/design.json`
- [X] T034 Run `python scripts/verify-workspace.py` (noting gitignored archives/legacy absent in worktree) and mark all completed tasks `[X]`
