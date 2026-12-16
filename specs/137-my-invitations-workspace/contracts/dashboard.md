# Dashboard UI Contract

## Collection

- Status filters: all, published, draft, expired. Counts and visible items are derived from loaded invitations.
- Search matches invitation title and couple names without mutating underlying data.
- Sort choices operate on available fields (last updated, title, wedding date).
- Card actions preserve the invitation identity for edit, preview, copy, and management.

## Detail

- Route: `/dashboard/invitations/:key?tab=share|guests|responses|settings`.
- Tabs retain the selected invitation and keyboard-operable tab semantics.
- Share tab shows a public URL/QR only when the invitation is published and has a server URL. Copy/share failures are announced. Drafts show a clear publish/edit path.
- Guests are fetched and mutated through existing invitation-scoped service methods; device drafts show unavailable state.
- Responses and statistics use only responses matching the current server invitation ID.
- Settings use existing publish/unpublish/delete services. Destructive actions require confirmation. No unsupported per-invitation quota or expiry values are fabricated.
- Editing uses the existing restore helper. Not-found and API errors have recovery navigation and do not disclose other users' records.
