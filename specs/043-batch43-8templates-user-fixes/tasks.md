# Tasks: Batch 43 — CineLove Template Layout & Interaction Fixes (Follow-up Round)

- [x] T001: Update `heroOpeningMotion.ts` (`selector` always `[data-cl-static-cover="true"]`) and `animations/animationEngine.ts` (remove `clHeroAnimating` skip and honor `closest('[data-cl-static-cover="true"]')`)
- [x] T002: Update `archivedTemplateRepairs.ts` to restore 3 guest-side radios (`Nhà trai`, `Nhà gái`, `Cả hai nhà`) for `v-u14-TdBw` (`CL-147`) and hide green overlays + uniformly align CL-105 timeline icons/labels
- [x] T003: Update `node(id)`/`clean(id)` in `templateLayoutCorrections.ts` to resolve `position: absolute` parent wrappers while preserving `[data-cl-dirty]` guards
- [x] T004: Update `CL-089` (`thiep-cuoi-89`) in `templateLayoutCorrections.ts` (`8390/8432/8488/8790`, `z-index: 65`, static visibility on `TeLvO063u3`)
- [x] T005: Update `CL-105` (`thiep-cuoi-105`) in `templateLayoutCorrections.ts` with `#cl105-clean-layout` CSS and static timeline locks
- [x] T006: Update `CL-090` (`thiep-cuoi-90`) calendar palette + `#cl90-calendar-polish` translucent glass harmony in `templateLayoutCorrections.ts`
- [x] T007: Update `CL-096` (`thiep-cuoi-96`) guestbook locks (`9bnysBCEMM`, `hNCRVo_Tl3`, `P-IzWHXQU1`) + `#cl96-guestbook-photo-lock` CSS in `templateLayoutCorrections.ts`
- [x] T008: Update `CL-097` (`thiep-cuoi-97`) full-card reveal locks, `Mv5fW6Qdcl` champagne heading, and map `xqKnrhxWp4` (`1666px`) in `templateLayoutCorrections.ts`
- [x] T009: Redesign `CL-160` (`thiep-cuoi-160`) section spacing, header baseline, poem vs vinyl, wine bottle alignment, `&nbsp;` cleanup, RSVP separation (`7812px`/`7864px`), and footer in `templateLayoutCorrections.ts`
- [x] T010: Run `oxlint`, `tsc -b`, `vite build`, reload dev server, and run Chrome verification + visual inspection on both embedded preview and standalone HTML (`390×844` & `1280×800`)