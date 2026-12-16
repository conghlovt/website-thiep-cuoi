# Wedding gift QR configuration

## Goal

An invitation owner can set and replace their own bride and groom QR images in the editor. Guests can open the configured gift box in both preview and the published invitation, including templates with an existing gift box and templates without one.

## Acceptance

- Upload and replace each QR using the authenticated media library. Do not fabricate bank details or treat a demo QR as a real payment destination.
- The owner explicitly enables the gift feature and confirms the displayed recipient information before publication. A change invalidates confirmation.
- Existing gift elements remain present and open the configured content; templates without a gift element get an accessible entry point when enabled.
- Preview displays the same configured QR as the version to be published. Empty or failed uploads show clear recovery states.
- Public snapshots expose gift data and media only when explicitly enabled and confirmed. Old unconfirmed drafts remain disabled. Publishing, unpublishing, replacing an image, and account switching preserve existing ownership and revision boundaries.
- Cover desktop and mobile, keyboard operation, existing gift interactions, and multiple template families with Playwright and security review.

