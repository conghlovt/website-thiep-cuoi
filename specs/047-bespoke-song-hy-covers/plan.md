# Implementation Plan: Pilot Bespoke Song Hy Entry Covers (`CL-083` & `CL-164`)

1. **Bespoke Cover Renderer (`bespokeEntryCovers.ts`)**:
   - Define `BESPOKE_ENTRY_COVER_CONFIGS` for `thiep-cuoi-83` (sliding crimson-gold brocade doors with lantern crest & gold square `囍` seal) and `thiep-cuoi-164` (autumn sand/terracotta 3D envelope with autumn foliage SVG & sepia wax seal `囍`).
   - Implement `installBespokeEntryCover(doc, slug)` and `syncBespokeEntryCoverNames(doc, names)` using DOM APIs + `.textContent` for guest/couple/date strings.

2. **Runtime & Opening System Integration**:
   - Call `installBespokeEntryCover(doc, source.slug)` inside `sourceTemplateRuntime.ts`.
   - Extend `sourceOpening.ts` (`CINELOVE_OPENING_TRIGGERS`, `OVERLAYS`, `setSourceOpening`) so `[data-cl-entry-cover]` runs its full sliding-door / 3D flap exit animation (`~950ms`) before fading out (`~1050ms`) and hides cleanly on `dismissFullscreenOpeningImmediately`.
   - Register `[data-cl-entry-cover]` in `templateDomSync.ts` (`bindOpeningAndAutoScroll`), wire editor live-sync in `cineLoveCanvasBridge.ts`, forward `?khach=`/`?guest=` query params to iframe in `InvitationViewPage.tsx`, and update `cl-thiep-cuoi-83` & `cl-thiep-cuoi-164` in `fullTemplateCatalog.json`.

3. **Verification & User Preview Delivery**:
   - Run `npx oxlint`, `npx tsc -b`, `npx vite build`, touch `vite.config.ts`.
   - Run Playwright Chrome checks at `390×844` and `1280×800` on `/thiep/thiep-cuoi-83?khach=...`, `/thiep/thiep-cuoi-164?khach=...`, and `/mau-thiep/cinelove?subStyle=TRAD_SONG_HY`.
   - Inspect all screenshots via `read_file`, save clean showcase PNGs + interactive preview summary in artifacts, clean temporary port `5199`, and ask the user for approval before rolling out to the remaining 8 templates.
