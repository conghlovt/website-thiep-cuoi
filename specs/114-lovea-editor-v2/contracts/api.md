# Invitation contract V2
GET /invitations/public/{slug}: published snapshot only, no owner drafts.
GET /invitations/my-invitations and /{id}: authenticated owner, latest draft plus publication metadata.
POST /invitations/drafts: authenticated new draft with canvas envelope, never public.
PUT /invitations/{id}: owner-only existing identity; expectedRevision and clientRevision; conflict409; never publishes.
POST /invitations/{id}/publish: owner validation and expected revision; atomic snapshot; returns actual slug/revisions.
POST /invitations/{id}/unpublish: owner-only; public becomes unavailable, versions remain stored.
PATCH /invitations/{id}/template and DELETE: owner-only, never create unknown IDs.
Media: authenticated owner upload/list/usage; private draft read authorized, public read only via published reference. Preview forms are sandboxed.
