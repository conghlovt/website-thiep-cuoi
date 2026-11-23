## Final cleanup confirmation ? 2026-11-20

User removed the temporary QA directory outside this session. Authoritative recheck confirms `.tmp-batch36` absent, Remaining QA processes: 0, remaining QA listening ports: 0. T007 and T012 are complete; the earlier execution-policy blocker is resolved. All final browser reports remain available. Spec Kit convergence has no remaining findings across 8 functional requirements, 4 success criteria, 4 plan decisions and all 12 tasks; constitution checks skipped because it is an unfilled template. Historical pending entries below describe earlier states.

# Final verified result

- Scope: all 24 requested templates, including CL051=phong-bi-do. All sections directly reviewed after opening in production Chrome at390x844 and1280x800. final-production.json contains48 records with zero broken images, horizontal overflow or runtime exceptions. production-screenshot-index.json records hashes before requested temporary image deletion.
- Standalone: standalone-final-results.json48/48 (46 unchanged records plus2 final CL105 reruns). Source timestamps verified for all36 countdown widgets. Motion-depth dependencies passed for CL059/117/136. Saved dirty edits preserved. CL105 photo intersections0; next-text gaps17.09/22.03px; timeline-map gaps118.20/152.09px. Final screenshots show all four timeline labels and separate map/contact/footer.
- Detail/hero:48/48; extended wish/reduced-motion/RSVP demo checks48/48. Video shared seed2/2. Catalog24/24 with visible ratio1; exit/offscreen/collection disposal and Chung Doi long-image regression all passed. Original music plays when present; CL051 has none in source. CL105/097 have no configured RSVP.
- Final gates: oxlint exit0 (8 existing warnings), tsc -b exit0, vite build exit0 (2113 modules; existing bundle-size warning). Crop generator regression passed. Five reviewed local asset output hashes verified; manifests regenerated (2332 mappings,354 crops).
- Source content/date inconsistencies in original demo data are preserved rather than inventing wedding details. Google Maps fallbacks remain available when external tiles/iframe cannot load. Optional global old-image hash audit has an unrelated pre-existing mismatch documented below; required lint/type/build gates pass.
- Latest CL105 fix locates the actual absolute layout ancestor for widget ids; this supersedes historical failed attempts below. Historical pending/failing entries are retained as diagnosis history, not current results.

# Evidence log

## 2026-11-20: source inventory and baseline static gates

- Read root/project AGENTS.md and batch 034/035 artifacts. Batch 036 remains
  in progress; older completion claims do not cover this scope.
- Spec Kit check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks
  resolves specs/036-batch36-24templates-convergence successfully.
- source-inventory.json resolves all 24 catalog references against current
  cineLoveTemplateReferences.json and config/index.json. CL-051 is
  cl-phong-bi-do / phong-bi-do, not thiep-cuoi-51.
- Configured opening types: CL-099 photobooth; CL-097 and CL-123 invitation-card;
  CL-117 opening-envelope. Other configurations declare none; actual authored
  envelope widgets and runtime-generated opening still require browser checks.
- Frontend npx oxlint: exit 0, 8 existing warnings.
- Frontend npx tsc -b: exit 0.
- Frontend npx vite build: exit 0, 2112 modules, 1m 9s; bundle-size warning.
- Existing batch34 browser harness cannot be reused unchanged: it assumes
  cl-thiep-cuoi-N IDs, uses load-more instead of required search filtering,
  captures only selected old template sections, and treats zero totalIssues as
  success without covering all A–D requirements. Adapt coverage before use.

## Outstanding verification

No batch36 production screenshot or runtime acceptance is claimed yet.
Every template needs opened mobile/desktop section inspection, geometry checks,
asset inspection and A–D behavior verification. Static gates establish baseline
only and must be rerun after application changes.

No QA server/browser was started during this baseline pass. Existing Vite dev
process 31612 and user Chrome were observed and left untouched because ownership
was not established. Final QA cleanup/count remains an acceptance task.

## 2026-11-20: production baseline and demonstrated repairs

- Added capture-production.cjs and cdp-client.cjs. The capture harness uses
  actual Chrome, real pointer opening, full viewport scroll bands at both
  requested sizes, image checks and getBoundingClientRect node geometry.
  This harness is baseline evidence, not complete A–D acceptance coverage.
- Captured and directly inspected all CL-082 sections at both viewports.
  Missing groom portrait was a valid loaded SVG whose pre-cropped 340×340
  raster sat outside viewBox 734 25 340 340. Corrected 31 referenced crop
  wrappers across this batch; crop-repairs.json records exact paths/coordinates.
  Raster bytes, faces and source crop remain unchanged.
- Both build-clean-image-manifest.py and import-cinelove-source.py now reset
  source offsets when input dimensions exactly match requested crop dimensions.
  verify-crop-generation.py passes for both pre-cropped and full image cases,
  including invalid zero-width crop rejection.
- CL-082 shared presentation repair corrects Wellcome! and tháng11; respects
  data-cl-dirty. Production build after crop/CL-082 fixes passed (1m 6s).
- Examined 20 asset contact sheets containing 480 unique raster payloads,
  including embedded SVG payloads; 0 missing source media files. Shared logo
  files are archive inventory, not evidence of rendered brand exposure. Small
  studio lettering still requires close inspection where ambiguous.
- Directly inspected all mobile and desktop CL-108 sections: hard spaces and
  late title position put Welcome To Our Wedding into the next image. Added
  a two-line title in the existing image gap; final rebuilt screenshots pending.
- Directly inspected all mobile CL-093 sections: countdown overlapped the
  preceding portrait. Reduced the portrait proportionally at its original
  2:3 ratio to reserve a separate countdown band; final screenshots pending.
- Directly inspected all mobile CL-077 sections; no layout changes made.
- Full 24-template capture is still running. Its build predates the newest
  CL-108/CL-093 changes, so those screenshots are baseline, not final sign-off.
  Remaining tasks include full desktop visual review, modal/catalog/form
  acceptance, standalone parity, final build verification and cleanup.

## Further baseline findings and checks

- baseline-production.json retains all 48 completed baseline captures: no
  broken images, horizontal root overflow or JavaScript runtime exceptions.
  These are /template/:slug/preview captures, which auto-open for video preview;
  they do NOT prove initially closed /thiep or detail-modal opening behavior.
- catalog-results.json: 24/24 pass search-filtered real mouse hover on the
  production listing, loaded thumbnails, scrollTop > 15, visible ratio 1,
  zero broken images, iframe released on pointer exit. Offscreen/page-change
  lifecycle, touch, keyboard and reduced-motion acceptance remain pending.
- CL-093 and CL-077 desktop section screenshots were also directly inspected.
  CL-105 and CL-094 all mobile/desktop sections were directly inspected.
  CL-078 and CL-099 mobile sections were directly inspected.
- CL-105 timeline frame has a baked-in rose crossing ceremony labels. Added
  opaque reading surfaces and slightly larger text, preserving frame/artwork.
  Final production visual verification remains pending.
- CL-094: found two diagonal cinelove.me remnants in existing inpainted crop
  rasters. Built-in imagegen reconstructed only the affected regions. Final
  repaired PNGs and prompts/provenance are recorded in reviewed-batch36-assets.json;
  templateImagePolicy.json registers this file. Both clean-image builder and
  source importer ran successfully. Window portrait composite uses a 25px
  feather; dark portrait uses a 195×69 edge patch. Outside patch pixels and
  faces are preserved; final rendered inspection is still required.
- CL-099: map.address was venue-only Promes Center, but shared map inference
  appended the unrelated default 48 Le Van Luong street despite an explicit
  nearby 122–124 Xuan Thuy address. Shared inference now joins nearby concrete
  locality for venue-only props. Final browser assertion/regression pending.
- CL-078 hero: source cache is 1039×1039, but SVG requested a 1080×1497 crop
  starting at y=235, cutting off faces. Remote bare source was checked and is
  also only 1039×1039. Both crop generators now use the available image bounds
  with centered slice when the old positive crop rectangle exceeds them;
  full valid source crop rectangles retain their original coordinates.
  verify-crop-generation.py passes full-source, same-size pre-crop,
  different-size cache and invalid zero-width cases.
- Re-ran oxlint (0 errors, 8 existing warnings) and tsc -b successfully after
  the initial runtime changes. A production build after map fix passed in
  49.85s; newest crop-bound fallback is being published afterward and will
  require another build/final screenshots.
- verify-clean-images.mjs passed all 2285 URL mapping checks at that point,
  then failed its archived-source hash assertion for unrelated
  templates/assets/02a62f45-0247-4141-aa01-ee2632f45da3/50599d6d-cdd7-4c96-b916-7f3667270749.jpg
  (expected ad80e53e…, actual 1c14075f…). That JPEG was not edited by this batch;
  do not conceal this failure or rewrite its expected hash without investigation.

## Resume checklist

1. Finish manifest publication, run import-cinelove-source.py, then final build.
2. Reinspect repaired CL-078 hero and CL-082/108/093/105/094/099 sections.
3. Review remaining saved baseline section screenshots in .tmp-batch36 (all
   templates already captured); do not infer visual success from geometry alone.
4. Verify detail modal, direct invitation opening, RSVP/demo drafts, messages,
   reduced motion, keyboard and serialized standalone behavior for this scope.
5. Run remaining static gates, converge, and clean temporary screenshots/profiles
   plus owned server/browser processes. Keep the goal active until complete.

Checkpoint: both manifest builder and source importer have now finished after
the crop-bound fallback, and latest oxlint/tsc -b pass (same 8 lint warnings).
The latest crop assets still require a production rebuild. All capture and
catalog jobs are terminal. Owned preview server PID 39384 was stopped after
checking its command line; process inspection confirms Remaining QA processes: 0.
Screenshots/profiles remain in .tmp-batch36 pending the required remaining visual
review and will be deleted at final acceptance. Do not delete them before review.

## Continued audit ? 20 November

- Added CL086 cutout repair after viewing all mobile bands: two residual CineLove marks on coat/skirt. Local generated fabric patches preserve original alpha exactly and all decoded pixels outside the two bounded patch rectangles; assertions passed. Registered provenance and hashes in reviewed-batch36-assets.json; manifest builder now publishes 2293 mappings and importer completed 188 templates.
- Extended detail checks passed 48/48: legacy wish plus 24 seeds, hide/show keyboard, reduced motion, RSVP draft/attendance/count and demo-only no-submit behavior. CL105/097 contain no RSVP; CL051 source has no music.
- Standalone check before latest rebuild: countdown assertions passed for all 36 configured widgets; 8 dirty-preservation failures on CL082/108/093/105 led to ancestor dirty guards in cover/whitespace normalization. Rerun required.
- Source countdown now uses original configured timestamp rather than artificial 26-day timer. CL099/105 calendars aligned to their configured countdown dates. CL089 footer notes measured and reflowed after fonts load; settled mobile screenshots show no overlap.
- Shared hero WAAPI helper and source-dependent motion delays for CL059/117/136 are implemented; actual opacity/timing browser validation remains pending.
- Inspected settled mobile sheets for CL117/148/165/051/147 and first CL160 sheet. CL117 and CL147 white thank-you copy crosses pale photo backgrounds: added burgundy copy and translucent cream reading surfaces; final capture required. CL165 source event dates disagree (calendar 2028 vs text 2050); do not silently invent an event date.
- Static checks before latest footer adjustment: oxlint 0 errors/8 existing warnings, tsc passed, production build passed (2113 modules). Final gates still required.

## Latest verified state

- standalone-results.json: 48/48 passed after dirty ancestor repair; all configured countdown assertions passed.
- detail-hero-results.json: 47/48 passed; CL097 desktop exposed original wrapper animations being overridden. Shared helper now targets its content surfaces too; rerun pending. Other 47 actual computed-opacity assertions passed.
- catalog-results.json: 23/24 passed including offscreen disposal. CL093 loaded with scrollTop 0 at fixed sampling time; harness now waits for real scroll advancement, preserving the >15 acceptance assertion. Added collection-navigation disposal and Chung Doi long-listing regression; rerun pending.
- CL123 source tea portrait had three diagonal CineLove strings; generated local reconstruction composited through bounded diagonal feather masks. All outside-rectangle decoded pixels verified identical and output inspected directly. Manifest/import rebuilt (2328 mappings,354 crop views).
- Directly inspected all remaining mobile templates and desktop CL078/099/089/065/096/059/097/090/086/117/148/165/051/147/160/123/128/136. CL065 pale gold body copy darkened; CL105 paragraph crossing two photos moved to the clear interval after collage. Final updated captures required.
- Desktop CL094 settled sheets and final changed-template recaptures still require visual inspection. Remaining work includes motion-depth assertions, Video demo shared seed check and final cleanup.

## Converging browser checks

- Full hero/modal rerun: detail-hero-results.json 48/48 passed actual computed opacity during opening, touch mobile / Enter desktop, pause/resume, draft blocking and close cleanup. Directly viewed CL082 early motion screenshots at both viewports. CL097 separately passed both viewports after content-surface fix.
- Video demo: detail-video-results.json 2/2 passed after seeding legacy data in the harness; 25 total = one saved wish plus 24 shared seeds, legacy retained. Initial 24-count failure was a harness setup omission, not an application defect.
- Catalog: catalog-results.json 24/24 passed, inViewVisibleRatio 1, no broken images, mouse-exit and offscreen release. catalog-lifecycle-results.json confirms collection navigation releases iframe; Chung Doi uses long listing image and scrolls it without iframe.
- Standalone depth checks passed all dependency ordering assertions for CL059/117/136. CL105 new measured paragraph assertion failed the older production build (paragraph under photo1hwHUoJ7Y2), so implementation now inserts a reading interval at5310 and moves all following source nodes >=5220 by220 plus canvas height. Final rebuild/rerun pending.
- CL065 final image review found residual cin on hair of previously inpainted e999abf8 image. Added tiny110x85 feathered local patch; outside pixels verified identical to prior inpainted base. Registered source/base/output hashes, rebuilt manifest (2332 mappings).
- Viewed updated production CL086 cutout and CL123 tea-photo crops at mobile/desktop; marks gone. Viewed CL117/147 thank-you surfaces at both viewports; readable and no text collisions. CL065 contrast improvement verified; hair recapture pending.

- Final CL105 paragraph screenshots confirmed separation, but also exposed a rebuilt map retaining its old top coordinate and crossing the last timeline label. Added source-coordinate CSS for direct canvas children so recreated widgets retain the inserted interval; dirty edits remove this stylesheet. Added a timeline-map gap assertion. Rebuild and targeted recapture follow.

- Refined CL105 root cause from live DOM evidence: UnifiedMap data-node-id labels the transition child; its absolute-positioned ancestor has no id. Earlier top writes hit the wrong layer. Following-node translation now locates the real absolute layout owner (also covering phone widgets) and marks that surface for stable CSS. This supersedes the earlier recreation hypothesis.

## Cleanup and convergence outcome

- Native PowerShell deletion of D:\developer\Website\.tmp-batch36 rejected twice by automatic execution review: blocked by policy. Resolved target verified as the exact workspace QA directory, ordinary directory with no reparse/link target. No alternative deletion mechanism attempted after rejection.
- Authoritative process/port inspection: Remaining QA processes:0; remaining QA listening ports:0. Temporary directory still exists.
- Spec Kit convergence checked8 FRs,4 SCs,4 plan decisions, all11 pre-convergence tasks; constitution skipped (unfilled template). One HIGH partial finding SC-003/T007; appended T012 under Phase1. Functional implementation and browser verification are complete; overall goal remains active until temporary files can be removed.
