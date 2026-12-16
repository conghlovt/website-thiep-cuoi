# Validation

Use existing be/mvn.cmd verify; web npm run lint/build; python scripts/verify-workspace.py.
Run added opt-in DB test with explicit local DB URL and disposable schema (never working
schema); document results and cleanup. Start QA server on separate ports preserving running
services. Sign in test-only account, create/load real template, batch upload/save/reload,
publish, import CSV preview/commit, reload list, open guest link and revoke it. Verify
foreign account denied and no partial write from invalid CSV. Test1440/390 screenshots,
keyboard, error states and clipboard/export values. No production account/credentials.
