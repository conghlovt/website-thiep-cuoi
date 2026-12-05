# Feature Specification: Compact account screens and real social sign-in

Date: 2026-12-04. Scope: public login/register routes, their mobile header menu, backend Google/Facebook authentication. Preserve Lovea Wine/Ivory identity and existing email authentication, About, catalog, editor and invitation data/animations. No deployment, commit or external app creation is authorized by this implementation task.

## User Scenarios & Testing

### User Story 1 — Reach authentication on mobile (P1)
At 320–900px a visitor sees the brand, alternate login/register action and a compact menu with native navigation, correct current state, 44px targets, Escape/focus return and outside dismissal. Other routes keep their current header.

### User Story 2 — Complete a compact account form (P1)
Login/register controls appear near the top without a tall decorative photo or long promotional sections pushing fields offscreen. Keep real email/password fields, validation, consent, password visibility, pending/error states and current account session behavior. Desktop may retain a smaller meaningful photograph. Vietnamese inputs stay16px on mobile.

### User Story 3 — Sign in through real providers (P1)
Only configured providers initiate the actual Google/Facebook authorization flow. Server owns code exchange, identity validation and provider secrets. After a successful flow, the same AuthResponse/session storage used by email authentication opens `/pages`. Cancellation, denied permission, expired flow, missing/unverified email and existing-email collision show useful messages. No fabricated success, client-side secret or token in redirect URLs.

### Edge Cases
Provider configuration absent/partial, provider-status endpoint offline, expired/replayed completion, unexpected Origin, external email collision, repeated provider login, OAuth denial, account mode changes while pending, password manager/autofill, narrow viewport, long Vietnamese errors and reduced motion.

## Requirements

- FR01: Scope styles to account surfaces and auth-header class; retain the existing world.
- FR02: Keep email authentication API and local token/session contract working.
- FR03: `GET /api/v1/auth/oauth/providers` reports actual enabled state and start URL; missing credentials never produce a working-looking fake login.
- FR04: Server-owned authorization code/state with Google OIDC and Facebook user identity. Conditional client registration, minimal scopes, stable provider subject, unique identity ownership and no automatic linking by email.
- FR05: Fixed configured frontend redirect to `/dang-nhap?oauth=success` or a finite error code. Store pending identity in a temporary HttpOnly server session for60s; never place provider/app access tokens in URLs or browser storage.
- FR06: `POST /api/v1/auth/oauth/exchange`, browser credentials included, exact configured Origin required, atomically consumes pending identity and returns existing `{token,user}`. Reject replay, expiry or missing session.
- FR07: Keep API JWT chain stateless; OAuth session chain limited to authorization/callback routes. No password/account-data changes outside what social account creation needs.
- FR08: Provider secrets only in backend environment; do not log/display them. Supply an example config and exact provider console callback instructions.
- FR09: Real provider end-to-end acceptance requires application credentials and console allowlists controlled by the user. Tests may use controlled provider stubs but must be labeled; missing external setup is reported honestly.

### Key Entities
User (existing), OAuthIdentity(provider,subject,user), transient pending authentication handoff/session, provider availability response. Keep provider subject as identity; email is an attribute, not a linking credential.

## Success Criteria

- SC01: Actual renders on320/360/390/820/1440 have no overflow; mobile fields/buttons are visible with much less introductory height than baseline.
- SC02: Native keyboard/touch menu and forms, validation, pending/error, callback success/error/retry and reduced-motion states verified.
- SC03: Backend tests verify stateful OAuth isolation, enablement, stable identity, unsafe collision/missing-email handling, Origin, expiry and single-use completion; existing auth remains compatible.
- SC04: TypeScript/build/lint, relevant backend tests, source security review and Graphify refresh completed, with pre-existing failures separately recorded.

## Assumptions
Existing local FE5183/BE8093 and API proxy are retained. Audit found no configured provider keys or OAuth implementation. The user confirmed: “Chưa có, làm sẵn tích hợp và hướng dẫn tạo khóa”. This delivery therefore completes implementation/tests/setup guidance; live Google/Meta consent is an external activation step after the user creates their applications, not a claim required for this preparation delivery.
