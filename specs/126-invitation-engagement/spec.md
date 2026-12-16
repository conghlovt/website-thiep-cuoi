# Invitation personalization and guest engagement

Keep the existing three service plans, prices, template artwork and persisted invitations. Fix shared bride/groom names across source, cover, editor, preview and published document. Quick replacement must detect faces locally, preserve faces in the destination aspect ratio, retain masks and motion, and support undo/manual adjustment; explain when detection fails.

Confirmed clarification: wishes appear both in an inline guestbook (form plus public wishes) and as individual floating messages. Desktop uses two columns where space permits; mobile stacks and keeps controls clear. Match each template's colors. Remove Share from the guest response toolbar. RSVP and wishes use the existing backend, honor settings, moderation, guest token and errors; previews never write real responses.

External/uploaded music and private per-guest links require active VIP benefits, enforced by the API and reflected in UI. Built-in music remains available. Preserve immutable package history and existing data. Remove only code superseded by this change.

Acceptance: verify synchronization on representative legacy and V5 templates; test crop geometry and actual detection; render desktop/mobile guestbook, toast and RSVP; verify real request payloads, failure states and moderation; verify plan bypasses are rejected server-side.
