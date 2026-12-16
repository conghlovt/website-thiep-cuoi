# Implementation Plan: Quản lý thiệp của tôi

**Branch**: `137-my-invitations-workspace` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

## Summary

Rework the account invitation list and add an invitation-scoped management view matching the supplied CineLove reference. Keep Lovea branding and existing backend authority. Use existing invitation, RSVP, guest, editor restore, and browser share APIs; no simulated metrics or new backend contract.

## Technical Context

**Language/Version**: TypeScript 5, React 19, Vite, React Router 7  
**Primary Dependencies**: Existing Lucide React, application services and dashboard components  
**Storage**: Spring Boot API/PostgreSQL for account records; device drafts remain local editor records  
**Testing**: TypeScript build and Vite production build; inspect desktop/mobile rendered UI and interactions  
**Target Platform**: Responsive desktop and mobile browsers  
**Project Type**: Frontend web application  
**Performance Goals**: Avoid extra requests when switching detail tabs; preserve existing bounded RSVP fetch concurrency  
**Constraints**: Owner-scoped records only; no invented public URL, quota, guest, or engagement data; no unnecessary dependency  
**Scale/Scope**: Account invitation collection and four tabs for one selected invitation

## Constitution Check

- Feature stays in `fe/web/src/features/account-dashboard`, reusing domain services: PASS.
- Maintain keyboard/focus states, contrast, responsive layout and real loading/empty/error states: REQUIRED.
- Server remains authority for account invitations and permissions; device drafts are clearly labeled and local: PASS.
- Preserve editor, routes, template assets and unrelated workspace changes: REQUIRED.
- TypeScript, production build, visual viewport review and workspace integrity are release gates: REQUIRED.
- No new dependency unless an existing QR renderer cannot satisfy the requested QR view: PASS (verify before implementation).

## Design Decisions

See [research.md](research.md), [data-model.md](data-model.md), [contracts/dashboard.md](contracts/dashboard.md), and [quickstart.md](quickstart.md). The detail route is nested under `/dashboard/invitations/:key`; `?tab=` preserves tab state on reload. Item lookup is always against the already loaded owner-scoped dashboard collection. All mutations use existing owner APIs and explicit confirmation where destructive.

## Project Structure

```text
THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/
  AccountDashboard.tsx             # invitation route and detail view composition
  DashboardCollections.tsx         # list search, status filters, sort and card actions
  InvitationManagementPage.tsx    # invitation-scoped share/guest/response/settings tabs
  dashboard.css                   # responsive presentation and interaction states
THIEP_CUOI_ONL/fe/web/src/services/
  invitationService.ts             # existing owner-scoped invitation API
  guestService.ts                  # existing guest API
  rsvpService.ts                   # existing RSVP API
```

**Structure Decision**: Extend the existing feature-sliced account dashboard and service contracts; do not add backend or dependency surface for this UI change.

## Complexity Tracking

No constitution violations.
