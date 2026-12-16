# Implementation Plan: Lovea commercial packages

**Feature**:123-pricing-entitlements | **Date**:2026-12-08 | **Spec**:[spec.md](spec.md)

## Summary
Refactor existing modular monolith; reuse pricing_plans/pricing_plan_versions, entitlement_grants, pricing_orders, payments/events/ledger and existing owner audit. Central PlanEntitlementService controls account packages and backend guards; preserve old non-equivalent purchased terms. Public pricing and customer/editor/admin consume the same APIs. Do not create another subscription/payment system.

## Technical Context
Java27/SpringBoot4.0.10/Security/JPA/JDBC/Flyway/PostgreSQL; React19/TypeScript/Vite/Lucide in fe/web and fe/admin. JUnit/Mockito/real PostgreSQL integration; node/CDP browser and build/lint. Existing ports5183/5184/8093. No unnecessary dependencies. New Excel/image-render dependencies only if no equivalent exists and actual feature implementation requires them.

## Constitution Check
Pass: backend authority, verified evidence, explicit publish intent, append-only payments and snapshots, reason/MFA/audit, preserved data/migrations/assets, single owner. Production deployment remains distinct and unapproved.

## Project Structure
be/.../plan/ central permissions/current package/expiration/errors; existing invitation/guest/rsvp/order/admin services integrate guards; additive V24+ migrations. fe/web/features/billing plus existing pricing/account/editor/renderer; existing fe/admin plan/customer/order UI. specs123 includes research/model/contracts/tasks. THIEP_CUOI_ONL/docs contains ten handover docs.

## Design & Dependencies
Extend existing entitlement_grants for Free/lifecycle, nullable order_id but unique paid activation; account first_free_published_at persists after deletion. Lock users before quota/activation; lock invitation for guest batches. Preserve Premium as inactive historical sale and old Basic versions. Purchased benefits, not current config/user label, drive permissions. Authenticated entitlement matrix stays separate from narrow public pricing. See contracts/api.md.

Policy/model → guards and commerce in parallel against stable PlanEntitlementService → UI/editor/guest/owner integrations → cleanup/security/regression/handover. Parallel tasks have separate file ownership, no overlapping edits.

## Verification & Rollback
72h/deletion/republish, leap day, concurrency, BOLA, private tokens, replay/mismatch/late/stale payment, immutable legacy receipts; isolated real Postgres before touching operational schema. Forward-only migrations; backup restore for full rollback, never reset or rewrite historical migrations. Do not claim real-bank verification from mocks.
