# Transient UI Model: Responsive Invitation Preview

No new business entity, persisted field, endpoint, migration, or saved-data format is introduced.

| State | Existing owner | Constraints and lifecycle |
| --- | --- | --- |
| Preview source/session | LoveaEditorPage | Retain source/key/ref. Device and resize changes must not remount/reload the iframe. Explicit replay/retry retain existing lifecycle. |
| Device | LoveaEditorPage | `mobile`, `tablet`, or `desktop`; widths remain 390, 768, 1200 respectively. |
| Demonstration recipient | LoveaEditorPage | Temporary value with existing fallback; support long names; do not submit real guest responses. |
| Readiness | LoveaEditorPage / InvitationViewPage | Preserve loading/slow/error/retry states and deadlines. Resolved colors cannot make a failed source ready. |
| Demo playback | LoveaEditorPage | Preserve enabled/playing/paused/muted/speed/progress and cleanup. |
| Resolved surround | Shared helper / three preview/view consumers | Validated solid colors or gradients with validated stops; source→reviewed V5→catalog→neutral. Optional local foreground must contrast across gradient stops. No asset requests, CSS urls, polling, or persistent observation. Wide surround rules share the 601px threshold; embedded rule targets html/body only. |

The toolbar receives state/callbacks from the page and does not own iframe identity, persistence, guest transport, or publication. The surround installer cleans up only its own presentation styles.
