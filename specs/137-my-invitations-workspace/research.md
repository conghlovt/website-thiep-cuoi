# Research: Quản lý thiệp của tôi

## Decision: Keep the existing Lovea dashboard shell

**Rationale**: The current feature already owns the sidebar, account header, session gate, invitation collection, and the selected invitation services. Reuse keeps navigation and authentication consistent while matching the reference's information hierarchy.

**Alternatives considered**: Rebuild the dashboard as a standalone page; rejected because it would duplicate the authenticated shell and drift from Lovea's design system.

## Decision: Resolve a detail route only from the loaded owner-scoped collection

**Rationale**: `/api/v1/invitations/my-invitations` is already owner-scoped. Looking up route IDs through it prevents arbitrary IDs from being treated as owned. Device drafts are included only from the current browser's local draft store and are labeled local.

**Alternatives considered**: Fetch arbitrary IDs from the detail page; rejected because that risks IDOR and would bypass the existing owner-scoped collection boundary.

## Decision: Reuse existing service capabilities and show unsupported controls as unavailable

**Rationale**: `invitationService` supports get/list/publish/unpublish/delete; `guestService` supports guest management; `rsvpService` provides invitation-scoped responses. The editor restore helper provides the existing edit path. Quota and some share-metadata operations do not have clear per-invitation APIs, so the UI must not invent results.

**Alternatives considered**: Mock statistics or store business state in browser storage; rejected by the project constitution.

## Decision: QR rendering must stay local

**Rationale**: A QR image encodes a share URL and should not disclose that URL to a third-party rendering service. The repository already includes `src/utils/qrCode.ts`, a zero-dependency SVG generator used by invitation previews, so the dashboard can reuse it.

**Alternatives considered**: External QR image API; rejected for privacy and availability reasons. Adding a QR package; unnecessary because the local generator already exists.

## Decision: Tab state uses the URL query

**Rationale**: `/dashboard/invitations/:key?tab=guests` supports reload, back/forward, and sharing a selected tab without adding route complexity.

**Alternatives considered**: Component-only state; rejected because it loses the selected tab on reload.
