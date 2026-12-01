# Verification status

## Completed
- All 12 artwork files match the original CL12 V6 backgrounds byte-for-byte (SHA-256 manifest included).
- All six changed/new TypeScript modules parse using Node 24 stripTypeScriptTypes.
- Verified serialized installer has no external module references; layout data is included inside the installer.
- Added Playwright fixture coverage for 12 templates at 390x844 and 1280x800, idempotency, long guest names, inert injected text, image decoding, keyboard opening, shared open/close, suppression of previous gates, and reduced motion.

## Blocked / not claimed as passed
Browser assertions have NOT run. The local /usr/bin/chromium launcher points to a missing /usr/lib/chromium/chromium binary. Playwright browser download returned HTTP 403 under this environment's network restrictions.

Full application build, real invitation playback, audio, and visual QA have NOT been verified. This checkout contains the modified modules; legacy invitation HTML/media are ignored by the repository and not present in this environment. Run the included browser fixture, frontend lint/build, and actual 12-template smoke tests in the full project before merging.

## Review
This change should remain a draft until browser verification and actual template review pass. No production deployment or merge has been performed.
