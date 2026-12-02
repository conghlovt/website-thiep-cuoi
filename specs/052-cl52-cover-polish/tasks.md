# Implementation and verification

- [x] Move CL52 names into the clear upper-right paper area, away from the red rose.
- [x] Increase date/invitation/guest type and keep guest text away from ribbon tail.
- [x] Use a live burgundy button with verified minimum 44px hit height.
- [x] Verify names and date from source content.
- [x] Inspect desktop/mobile and 360px long-name screenshots.
- [x] Verify keyboard opening, replay, reduced motion and underlying content visibility at 360/390/1440 widths in Chromium.
- [x] TypeScript check passes before final box-only refinement.

Evidence: `.impeccable/review/cl52-polish/`; verification script `tmp/check-cl60.cjs 52` (shared diagnostic, filenames retain cl60 prefix).
Limits: no physical mobile device or Safari verification. Existing motion sequence unchanged.
