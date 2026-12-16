# Implementation plan

1. Add a discoverable editor panel backed by the existing `qrBankAccounts` settings and authenticated media upload. Keep confirmation tied to the exact settings being published.
2. Connect source gift triggers and a fallback trigger to a single accessible dialog that renders configured media safely. Prevent legacy sample QR dialogs from replacing configured data.
3. Change public snapshot validation and serialization only after checking media ownership, enabled state and explicit confirmation; preserve privacy of unrelated media and backward compatibility.
4. Exercise editor, preview, published snapshots, account switching, unpublish, and media authorization with representative templates and real test assets. Run a security diff review.

