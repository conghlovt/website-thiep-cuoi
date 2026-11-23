# Implementation Plan: Batch 32 — 4 CineLove Template Follow-ups

**Branch**: `032-batch31-followups-4templates` | **Date**: 2026-11-19

## Architecture & Changes
1. **`THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts` (`applyC42Presentation`)**:
   - `thiep-cuoi-41`: Center `cE-m8sQEzQ` cleanly in the upper portion of `[3698..3983px]`, repair the split word wrap (`qua bốn mùa,` / `lắng đọng`), and convert `AkHJ6zTISE` into a centered 4-card horizontal countdown row (`top: 3874px, height: 74px`) above `Esgo6wZlhK` (`3983px`).
   - `thiep-cuoi-14`: Center `SGrhJTolzD` (strip trailing `y` in `"with you.y"`), `t2RvsxEB6l` (`"Anh yêu em — Anh biết mà"`), and `oMnqoob6U2` (strip trailing `&nbsp;` on `/`, `justify-content: center`, clean 4-verse stanza break) along `left: 36px, width: 428px`; format `_q-tp6gcks` as two centered lines (`Anh yêu em<br>Anh biết mà`) cleanly below `a-aSppPvUs` (`top: 5504px, left: 286px, width: 196px`).
   - `thiep-cuoi-10`: Align `N4k4bH1Pms` + `BFqJqd08hy` and `bsT8vQdCS3` + `JHg6wqiO7F` symmetrically inside left frame `bhsE7hftyw` (`52..195px`) and right frame `AHOnPKACSW` (`299..443px`).
   - `thiep-cuoi-18`: Force `opacity: 1` on `f6ZwczMyi0` + inner wrapper, apply frosted cream card surface (`rgba(255, 248, 246, 0.88)`), deep burgundy numerals (`#7d1410`), and sharp `.colorF` contrast.
   - Maintain standalone `.toString()` self-containment and `[data-cl-dirty]` editor guards.
2. **Verification (`verify-batch32.cjs`)**:
   - Run `npx oxlint`, `npx tsc -b`, `npx vite build`.
   - Test all 4 templates at `390×844` and `1280×800` on `vite preview` (including `CL-041` envelope opening and `CL-018` catalog hover regression check), visually inspect all screenshots via `read_file`, then clean up temp folders and verify `Remaining QA processes: 0`.
