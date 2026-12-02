# Research & Technical Decisions: Liquid Glass Admin Frontend

## Decision 1: Standalone App Location & Port
- **Decision**: Place the new admin frontend at `THIEP_CUOI_ONL/frontend-admin` configured to serve on `http://localhost:5174` (`strictPort: true`).
- **Rationale**: Keeps the customer-facing app (`THIEP_CUOI_ONL/frontend` on port 5173) untouched while allowing both apps to run concurrently during future integration.
- **Alternatives considered**: Root-level `frontend-admin/` (less cohesive with `THIEP_CUOI_ONL/start-all.bat` and sibling `frontend/` & `backend/`); embedding `/admin` inside `THIEP_CUOI_ONL/frontend` (rejected per user prompt asking for a new FE admin folder).

## Decision 2: Liquid Glass Material System (Daylight Pearl + Obsidian Toggle)
- **Decision**: Default to **Frosted Daylight Pearl** (`#eef2f6` mineral canvas with subtle cool/blush ambient refractions, `rgba(255,255,255,0.76)` panels, `backdrop-filter: blur(22px) saturate(165%)`, crisp hairline specular borders, `#131924` text, `#c81e45` Crimson Seal primary accent), with an instant theme toggle to **Obsidian Spatial Dark Glass** (`#0c1118` ground, `rgba(22,30,44,0.74)` smoked glass, `#edf2f8` pearl text, `#e63b62` accent).
- **Rationale**: Admin operators spend hours reading tables, transaction refs, and VND ledgers; Frosted Daylight Pearl delivers superior daytime legibility while preserving authentic Liquid Glass optical layering and specular edge highlights.
- **Alternatives considered**: Dark-only spatial glass (higher eye strain for long ledger sessions); flat neutral gray UI (fails the requested Liquid Glass aesthetic).

## Decision 3: Typography & Craft Floor Compliance
- **Decision**: Use **`Be Vietnam Pro`** (400, 500, 600, 700) for all headings, labels, navigation, and body copy, plus **`JetBrains Mono`** (400, 500) strictly for URL slugs, transaction references, and webhook keys, with `tabular-nums` across numeric data.
- **Rationale**: Native Vietnamese diacritics render cleanly in `Be Vietnam Pro` without colliding with overused generic AI fonts (`Inter`, `Space Grotesk`, `Plus Jakarta Sans`).
- **Alternatives considered**: `Inter` (explicitly flagged by `impeccable detect` as `overused-font`).

## Decision 4: Self-Contained Template Covers & Live Motion Stage
- **Decision**: Build `LiveInvitationStage` using authored SVG/CSS wedding invitation plates, dynamic cover styles (`SONG_HY`, `ARCH_STUDIO`, `EDITORIAL`, `MINIMAL_TYPE`), 8 interactive opening effects, and 5 scroll animation presets, plus optional custom URL/local DataURL demo uploads.
- **Rationale**: `THIEP_CUOI_ONL/frontend/public/legacy` does not exist in this worktree, so referencing `/legacy/...` URLs would produce broken images. Authored self-contained visual plates guarantee 100% crisp rendering offline and online.
- **Alternatives considered**: Hardcoding external stock URLs (fragile and blocked offline); static placeholder boxes (fails visual fidelity).

## Decision 5: Persistent Stateful Mock Store
- **Decision**: Centralize all 8 domains in `AdminStoreContext` backed by `localStorage` (`cdcl_admin_store_v1`) with cross-entity reconciliation and a one-click "Khôi phục dữ liệu mẫu" button.
- **Rationale**: Enables realistic end-to-end testing of every create/edit/confirm/refund/expense/funding flow across reloads without a backend.
- **Alternatives considered**: Static read-only mocks (cannot demonstrate full CRUD or finance reconciliation).
