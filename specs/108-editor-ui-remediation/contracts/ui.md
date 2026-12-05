# UI contract108

Toolbar: title/back, always-visible real save status with live region; primary preview/save/publish; compact tools expose library/inspector. Native control names and44px touch actions. Theme selected state and undo remain reachable.

Desktop3regions; compact panels native dialog with one active, names, close/Escape/return focus and independent form scrolling. Canvas iframe key/ref remains same across panels/resize. Frame500px canonical internally, default external scale fits width; zoom only affects preview workspace, not saved design.

Save result distinguishes local persistence and server ack. API failure or offline never reports synced. User fields/newer revision and published snapshot survive async completion. No new API contract.

Preview/switch/publish dialog name/keyboard/scroll semantics; no changes to opening engine. Form labels derive actual visible source text; checklist describes filled inputs only and asks review before publish, not auto-correcting sample dates.
