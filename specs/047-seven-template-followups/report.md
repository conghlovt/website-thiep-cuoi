# Verification report — 2026-11-23

Implementation verified for CL090, CL147, CL137, CL152, CL153, CL162 and CL188 (`thiep-valentine-1`). Cleanup is pending an automatic policy restriction.

- CL090: caption moved below photo with a reserved layout interval; the calendar background uses lower alpha and blur, preserving opaque readable dates and weekdays.
- CL147: one RSVP form; no family selector or additional family form.
- CL137 / CL152: discard stale initial reveal flags when binding curated motion; keep native lazy images and defer offscreen CSS photo backgrounds before HTML parsing. Hydrate within 500px of the viewport. Shared serialized runtime respects editor-owned nodes and disconnects the lazy observer on pagehide.
- CL153: two portrait name captions moved below photograph bounds, preserving the script font.
- CL162: closing thank-you moved from 9694px to 9590px.
- CL188: polaroid name/date captions moved into their paper margins, preserving names and image crops.

Production Chrome verification:
- 28/28 functional cases passed: seven templates, embedded and standalone HTML, 390x844 and 1280x800.
- 14 full-section capture cases; 120 PNG screenshots directly inspected in native-scale sheets. No capture errors, broken completed images or horizontal overflow. Bounding rectangles recorded in verification.json and production-sections.json.
- CL137: 16 deferred photo backgrounds before scrolling, zero pending / 16 loaded after the sweep in all four cases. CL152: 15 deferred, zero pending / 15 loaded in all four cases.
- Offscreen motion targets measured opacity 0, intermediate opacity while animating, then 1.
- CL090 and CL153 caption/photo separation asserted using getBoundingClientRect(). CL147 dialog asserted to contain one form and no family selector.
- oxlint exit 0 (8 existing warnings), tsc -b exit 0, vite build exit 0 (chunk-size warning).
- Remaining QA processes: 0.

Files changed:
- THIEP_CUOI_ONL/frontend/src/features/invitation/templateLayoutCorrections.ts
- THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts
- THIEP_CUOI_ONL/frontend/src/features/invitation/legacyTemplatePreparation.ts
- THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationEngine.ts
- specs/036-batch36-24templates-convergence/capture-production.cjs (distinguish unloaded lazy images from failed completed images)
- specs/047-seven-template-followups/ (spec, plan, tasks, reusable browser verifier and JSON evidence)

Automatic approval review rejected the native PowerShell Remove-Item cleanup command as blocked by policy. No alternate deletion mechanism was attempted. Remaining temporary directories:
- D:\developer\Website\.tmp-b47-qa
- D:\developer\Website\.tmp-batch36\b47-baseline
- D:\developer\Website\.tmp-batch36\b47-final

## CL090 compact calendar follow-up

The weekday order is now CN, T2, T3, T4, T5, T6, T7. November 2026 has no leading empty cells: dates 1?7 share the first row and the heart on November 28 remains in the Saturday column. Reapplying presentation is idempotent; the editor calendar updater respects Sunday-first offsets when switching months. The latest four embedded/standalone cases at 390x844 and 1280x800 passed weekday, date-row, heart-column and bounding-rectangle assertions. Calendar screenshots inspected directly. Targeted oxlint and tsc -b passed; production build passed. Prior temporary-directory cleanup restriction still applies.
