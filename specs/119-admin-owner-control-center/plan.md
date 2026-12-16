# Implementation Plan: Lovea Control Center

**Date**: 2026-12-06 | **Spec**: [spec.md](spec.md)

## Summary
Retain both React apps and the Spring modular monolith. Audit first, close public order
and identity exposure, then enable real Owner operations before connecting domains.
Never treat the existing demo as a production control plane.

## Technical Context
Java 27, Spring Boot 4.0.10/Security/JPA/Flyway, PostgreSQL 16; React 19/TypeScript/Vite/
Router/Tailwind. Reuse current components; no new backend or microservices.
Tests: JUnit/Mockito/MockMvc, existing isolated PostgreSQL QA, Playwright, builds/lint,
workspace integrity. Server lists default 20/max 100; no dashboard-wide media loading.
Record actual baseline rather than invent throughput. Single Owner initially.

## Constitution Check
PASS pre/post design: constitution 2.0.0 replaces historical demo authority/payment-publication
coupling; applied migrations unchanged, exact money and object authorization required,
no commercial policy changes, public/editor/assets preserved, no automatic deployment.

## Project Structure
Existing fe/admin, fe/web and be/src/main/java/vn/thiepcuoi domains remain. Add auth services
and per-domain API adapters in place. New migrations append after V17. Documentation lives
in this feature directory; see data-model.md, research.md, contracts/ and quickstart.md.

## Phase sequence and acceptance gates
0 Audit, baseline, spec and policy conflicts.
1 Security: first remove order/JWT exposure with regression tests, then bootstrap/MFA/
sessions/audit/protected routes. Production admin fails closed until real Owner auth exists.
2 Real dashboard/templates/invitations/customers/orders APIs and domain queries/writes.
3 Versioned plans, verified provider evidence, idempotent benefits/reconciliation/refunds.
4 Template versions, real previews, media references/jobs and compatibility-preserving changes.
5 Exact-money immutable ledger, expense/capital flows and financial reports.
6 Versioned safe CMS/SEO, support, privacy-safe analytics and actionable notifications.
7 Policy-approved marketing and isolated partners.
8 Monitoring, backup/recovery, CI, staging, performance/security and Owner release review.

Every phase requires acceptance tests, migration validation, rollback and change report.
Pending tasks remain unchecked. First access-control fixes do not complete Phase 1.
PREMIUM pricing conflict and provider configuration block later activation, not safety fixes.

## Regression and rollback
MockMvc anonymous/USER/OWNER, locked/deleted/malformed identities, cross-user checkout/order,
no mock mutation; existing OAuth/RSVP regression. Exact configured CORS origins only.
Full backend tests, both builds, admin lint and workspace verification. Render changed
production gate at 1440/390 px; keyboard and retry/error semantics. DB checks recorded
separately from mocked tests. Roll back app images without reopening public payments;
additive account-status migration may remain. Never destructively downgrade customer data.
