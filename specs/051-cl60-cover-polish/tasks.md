# Tasks and verification

- [x] Inspect current CL60 and retain pink envelope identity.
- [x] Increase names/date/guest typography and safe boxes.
- [x] Replace image button with live burgundy button; minimum hit height verified at 44px.
- [x] Inspect desktop and mobile screenshots, including long Vietnamese names at 360px.
- [x] Verify source names Mai Lan / Tuấn Minh and date 28/05/2026.
- [x] Test keyboard opening and replay at 360×800, 390×844, 1440×900.
- [x] Test reduced motion at 390×844; archived curtains hidden and content retains height.
- [x] TypeScript project check succeeds.

Evidence: `.impeccable/review/cl60-polish/`, `tmp/cl60-long-*.png`, `tmp/check-cl60.cjs`.
Limits: Chromium emulation; no physical-device, Safari or synthesized swipe testing. Opening motion itself is unchanged by this typography/button refinement.
