# Implementation Plan: Quick photos and guest links

Date 2026-12-06. Spec: spec.md. Existing constitution 2.0.0 applies unchanged.

## Summary and technical context
Extend real customer editor and existing guest/media domains. React19/TypeScript/Vite,
Spring Boot4/Java27/JPA, PostgreSQL16/Flyway. No new dependency needed for CSV.
Existing photo upload validates signatures and ownership; designState/snapshots persist
image overrides. Extend rather than duplicate tables/services. Local 157 template assets
and uncommitted Control Center safety changes are preservation boundaries.

## Constitution check
PASS: existing domain reuse, server authorization/persistence, no implicit publication,
no external messaging, immutable applied migrations, real negative/DB/browser verification.

## Design and phases
1. Spec/contract/model and audit existing implementation.
2. Parallel: image quick mapping/upload/one history patch; guest backend/DB; guest UI/CSV.
3. Integrate publish-to-guests CTA and verify personalized public greeting/RSVP.
4. Full backend/build/lint, isolated DB and real browser desktop/mobile, then convergence.

Quick photos: explicit max20 files, slot assignment review, upload before mutation, imageUrl
only merge across nodes in one setPage history event. Preserve latest same-page edits;
reject removed/stale slots/scope, allow cancel, no automatic publish. Partial upload assets
may remain in owned library for reuse, but no partial design changes on failure.

Guest import: client RFC4180 parser supports BOM, comma/semicolon/tab, quoted fields/newlines,
2MB/500 rows. Canonical headers guestName,salutation,groupName; Vietnamese aliases allowed.
Server preview and commit independently validate all rows; commit rejects any invalid row.
SKIP exact normalized name+salutation+group duplicates in batch/existing invitation. Manual
entry still permits real homonyms. Pessimistic invitation lock serializes imports; no unique
name constraint. All guest mutations ownership checked. Revocation applies public and RSVP.

Target files: lovea-editor/EditorQuickPhotos + helper, LoveaEditorPage integration;
EditorGuestsPanel + guest CSV helper/styles, services/guestService; be/guest DTO/service/
controller/entity/repository, invitation repository locking, RSVP token filter; V19 migration.
Avoid concurrent edits to LoveaEditorPage: photo agent owns first, root integrates share CTA.

## Regression and rollback
Unit CSV parser/security export, quick patch preservation/undo, server invalid/truncated/bulk/
concurrency/ownership/token tests. DB V18->19 preservation and fresh full migration; real HTTP
round-trip with upload/save/reload/publish/guests/import/revoke/RSVP. Browser at 1440/390,
keyboard and file/error/loading states plus screenshot inspection. Full backend suite and
web production build, workspace integrity; retain previous changes without reset.
Rollback to prior app can leave additive timestamp columns; no migration rewrites/down
migration, no deletion of guest/RSVP/media records. No deployment production in scope.
