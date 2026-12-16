<!-- Sync impact: 1.0.2 → 2.0.0. Principle III replaces demo persistence/payment
behavior with production authority and consent. Adds governance and release gates.
Historical frontend-only specs remain historical; no template edits required. -->
# Lovea Constitution

## Core Principles

### I. Feature-Sliced Modular Frontend & Domain Clarity
Every frontend application (`THIEP_CUOI_ONL/fe/web` and `THIEP_CUOI_ONL/fe/admin`) is organized around clear domain boundaries (`overview`, `templates`, `invitations`, `orders`, `customers`, `plans`, `finance`, `settings`). UI components, state stores, and domain types stay decoupled so screens remain independently maintainable and replaceable without cross-domain tangling.

### II. Operate-First Craft & Accessibility
Administrative and operational surfaces prioritize scanability, deterministic state visibility, and low visual friction over ornament:
- Maintain minimum WCAG AA text contrast (≥4.5:1 for body/UI labels, ≥3:1 for large headings) across both light and dark surface modes.
- Enforce `tabular-nums` (`font-variant-numeric: tabular-nums`) on all currency amounts (VND), order codes, timestamps, and metrics.
- Provide complete keyboard navigation, visible focus rings, and full interaction states (default, hover, focus, active, disabled, loading, empty, error).

### III. Production Authority, Consent & Financial Integrity
Production business state MUST come from the existing Spring Boot API and PostgreSQL,
with explicit contracts and server-side object authorization. Browser storage MUST NOT
be authoritative for business records, permissions or sessions. Mock data is restricted
to isolated development or tests. Payment requires verified evidence, idempotent
processing and immutable price/entitlement snapshots. Payment MUST NOT automatically
publish an invitation without customer intent. Owner capital is never revenue.
Sensitive operations MUST be authorized and audited without logging secrets.

### IV. Self-Contained Verification & Workspace Integrity
Every frontend deliverable must pass TypeScript compilation (`tsc -b`), production bundling (`vite build`), visual inspection at desktop and mobile viewports, and repository integrity checks (`python scripts/verify-workspace.py`). Existing applications (`THIEP_CUOI_ONL/fe/web`, `THIEP_CUOI_ONL/be`) and canonical archives (`reference-assets/`) must remain intact with zero regressions.

### V. Simplicity & Zero Unrequested Scope Creep
Build only what the active specification requires. Avoid unnecessary dependencies, premature backend scaffolding when frontend-only is requested, or speculative abstractions.

## Technical & Workspace Constraints
- Active Spec Kit feature directory is tracked in `.specify/feature.json`.
- `THIEP_CUOI_ONL/fe/admin` runs independently on port `5184` using React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, and Lucide React.
- Demo assets and template previews in `fe/admin` must be self-contained when legacy static archives are absent in a worktree.

## Development Workflow & Quality Gates
- Follow Spec Kit phases: Constitution → Specify → Plan → Tasks → Implement → Verify.
- For UI/UX work, comply with Impeccable craft-floor rules, mechanical design detection (`impeccable detect`), visual viewport capture checks, finish review, and `DESIGN.md` documentation.

## Governance

The constitution governs new work; historical demo acceptance criteria do not authorize
production mock payments. Amendments require a recorded rationale, semantic version
change and migration/regression assessment. Review each phase against its specification,
database/API contract, tests and rollback plan. Preserve public routes, template assets,
editor behavior and existing customer data. Do not edit applied migrations. Production
merge/deploy requires explicit Owner approval and verified release gates.

**Version**: 2.0.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-06

Path-only amendment: customer FE → `fe/web`, admin FE → `fe/admin`, API → `be`; admin port reflects the existing 5184 configuration. Governing principles remain unchanged.

Brand amendment: Lovea is the sole current product and administration brand. Existing architectural, data-preservation and quality principles are unchanged.
