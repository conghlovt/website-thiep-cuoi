# Preview118 targeted verdict pass

Reviewed 2026-12-06. This is the requested follow-up to `finish-review.md`, limited to the two reported findings, their fixes, and supplied final visual/keyboard evidence. Application code, browser execution, and builds were not changed or run by this reviewer.

## Scope

Recheck Retry readability and persistence of the demo transport when paused before its first progress tick. Confirm the corrected source and inspect the supplied recaptures without reopening the visual direction or searching for unrelated defects.

## Evidence validity

Opened `browser-checks/after/error-mobile-desktop-mode.png`, `early-pause-zero.png`, all six final viewport captures (`preview-1920x1080.png`, `preview-1440x1000.png`, `preview-768x1024.png`, `preview-390x844.png`, `preview-320x740.png`, `preview-844x390.png`), `preview-desktop-mode.png`, `demo-desktop.png`, and `demo-mobile.png`.

Read `browser-checks/review-fixes.json`, `keyboard-focus.json`, the current `suite-summary.json`, the corrected Retry CSS, the demo-session state/call sites, and the preview-specific Tab handling in `EditorModal.tsx`. The aggregate suite records18 passing cases with zero recorded business writes or runtime exceptions. `review-fixes.json` intentionally retains its earlier failed Tab assertion; its two targeted finding checks pass, and the subsequent32-step Tab/ShiftTab proof in `keyboard-focus.json` supplies the corrected keyboard result. This distinction is preserved rather than treating the raw earlier run as wholly passing.

## Material findings

| Finding from finish review | Score | Resolution evidence |
| --- | --- | --- |
| Retry label is unreadable | **Resolved** | The recaptured error state clearly displays “Thử tải lại bản xem trước.” The preview rule now explicitly pairs Paper text with a Wine background. The real empty-document/retry proof records a44px button outside the scale layer, `role=alert`, and measured text contrast10.5366:1. |
| Pausing at0% hides the demo transport | **Resolved** | The new `hasPreviewDemoSession` state survives pause independently of progress/playing, drives the paused toolbar/transport, and clears on Stop/close. The actual0% capture shows “Đã tạm dừng,” “Tiếp tục,” and the complete inline transport. Targeted proof pauses at0%, waits700ms with transport retained, resumes to1%, and confirms Stop removes it. |

Neither finding remains partial or unresolved.

## Quality bar

The targeted fixes retain the approved implementation direction: legible Paper/Wine controls, a visible invitation stage, clear device selection, and invitation-specific surrounding colors. The six viewport renders, desktop device view, and desktop/mobile demo captures remain consistent with the composition assessed in the finish review. The0% paused transport stays above the invitation in layout rather than covering its artwork.

Native keyboard focus containment now has direct recorded evidence:24 forward Tab steps and eight reverse ShiftTab steps stay inside the active preview dialog, with no background editor control focused. The source fallback is scoped to modal instances receiving `frameSession`, cleans up its listeners/animation frame, and leaves native browser-chrome focus available. Existing iframe Escape/focus-return proof remains applicable. A dedicated200% browser-zoom check is still untested; physical devices, Safari, and an authenticated published slug are also outside the recorded verification.

## Disposition

**Ship for the reviewed preview/surround change.** Both material findings in `finish-review.md` are resolved by current source, targeted interaction proof, and inspected recaptures. This verdict supersedes that report's **Fix** disposition while retaining its historical findings and the stated verification limits. No rebuild or additional visual redesign is warranted by these two findings.
