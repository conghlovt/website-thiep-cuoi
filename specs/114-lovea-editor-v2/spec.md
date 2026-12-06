# Feature Specification: Lovea Wedding Invitation Editor V2

**Feature Branch**: `feat/lovea-editor-v2-20261205`
**Created**: 2026-12-05
**Status**: Specified
**Input**: [Full user request](request.vi.md), retained without narrowing scope.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Safe drafts, publication and ownership (Priority: P1)
An owner can synchronize draft revision15 between devices while guests still see published revision12. Other accounts cannot read or mutate this invitation.
**Independent Test**: two accounts and two browser sessions; publish, save another draft, reopen remotely, attempt cross-owner GET/PUT/publish/delete/template switch.
**Acceptance Scenarios**:
1. Given a published invitation, saving a draft changes only the private version; a successful publish atomically replaces the public snapshot.
2. Given another owner's ID or no login, mutation/read fails without creating an entity with that ID.
3. Given stale revision or failed publish, the latest private/public versions remain intact and no false success appears.

### User Story 2 - Correct editing with original design preserved (Priority: P1)
Shared data and canvas edits synchronize explicit bindings; detach/relink, template switching, full undo/redo and backup restoration retain roles and independent events.
**Independent Test**: TC001-011,017-019,023-026 in request.
**Acceptance Scenarios**:
1. Name/date/media edits reach linked nodes; a detached node alone changes until reconnected.
2. Only events opting into main-date sync change; calendars, masks, layouts and motion keep original identity.
3. Undo/redo/restore include shared data, overrides, settings, template reference and media as one new revision.

### User Story 3 - Guided and advanced editing (Priority: P2)
Seven resumable, skippable guided steps and advanced controls use one document and history. Unsupported controls stay hidden. Mobile uses touch-friendly sheets/navigation.
**Independent Test**: complete a draft in both modes, refresh and resume on another session without duplicate draft or canvas reset.

### User Story 4 - Real media, utilities and guests (Priority: P2)
Owners manage uploaded media and token-based guests; preview forms are sandboxed; unconfirmed demo bank accounts never publish. Assets referenced by drafts/public/history cannot be deleted.
**Independent Test**: media ownership/private draft access, upload/crop/restore, guest token isolation, RSVP/wishes preview and demo QR rejection.

### User Story 5 - Whole-catalog evidence and maintainability (Priority: P3)
Each active template has capabilities, source identity and independent regression results across six states, plus operational docs and measured performance.
**Independent Test**: compare active catalog IDs with six-state reports and explicitly count passed/failed/blocked templates.

### Edge Cases
Offline/quota, account change during save, two tabs/devices, conflict, duplicate/changed slug, unknown template, demo QR, legacy Base64, long Vietnamese names, leap years/lunar dates/timezones, independent events, missing capabilities, publish/upload failure, virtual keyboard and reduced motion.

## Requirements *(mandatory)*
The request sections1-34, AC001-AC020 and TC001-TC026 are authoritative acceptance details. No example manifest/data is copied into live templates.

- FR001: Preserve template IDs, source defaults, fonts, geometry, imagery/masks/layers and all original animation characteristics unless intentionally edited.
- FR002: Declare manifest sections/nodes/bindings/capabilities/protected attributes and unresolved nodes; distinguish shared data, overrides, defaults, runtime and publication.
- FR003: Support bidirectional explicit bindings, detach/relink and role-based mapping; never infer roles from position when verified bindings exist.
- FR004: Support independent wedding events, linked calendars/countdowns, Vietnamese lunar calculation and consistent Google Calendar/ICS with timezone.
- FR005: Full history, redo, safe backup/restore and template switching never carry incompatible node/layout state.
- FR006: Synchronize latest drafts, use optimistic revisions, account-scoped local storage, offline recovery and explicit conflict handling.
- FR007: Enforce ownership and authenticated mutation for invitations/media/guests; public read/forms only where allowed, with safe inputs and no shared default owner.
- FR008: Validate publication using capabilities, provenance, ownership/entitlements, media and QR; use server slug and atomic server snapshots, retaining prior public revision on failure.
- FR009: Guided/advanced, sidebar, inspector and responsive preview use real latest data; no fake controls or sandbox writes to real guests.
- FR010: Reuse/upgrade media storage with library, thumbnail, ownership/privacy and non-destructive Base64 migration.
- FR011: Implement supported music, covers, motion, guest personalization, RSVP, wishes, gifting and management as specified in request.
- FR012: Refactor incrementally, protect unrelated pages/admin/auth, never destructively migrate or push/deploy production without authorization.

### Key Entities
InvitationDocument, TemplateManifest, SharedData, DesignOverride, WeddingEvent, MediaAsset/Reference, GuestToken, DraftVersion, PublishedSnapshot, HistoryTransaction, Backup, ValidationIssue.

## Success Criteria *(mandatory)*
- SC001: All26 TC scenarios have evidence; failed or untested items stay open.
- SC002: Every active catalog template has separate results for original, untouched editor, edited information, changed image, preview and published states.
- SC003: Draft changes never alter a guest's published version; wrong owners cannot read/write and stale saves never silently overwrite.
- SC004: Linked names/dates/media remain correct after refresh/mode/template/history changes; untouched template identity and animation remain intact.
- SC005: Verified320/375/390/430/768/1024/1440/1920 layouts and keyboard/touch paths have no inaccessible actions or lost inputs.
- SC006: Builds, relevant tests, migration/rollback guides and honest template/performance/security reports are reproducible.

## Assumptions and Dependencies
Preserve uncommitted112/113. Keep existing email/Google; do not restore Facebook explicitly removed earlier. Apply only evidenced commercial entitlement rules, recording missing policy instead of inventing one. Consent/provider and unavailable physical/browser checks are reported honestly. The vault is reference material, not a replacement for AGENTS or template motion. No Spec Kit extension hooks were configured at start.
