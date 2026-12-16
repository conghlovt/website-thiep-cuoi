# Guest and quick-photo contracts

Prefix /api/v1/invitations/{invitationId}/guests. Bearer user, owned invitation on every call;
foreign/missing returns404. ApiResponse envelopes. Existing GET list/POST create/DELETE id
retained. Manual input {guestName,salutation,groupName}; limits150/80/100 and trim/default “Bạn”.

New endpoints:
- PUT /{guestId}: same input, return GuestResponse.
- PATCH /{guestId}/sent: {sent:boolean}, return GuestResponse.
- POST /{guestId}/revoke, /regenerate: return GuestResponse; random token rotate on regenerate.
- POST /imports/preview: {rows:[{guestName,salutation,groupName}]} max500, return
  {rows:[{rowNumber,guestName,salutation,groupName,duplicate,errors:string[]}],validCount,duplicateCount}.
- POST /imports: same {rows}; SKIP exact normalized duplicates by default; status201 and return
  {created:GuestResponse[],skippedCount:number}. Invalid rows ->400 and zero writes.

GuestResponse adds linkRevokedAt,lastOpenedAt nullable ISO UTC to existing id/invitationId/
guestName/salutation/groupName/inviteToken/isSent/openCount. Client treats isSent explicitly.
Public GET /invitations/public/{publishedSlug}/guest/{token} retains minimal name/salutation/
greeting only; revoked/foreign/unpublished token fails404. RSVP independently rejects revoked.
Regeneration resets isSent=false; it preserves the guest ID and existing responses.

Public canvas page shows the server recipient greeting in the existing shared engagement
bar when enabled. Existing native-cover personalization hooks remain; templates without
such a hook keep their artwork/animation and use the shared greeting instead. Generic
URLs without guest context do not get a fabricated recipient name.

No multipart file upload required: client parses CSV, server validates semantic rows again.
UTF8 BOM export quotes cells and neutralizes formula prefixes. Link uses published slug+g
opaque token, never a guest name query. Only publish-confirmed records are shareable.

Quick photo reuses POST /api/v1/media/upload and PUT invitation existing revision/snapshot
contract. Batch client commits imageUrl-only patch after upload success, one undo event.
No new photo endpoint or table, no automatic publication or data-URL authoritative storage.
