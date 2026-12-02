# Implementation Plan: Liquid Glass Admin Frontend (`THIEP_CUOI_ONL/frontend-admin`)

**Branch**: `048-admin-liquid-glass-ui` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/048-admin-liquid-glass-ui/spec.md`

## Summary

Build a standalone, frontend-only Liquid Glass Admin portal in `THIEP_CUOI_ONL/frontend-admin` covering all 19 routes across 8 operational sections (`Tổng quan`, `Mẫu thiệp`, `Thiệp của khách`, `Đơn hàng`, `Khách hàng`, `Gói & giá`, `Tài chính`, `Cài đặt`). The application runs on React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, and Lucide React on port `5174`, using a **Frosted Daylight Pearl** default theme with an instant **Obsidian Dark Glass** toggle, self-contained interactive wedding preview plates (`LiveInvitationStage`), and a stateful `localStorage`-backed domain store with cross-entity reconciliation.

## Technical Context

**Language/Version**: TypeScript ~7.0.2, React 19.3.1  
**Primary Dependencies**: Vite 8.3.5, `@tailwindcss/vite` 4.3.4, `react-router-dom` 7.18.5, `lucide-react` 1.67.0  
**Storage**: Browser `localStorage` (`cdcl_admin_store_v1`) with deterministic seed data and one-click reset (no backend required)  
**Testing & Verification**: `tsc -b && vite build`, `impeccable detect`, `impeccable first-viewport` desktop (`1280x800`) and mobile (`390x844`) captures, interactive browser verification, and `python scripts/verify-workspace.py`  
**Target Platform**: Modern desktop & mobile web browsers (Admin Operate workspace)  
**Project Type**: Standalone Frontend SPA (`THIEP_CUOI_ONL/frontend-admin`)  
**Performance Goals**: Instant route transitions (<100ms), smooth 60fps opening/scroll previews in `LiveInvitationStage`, zero external blocking assets beyond Google Fonts  
**Constraints**:
- Zero changes to `THIEP_CUOI_ONL/backend` or `THIEP_CUOI_ONL/frontend`
- Zero broken `/legacy/...` image paths (legacy archive directory is absent in this worktree)
- Strict compliance with Impeccable Operate & Craft Floor rules (no kickers/eyebrows above headings, no nested cards, no gradient text, no pulsing dots, no overused fonts)

## Constitution Check

- **I. Feature-Sliced Modular Frontend**: Passes — pages and components organized by the 8 business domains plus shared `layout/`, `ui/`, `preview/`, `store/`, `types/`, `data/`.
- **II. Operate-First Craft & Accessibility**: Passes — Frosted Daylight Pearl defaults to ≥4.5:1 text contrast on translucent surfaces, tabular numerals on all currency/codes/dates, full keyboard focus rings.
- **III. Contract-Driven State & Backend Readiness**: Passes — centralized `AdminStoreContext` with typed entities and deterministic mutations ready for future REST API swap.
- **IV. Self-Contained Verification & Workspace Integrity**: Passes — self-contained SVG/CSS wedding preview stage, `npm run build` + `verify-workspace.py` verification planned.
- **V. Simplicity**: Passes — uses the exact core stack already proven in `THIEP_CUOI_ONL/frontend` without unnecessary UI kit bloat.

## Project Structure

### Documentation (this feature)

```text
specs/048-admin-liquid-glass-ui/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── tasks.md
├── checklists/
│   └── requirements.md
└── contracts/
    └── admin-routes-and-store.md
```

### Source Code (repository root)

```text
THIEP_CUOI_ONL/frontend-admin/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/liquid-glass.css
    ├── types/admin.ts
    ├── data/seedData.ts
    ├── store/AdminStoreContext.tsx
    ├── utils/formatters.ts
    ├── components/
    │   ├── layout/
    │   │   ├── AdminShell.tsx
    │   │   └── SubNavTabs.tsx
    │   ├── preview/
    │   │   └── LiveInvitationStage.tsx
    │   └── ui/
    │       ├── ConfirmInline.tsx
    │       ├── EmptyState.tsx
    │       └── StatusBadge.tsx
    └── pages/
        ├── overview/OverviewPage.tsx
        ├── templates/
        │   ├── TemplatesListPage.tsx
        │   └── TemplateEditorPage.tsx
        ├── invitations/
        │   ├── InvitationsListPage.tsx
        │   └── InvitationDetailPage.tsx
        ├── orders/
        │   ├── OrdersListPage.tsx
        │   └── OrderDetailPage.tsx
        ├── customers/
        │   ├── CustomersListPage.tsx
        │   └── CustomerDetailPage.tsx
        ├── plans/
        │   ├── PlansListPage.tsx
        │   └── PlanDetailPage.tsx
        ├── finance/
        │   ├── FinanceOverviewPage.tsx
        │   ├── FinanceExpensesPage.tsx
        │   └── FinanceFundingPage.tsx
        └── settings/
            ├── SettingsGeneralPage.tsx
            ├── SettingsPaymentsPage.tsx
            └── SettingsSecurityPage.tsx
```

**Structure Decision**: Created `THIEP_CUOI_ONL/frontend-admin` alongside `THIEP_CUOI_ONL/frontend` and `THIEP_CUOI_ONL/backend` on port `5174`, preserving full isolation while mirroring the sibling frontend's TypeScript + Vite 8 + Tailwind v4 conventions.

## Complexity Tracking

No constitution violations; no complexity exceptions required.
