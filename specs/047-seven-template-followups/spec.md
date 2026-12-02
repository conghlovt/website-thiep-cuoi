# Spec: Seven template follow-ups

Latest user requirements (2026-11-23) supersede earlier requests:
- CL090: move “I love you for you” below the adjacent photo; make only the calendar card background translucent, preserving readable weekdays and dates.
- CL147: show one RSVP form without the added family selection group.
- CL137 / CL152: restore entrance and scroll reveal animations plus native image lazy loading in embedded and standalone previews; preserve reduced motion and editor behavior.
- CL153: place bride/groom name blocks clear of photographs.
- CL162: raise the closing thank-you text.
- CL188 (thiep-valentine-1): move name captions clear of portraits without changing names.

Acceptance: production Chrome at 390x844 and 1280x800, opened invitation, direct screenshot inspection, bounding rectangle checks, lint/typecheck/build, and owned QA process cleanup.

Latest CL090 calendar refinement: use a Sunday-first weekday row so November 2026 begins with a full row of dates 1–7 instead of six leading blanks. Preserve actual weekdays, wedding-day heart, transparent styling and editor-owned changes.
