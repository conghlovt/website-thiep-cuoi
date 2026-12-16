# Implementation Plan: Functional Admin workspace

**Date**:2026-12-07 | **Spec**:[spec.md](spec.md)

## Summary
Activate the existing Admin pages with real API/DB operations, preserve the current
Liquid Glass shell and real MFA login, and keep design-preview mode removed.

## Technical Context
React19/TypeScript/Vite admin5184; SpringBoot4/Java27/JdbcTemplate+existingJPA domains;
PostgreSQL16/Flyway API8093. Existing source assets/editor manifests and customer JWT/
Google auth stay compatible. No new framework/infrastructure is required. Evidence
and finance use exact NUMERIC VND and transactional locks, not browser arithmetic
as authority. Tests use disposable local schemas, HttpClient and Chrome/Playwright.

## Constitution Check
PASS: existing domain reuse, DB authority, no seed/localStorage business state,
server-confirmed mutation, reasoned immutable audit, MFA/Origin/CSRF, no money transfer,
preserved customer/editor/public flows. Original broad spec119 remains a roadmap;
this feature delivers the functions already present in the Admin interface.

## Project Structure
- `be/.../admin/core`: templates/config/status/history/media, customers/notes/status,
  reasoned invitation support and explicit sanitized DTOs.
- `be/.../admin/commerce`: plans/versioned order snapshots, payments/refunds/grants,
  exact ledger/expenses/capital, general/payments settings and provider verification.
- `be/.../admin`: shared actor/recentMFA/audit, composite workspace, owner security,
  public configuration adapters and error handling.
- `be/.../auth/admin`: preserve auth chain, add PUT/PATCH CORS and reauth timestamp.
- `fe/admin`: async API store/transport, all existing pages, safe upload/constants,
  confirmed financial forms, real owner security, pagination/export/error states.
- `fe/web`: narrow public catalog/plan/settings consumers, preserving existing UI.
- `specs/122-admin-functional-workspace`: contracts, validation/report and usage.

## Design decisions and dependencies
Parallel backend ownership: V21 core operations; V22 commerce/finance; V23 shared
reauthentication/business audit. Apply as an additive sequence, never edit applied
V1-V20. Root composes `GET/admin/workspace` from both service snapshots plus real
Owner security. Arrays are complete, not silently truncated; paged domain reads and
FE pagination/search provide bounded navigation. Document tested scale, not imaginary
large-installation performance. Missing bank/provider values are unconfigured.

Frontend switches old store handlers to Promises, displays initial loading/error,
awaits writes before navigation/toasts, blocks duplicate pending submits, then reloads
authoritative state. Sensitive operations require recent MFA15min; otherwise an
Authenticator step-up precedes explicit retry. Profile/email/password/recovery use
current password/fresh code as appropriate; changing password revokes all sessions.

Templates retain imported source/manifest. Generic Admin config must become an actual
compatible runtime before publishing new templates. Hiding/drafts must be excluded
from public catalog without corrupting current published invitation snapshots.
Invitation support reuses actual customer's ownership/revision/media checks, captures
history and a reason. No fake JWT or bulk snapshot replacement.

Payment records require verified amount/receiver/reference and evidence; unique bank
references and row locks prevent replay/races. Refunds sum under order lock, partial
state remains explicit. Grants and revenue post once; no implicit publication. Posted
expenses/funding corrections reverse/void, never remove history. Current public offers
initialize plans; new order snapshots freeze price/benefits/receiver; legacy PAID
orders without proof remain legacy, not newly invented cash receipts.

## Verification and rollout
Unit/service/security tests; real PostgreSQL migration/HTTP operations across modules;
negative role/CSRF/Origin/stale/money cases; full frontend routes at1440/390, loading/
offline/conflicts/pending/step-up and persisted writes. Backend regression, admin/web
builds, production artifact guard, catalog/workspace integrity and graph refresh once
sources settle. Restart the owned local backend only after tests, migrate local V20,
preserve existing Owner/MFA keys and customer data. No production merge/deploy.
