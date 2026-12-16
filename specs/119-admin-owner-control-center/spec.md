# Feature Specification: Lovea Control Center

**Feature Branch**: current workspace branch (no branch switch)
**Created**: 2026-12-06
**Status**: Specified; phased implementation in progress, not production accepted
**Input**: Owner master request, preserved in [source-request.md](source-request.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Secure ownership and customer isolation (Priority: P1)

One Owner operates one Control Center. Anonymous visitors and customers cannot access
Owner capabilities; customers can only inspect and purchase for their own records.

**Why this priority**: Unauthorized payment or personal-data access blocks release.
**Independent Test**: Exercise anonymous, customer, Owner, locked, revoked and expired
identities against every protected route and direct API call.
**Acceptance Scenarios**:
1. **Given** an anonymous visitor or customer, **When** they request Owner data,
   **Then** access is denied before any private data is returned.
2. **Given** another customer's order/invitation, **When** a customer requests or
   attaches it to checkout, **Then** no record or entitlement is disclosed or changed.
3. **Given** a locked account, revoked session or removed role, **When** an old login
   is reused, **Then** the removed authority cannot be exercised.
4. **Given** an Owner account, **When** signing in, **Then** a second factor is required;
   recovery codes work once, and logout/all-device revocation take effect.

### User Story 2 - Operate real core records (Priority: P1)

Owner manages dashboard, templates, invitations, customers and orders using persistent
records, searchable and paginated, with truthful loading, empty and failure states.

**Why this priority**: The current demo cannot operate a business.
**Independent Test**: Change a permitted record, refresh, sign in in another browser,
and verify the same stored result; simulate network/validation/conflict failures.
**Acceptance Scenarios**:
1. **Given** no records, **When** opening a module, **Then** an empty state appears
   without fabricated metrics or silent fallback to demo data.
2. **Given** a failed save, **When** the server rejects it, **Then** no success toast appears.
3. **Given** an existing invitation, **When** a template is republished, **Then** the
   invitation's version, crop, animation and published URL remain intact.

### User Story 3 - Receive payments and manage Owner finances (Priority: P1)

Verified transfers grant purchased benefits once. Owner can reconcile exceptions and
record evidenced refunds, expenses and capital separately from revenue.

**Why this priority**: Revenue and purchased access must be correct.
**Independent Test**: Duplicate and concurrently deliver transfers, mismatch amount or
receiver, refund in parts, change prices, and verify ledger and entitlement totals.
**Acceptance Scenarios**:
1. **Given** duplicate payment evidence, **When** processed repeatedly, **Then** exactly
   one payment, revenue posting and benefit grant result; the invitation stays unpublished.
2. **Given** a receiver/amount/reference mismatch, **When** received, **Then** it awaits
   reconciliation and is not counted as paid revenue.
3. **Given** a paid order, **When** prices change, **Then** its price and benefits remain
   those purchased; total evidenced refunds cannot exceed the paid amount.
4. **Given** Owner capital, **When** reporting, **Then** it increases financing cash flow
   without increasing revenue or operating profit.

### User Story 4 - Preserve content and media safely (Priority: P2)

Owner versions templates, validates previews and media, and assists customers only with
a reason, bounded permission, history and a recovery path.

**Independent Test**: Publish/rollback a template; replace images; attempt deletion of
referenced media; play/close demo video on desktop/mobile.
**Acceptance Scenarios**:
1. **Given** referenced media, **When** deletion is attempted, **Then** deletion is refused.
2. **Given** a new template revision, **When** validation fails, **Then** it cannot replace
   the published revision and existing invitations continue working.

### User Story 5 - Operate and expand sustainably (Priority: P2)

Owner manages content, SEO, support, analytics, alerts and system recovery. Partner and
marketing features activate only with defined commercial rules.

**Independent Test**: Follow alerts to a resolvable item, restore a backup in isolation,
publish/rollback safe content, and verify private invitations remain unindexed by default.
**Acceptance Scenarios**:
1. **Given** a failed job/backup, **When** observed, **Then** a deduplicated actionable
   alert identifies the affected operation without exposing private content or secrets.
2. **Given** no approved partner policy, **When** accessing expansion features,
   **Then** no subscription, commission or white-label benefit is silently activated.

### Edge Cases

- Malformed/signed-but-invalid identity, deleted account, role removed during a session.
- Duplicate/out-of-order webhook; concurrent refund; expired checkout; receiver unset.
- Backend unavailable, browser offline, forbidden access, optimistic conflict and stale page.
- Existing template/editor schema versions, missing assets and interrupted video jobs.
- Restoring backups with media consistency; private invitations excluded from public indexing.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Audit each module across UI, API, persistence, security and tests; classify
  COMPLETE, PARTIAL, MOCK, MISSING, BROKEN or UNVERIFIED with evidence.
- **FR-002**: Use a single Owner Control Center; prevent self-registration of privileged roles.
- **FR-003**: Enforce current valid roles, account status, object ownership and deny anonymous
  private access. Remove production mock confirmation and synthetic checkout identities.
- **FR-004**: Provide controlled Owner bootstrap, TOTP, hashed recovery codes, revocable
  sessions, refresh rotation, all-device logout, rate limits and sensitive-operation reauthentication.
- **FR-005**: Persist sanitized security and sensitive-business audit history; no ordinary edit/delete.
- **FR-006**: Replace production demo data module by module; maintain search, pagination,
  filters, export controls, error states and server-confirmed success feedback.
- **FR-007**: Version templates, validate publication, preserve customer versions and assets;
  support controlled rollback and reasoned customer assistance.
- **FR-008**: Protect customer/guest/media data; validate file content and references; support
  image/video processing, retries and storage adapters without destructive replacements.
- **FR-009**: Verify payment evidence, receiver, amount and unique reference; reconcile exceptions;
  grant benefits and post revenue once without implicitly publishing invitations.
- **FR-010**: Manage versioned plans and benefit snapshots without changing current pricing
  or retroactively removing paid benefits; support expiration, renewal and upgrade.
- **FR-011**: Record evidenced bounded refunds, immutable corrections, operating expenses,
  capital and cash reports; use exact monetary arithmetic and state formulas.
- **FR-012**: Provide safe versioned CMS, metadata, redirects and private-by-default indexing.
- **FR-013**: Provide support tickets, consent-aware marketing and policy-gated isolated partners.
- **FR-014**: Collect privacy-safe funnel analytics, actionable deduplicated notifications,
  real health/job/release data and tested backups with measured recovery results.
- **FR-015**: Retain Liquid Glass identity and public/editor behavior; verify keyboard, focus,
  contrast, reduced motion and desktop/tablet/mobile layouts.
- **FR-016**: Separate environments; validate migrations, regression, security, load baseline,
  backups, staging smoke and approval before production merge/deploy.

### Key Entities

Account/role, session, MFA/recovery, audit event, template/version, invitation/version,
guest/response, media/reference/job, plan/version/benefit, order/payment/webhook/refund,
ledger/expense/capital, support ticket/message, content/version/metadata, coupon/campaign,
partner/membership, analytics aggregate, setting/flag/notification/job/backup.
Existing entities must be reused; this list does not mandate duplicate tables.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All audited modules have evidence and a truthful status; zero mock modules
  are represented as production complete.
- **SC-002**: All specified anonymous/customer cross-account and privileged-access scenarios
  fail without disclosing or mutating another account's data.
- **SC-003**: Replayed payments produce one grant/posting; refunds never exceed the payment;
  capital is excluded from revenue in all financial test cases.
- **SC-004**: Core changes survive refresh and a second browser with no browser business-data dependency.
- **SC-005**: Existing public invitation/editor regression cases pass; each phase records
  acceptance, rollback, test results and unresolved external dependencies.
- **SC-006**: Recovery is demonstrated in an isolated environment and measured; release is
  withheld while any mandatory production gate remains unmet.

## Assumptions

- Latest master request supersedes the historical frontend-only scope and demo payment behavior.
- Existing customer Google sign-in stays supported. Facebook remains disabled per feature 102;
  no new provider is enabled merely because the master prompt lists it.
- Only OWNER and current customer permissions activate initially; future role names grant nothing.
- Existing prices/benefits are evidence to preserve, not permission to invent new business policy.
- Provider credentials and production access are external dependencies, never synthesized.
- Work proceeds sequentially by the nine phases in the master request. A phase marked
  PARTIAL does not authorize skipping its release gates or claiming later phases complete.

## Clarifications — 2026-12-06

Scope, role activation, deployment approval and preservation requirements are explicit in
the supplied request. No blocking product question is needed for the audit or immediate
access-control fixes. Partner commissions, retention/RPO/RTO targets and production provider
configuration remain decisions to resolve before their respective implementation/release.

- Owner decision: PREMIUM price is 299000 VND (2026-12-06). Apply to new offers/orders; preserve past order amounts.

