# Implementation and verification

- [x] Increase names, date and invitation typography within clear paper area.
- [x] Narrow guest safe area to avoid right curved edge; inspect long Vietnamese names at 360px.
- [x] Replace baked button layer with live button, minimum height measured at 44px.
- [x] Verify source names Hải Anh / Hồng Phúc, date 29/11/2026.
- [x] Inspect desktop/mobile closed screenshots.
- [x] Test keyboard open and replay at 360×800, 390×844, 1440×900; content remains present, no curtain overlay.
- [x] Test reduced motion at 390×844.
- [x] TypeScript project check passes.

Evidence: `.impeccable/review/cl77-polish/`; shared diagnostic `tmp/check-cl60.cjs 77` (output filenames retain cl60 prefix).
Limits: Chromium emulation, no physical-device/Safari/swipe verification. Existing opening motion unchanged.

## Follow-up after cover review

- Reduced portrait height from 1010 to 825 design units, added an inset paper margin.
- Reduced WEDDING size and increased couple-name size to restore hierarchy.
- Increased supporting text to 44–48 design units; separated guest block and button.
- Final desktop/mobile captures: `.impeccable/review/cl77-polished-final/`.
- Re-ran shared diagnostic at 360, 390 and 1440 widths, keyboard/replay and reduced motion. TypeScript project check passed.
