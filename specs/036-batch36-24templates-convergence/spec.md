# Batch 36: 24 CineLove templates

Created: 2026-11-20. Status: Follow-up in progress.

## Scope

CL-082, CL-108, CL-093, CL-077, CL-105, CL-094, CL-078, CL-099,
CL-089, CL-065, CL-096, CL-059, CL-097, CL-090, CL-086, CL-117,
CL-148, CL-165, CL-051, CL-147, CL-160, CL-123, CL-128, CL-136.

The user's latest A–D requirements govern this batch. Prior batch completion
claims are not evidence for these templates. Preserve each template's design,
fonts, content, motions, and saved editor overrides.

## Requirements

- FR-001: Opening covers work with pointer, touch and keyboard; cover renders
  before content. Opening starts original music and ordered hero motion.
- FR-002: Preserve background → frame → photo/widget → text choreography.
  Measure opened nodes with getBoundingClientRect; correct text/photo collisions,
  clipped text, excessive whitespace, typos, script font blur, widget overflow,
  countdown layout, timeline separation and calendar contrast/alignment.
  Countdown values must use each node's configured wedding date/time in Vietnam
  time, never an offset from page load. Calendars for CL-099/105 must agree with
  their ceremony/countdown date, and CL-089 footer notes must reflow without overlap.
- FR-003: Maps use correct venue and offer a fallback link. RSVP name,
  attendance and guest count accept pointer/touch/keyboard input.
- FR-004: Inspect all photos, including embedded crop SVG images, for
  cinelove.me and retouch scars. Local repairs preserve faces/crop and must be
  registered through build-clean-image-manifest.py and import-cinelove-source.py.
- FR-005: Catalog thumbnails load. Real mouse hover scrolls authentic CineLove
  content with inViewVisibleRatio >= 0.85 and no broken images; Chung Doi keeps
  its long listing image. Preview resources release on exit/offscreen/page change.
- FR-006: Detail modal has scrolling preview, edit and video actions, neutral
  loading state, initially closed cover at top, click opening/music/autoscroll.
  User interaction pauses autoscroll and floating Play resumes current position.
  No obsolete pink open/pause/replay controls. Closing releases audio/iframe/timers/listeners.
- FR-007: Shared 24-message seed supplements old sessions without replacing
  saved data. Opened previews show sequential rising shortened bubbles and a
  bottom wish input, approximately one-third viewport, hide/show, pink glass
  background and readable brown text. Demo submit preserves drafts, reports
  demo-only limitation and sends/adds nothing; live invitations remain usable.
  Honor reduced motion and keyboard operation.
- FR-008: Runtime fixes apply to embedded and exported .toString() standalone
  versions and preserve data-cl-dirty edits.

## Acceptance

- SC-001: Production browser checks for every scoped template at 390×844 and
  1280×800 after fully opening; capture and directly inspect each section:
  hero, ceremony/time, calendar, countdown, story/poetry, album, gift/contact,
  RSVP and footer where present. Record geometry and behavior evidence.
- SC-002: oxlint, tsc -b and vite build pass in THIEP_CUOI_ONL/frontend.
- SC-003: Remove temporary QA files/screenshots and stop only owned QA
  server/browser processes; verify Remaining QA processes: 0.
- SC-004: Do not report completion until all requirements have current evidence.

## Latest user follow-up ? 2026-11-21 (supersedes earlier acceptance)

- FU-001: CL082/090/147 calendars must show a complete, prominent, theme-matched weekday row.
- FU-002: CL108/089 text must be comfortably readable at390px. CL105 bride/groom labels and portraits must form coherent groups; move Our story into an appropriate heading position and improve faint text.
- FU-003: CL093/065/086/160 must open smoothly without initial freeze, font/reveal jumps or sudden scrolling. CL065 date must be fully visible.
- FU-004: CL077 must contain no CineLove watermark/brand logo, including raster and crop SVG assets; retain faces and outside pixels and register repairs.
- FU-005: CL096 countdown needs a framed design matching its background and surrounding section.
- FU-006: CL091 must render the complete invitation and remove the translucent layer behind the gift card.
- FU-007: CL086 footer must contain its intended content; CL165 must have a compact RSVP-to-footer flow without excessive empty space.
- FU-008: CL051 must play music when opened. Earlier absence of configured source audio no longer satisfies this explicit request; reuse the original track if recoverable, otherwise a local wedding track.
- FU-009: CL147 RSVP must support both groom and bride families (not a single generic family). Preserve demo submit blocking and draft fields.

Verify every reported section after opening on production Chrome390x844 and1280x800, including serialized standalone parity; inspect screenshots, build/lint/typecheck, stop QA processes and remove temporary outputs.
