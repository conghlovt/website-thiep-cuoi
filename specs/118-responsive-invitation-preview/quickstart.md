# Validation Guide: Responsive Invitation Preview

## Prerequisites and static gates

Use existing dependencies/checkout; preserve feature 116/117 changes. Do not publish, deploy, commit, or mutate business data. Choose existing light, warm, and dark templates. Label local browser fixture evidence accurately.

From `THIEP_CUOI_ONL/fe/web`, run `npm run build` and `npm run lint`. At workspace root run `python scripts/verify-workspace.py`. Run Impeccable detect/finish and React best-practices review after multiple TSX edits. Record actual results and pre-existing failures.

## Responsive preview

Check 320px and 390px portrait, 844×390 landscape, 768px tablet, and 1440px desktop. Capture controls plus stage. Confirm no overlap/page overflow, reachable actions, 44px compact targets, readable input, sufficient stage space, safe areas, 200% zoom, and reduced motion.

Enter a long Vietnamese guest name; confirm greeting updates and containment with no real submission. Check tab order, focus visibility/containment, iframe Escape, close, and focus return.

## Session and demo

Open and scroll an invitation, then switch mobile→tablet→desktop→mobile and resize repeatedly. Confirm stable iframe identity, preserved session/scroll, and real 390/768/1200px viewport widths. Explicit replay must still restart its intended action.

Exercise demo enable/disable, play/pause, replay, sound, speed, progress/status, and exit on wide and short/narrow screens. Close during playback/loading and confirm existing cleanup.

## Surround and source preservation

Compare three distinct template palettes in wide draft preview, public canvas viewing, and template feed preview. Check source precedence, fallback when source colors are absent, validated solid/gradient colors without URLs, and no previous-template palette carryover. Inspect html/body-only rules above 600px and no content/root/photo changes or extra asset requests. Feed integration must preserve layout/source/key and keep local rail text readable across gradient stops.

Check 390px mobile artwork and explicit opening behavior. Use a local published-snapshot fixture rather than publishing. Confirm identity, public-data authority, guest handling, and error behavior remain unchanged.

## Loading and evidence

Use local interception to delay/fail iframe loading. Confirm existing slow/failure deadlines, truthful error, reachable 44px retry, and only intended session recreation. Reopen after closing while loading; check timer/listener cleanup. Missing source must not silently show another template.

Save actual screenshots/results under `browser-checks/` and a concise verification report. Review diff integrity. Refresh Graphify once with the authorized code-only scope and export HTML. Mark tasks after proof and perform final spec/plan/tasks convergence.
