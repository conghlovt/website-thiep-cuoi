# CL52 crease opening and CL77 cover refinement

Date: 2026-12-01

## Requested result

- CL52 opens from the folds visible in its existing artwork.
- Refine the CL77 cover with Impeccable, preserving its photograph and copy.

## Implementation

CL52 uses complementary SVG masks traced along the curved right flap, including
the printed wax seal and ribbon tail. This flap pivots around the right fold;
the remaining cover follows around the left binding after 180ms. Dynamic text
stays whole on the body instead of splitting down the center. The 1080ms
sequence overlaps its exit fade, removes temporary masks/leaves on completion,
and retains the short stationary fade for reduced motion.

CL77 retains the source couple portrait and ivory/gray palette. Its photograph
now fills the upper cover, with restrained shading behind the existing heading.
The names, date, invitation, guest and button have clearer spacing and sizing.
A short centered rule separates the names from the date. The shadow is softer,
the CTA wider, and desktop hover tilt is disabled for this cover.

## Verification

- Production build passed. Lint passed with existing unrelated warnings.
- Chromium normal/reduced motion at 360x844, 390x844 and 1280x844: all 12 cases
  opened and reopened successfully, with no duplicate hero replay.
- Actual React website previews for both templates: long Vietnamese names and
  guest names fit, no measured text overflow, CTA touch height 44px, opening
  reveals interactive invitation content.
- Evidence: `tmp/cover-fold-final/report.json`, per-case filmstrips and PNG/JPEG
  frames; `website-report.json` and `website-CL52-long.png` /
  `website-CL77-long.png` in the same directory.
- Motion evidence uses CDP screencast with image decoding and font readiness
  checks. The Impeccable capture helper previously could not reach rest on the
  incumbent looping decoration. Instrumented screenshots verify sequencing,
  not physical-device frame rate.
- Graphify code map refreshed and HTML exported after the changes.
- Independent Impeccable motion review: **ship** for the captured CL52 opening
  and CL77 refinement at all three widths, normal and reduced motion. Its
  long-name fixture finding was corrected by writing the fixture as UTF-8 and
  rerunning both website captures; the refreshed CL77 image visibly renders
  Nguyễn Hoàng Hải Anh, Trần Nguyễn Hồng Phúc and Gia đình Nguyễn Minh Khánh
  correctly, with no measured overflow.

## Preview

- http://localhost:5173/template/thiep-cuoi-52/preview
- http://localhost:5173/template/thiep-cuoi-77/preview

Local integration only; no online deployment was requested in this followup.
