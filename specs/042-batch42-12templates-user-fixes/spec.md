# Specification: Batch 42 — 12 User-Reported CineLove Template Fixes (+ CL-082 Reference)

**Feature Branch**: `042-batch42-12templates-user-fixes`
**Status**: In Progress

## Target Templates (12 + CL-082 Reference)
- `CL-108` (`thiep-cuoi-108`): Thiệp cưới dã ngoại mùa thu
- `CL-105` (`thiep-cuoi-105`): Thiệp cưới hoa dại đồi cỏ
- `CL-089` (`thiep-cuoi-89`): Thiệp cưới sticker hoạt hình vui nhộn
- `CL-065` (`thiep-cuoi-65`): Thiệp cưới hoa hồng chuông kính
- `CL-096` (`thiep-cuoi-96`): Thiệp cưới đỏ đô hồng đào chữ Hỷ tròn
- `CL-091` (`thiep-cuoi-91`): Thiệp cưới nắng công viên We got married
- `CL-090` (`thiep-cuoi-90`): Thiệp cưới hoàng hôn thư pháp vàng nâu
- `CL-082` (`thiep-cuoi-82`): Thiệp cưới sketch vẽ tay nét đen (mẫu đối chiếu)
- `CL-086` (`thiep-cuoi-86`): Thiệp cưới kem be thư pháp 好久不见
- `CL-165` (`thiep-cuoi-165`): Thiệp cưới kem chữ vàng Save the Date
- `CL-051` (`phong-bi-do`): Phong bì đỏ
- `CL-147` (`thiep-cuoi-147`): Thiệp cưới kem viền hoa nét chì
- `CL-160` (`thiep-cuoi-160`): Thiệp cưới cánh hoa chữ vàng Love You

## Root Cause Findings & Required Fixes
1. **`CL-108` (`thiep-cuoi-108`), `CL-105` (`thiep-cuoi-105`), `CL-089` (`thiep-cuoi-89`) — Typography, Line Wrapping & Readability**:
   - `Georgia` system font lacks Vietnamese precomposed diacritics, causing visible glyph spacing breaks (`Hải Yế n`, `Tiế n Minh`, `Yế n chi`, `ố/ậ/ấ`) across `CL-108`, `CL-105`, and `CL-089`.
   - `CL-108`: Replace `Georgia` with `"Times New Roman", "PlayfairDisplay", serif`, widen `cgb_Siaip7`/`kwnXzrLmXK` (`// Cô dâu:`, `// Chú rể:`) + `DIV2szkA1h`/`aH11r2x95A` (`Hải Yến`, `Nguyễn Long`) on a single non-wrapping line, and keep `HbDIZHH3lo` inside `500px` canvas bounds.
   - `CL-105`: Replace `Georgia` with `"Times New Roman", "PlayfairDisplay", serif`, center `Groom`/`Tiến Minh` and `Bride`/`Yến Chi` under their portraits (`x=145px`, `x=355px`) with `white-space: nowrap`, `word-break: keep-all`, and unify capitalization (`Yến Chi`).
   - `CL-089`: Widen typography repair threshold (`fontSize <= 30`) using Vietnamese-complete `"Quicksand", "Be Vietnam Pro", Arial, sans-serif`, prevent top-right audio overlap on `n_geFSIR7b`, collapse stray mid-sentence `<br>` breaks (`pghxxW2PjQ`/`CP84rlJZWw`), and preserve dark ink legibility while keeping accent colors.
2. **`CL-065` (`thiep-cuoi-65`), `CL-086` (`thiep-cuoi-86`), `CL-160` (`thiep-cuoi-160`) — Initial Load Stutter & `CL-065` Date Clipping**:
   - Exported CSS `transition: all ...` on `[data-transition-key]` triggered 150–300+ simultaneous layout CSS transitions (`column-rule-width`, `outline-width`, `row-rule-width`, `border-width`) during initial responsive `zoom` scaling, while low `coverFoldLimit` (`620px`) flashed lower hero nodes to `opacity: 0` on `390×844` phones.
   - Restrict `[data-transition-key]` to `opacity, transform`, guard responsive `zoom` changes with `data-cl-scaling="true"`, raise `coverFoldLimit` to `1080px` for no-cover templates (`65`, `86`, `160`, `93`), add `decoding="async"` on images, and refine `compactOpening` WAAPI transforms.
   - `CL-065`: Ensure date `i_8GaBqZeo` (`28.12.2026`) and `xyE5bNFvUg` have `height: auto`, `overflow: visible` across inner wrappers so zero digits clip.
3. **`CL-096` (`thiep-cuoi-96`) — Countdown Theme & Placement**:
   - Reposition countdown `fKbmyCQuWy` to `top: 1458px, height: 94px` cleanly between portrait `dqNtEytJme` and 2-photo frame `Zk05wXlCwB` (`1563.3px`), styled in deep burgundy + rose-champagne border matching the invitation background.
4. **`CL-091` (`thiep-cuoi-91`) — Full Visibility, Clear Gift Backdrop, Calendar & Typo**:
   - Strip frosted blur/dark backdrop on `#cinelove-gift-qr-modal-overlay`, `[data-cl-gift-modal]`, `.gift-wrap-backdrop`, and calendar cards; add offline QR fallback (`onerror`) in `openCineLoveGiftQrModal`.
   - Add weekday header `T2..CN` to calendar `Q-9pp4VsUB`, improve white-text contrast (`fUo3eFv9My`), and fix `"Thanh You"` -> `"Thank You"` on `-edjBpX_bx`.
5. **`CL-082` (`thiep-cuoi-82`), `CL-090` (`thiep-cuoi-90`), `CL-147` (`thiep-cuoi-147`) — Calendars & Dual-Side RSVP**:
   - `CL-082`: Offset calendar padding (`48px 10px 8px`) and adjust `GxHRtjqxge` (`29 . 11 . 2026`) so the date line never collides with `T2..CN`.
   - `CL-090`: Add subtle readable cream card scrim on calendar `ak0AanByZv` and pull `1dUIif__15` (`Tiệc Mời Cưới Nhà Gái`) inside the `500px` right edge.
   - `CL-147`: Improve calendar day legibility (`#fffdf8`) on `iBZRHUYA-j` and render visible radio buttons (`Nhà trai`, `Nhà gái`, `Cả hai nhà`) in RSVP dialog `v-u14-TdBw`.
6. **`CL-086` (`thiep-cuoi-86`) & `CL-165` (`thiep-cuoi-165`) — Balanced Endings Without Void**:
   - `CL-086`: Replace single-line `Georgia` footer with a cohesive editorial closing footer + `xExGJ7kh1s`, trimming `#root-page-container` height to `7262px` in both embedded and standalone views.
   - `CL-165`: Add a delicate gold divider/heart accent (`#cl165-footer-accent`), tighten `HSjE1V9NY1` -> `JXztsReyDb` at `6602px`, and trim canvas height to `6672px`.
7. **`CL-051` (`phong-bi-do`) — Missing Music Button & Strict Autoplay Unlock**:
   - Source `phong-bi-do` lacked `#audio-control-wrapper` and relied on one-shot listeners after fallback audio injection. Inject `#audio-control-wrapper` + dynamic DOM lookup + trusted gesture unlock (`click`/`pointerdown`/`keydown`) + bidirectional `.mrotate`/`.icon-cancel` sync across Feed Preview, Detail Modal, and Standalone HTML.

## Acceptance Criteria
- Static gates (`verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`) pass with zero errors in this batch.
- Real Chrome verification (WITHOUT `--autoplay-policy=no-user-gesture-required`) on `dist/` at `390×844`, `1280×800`, Detail Modal, and standalone `preview.html` passes all automated geometry/audio/interaction assertions and direct visual inspection of section contact sheets while preserving `[data-cl-dirty]`.
