# Feature Specification: Batch 32 — 4 CineLove Template Layout & Readability Follow-ups

**Feature Branch**: `032-batch31-followups-4templates`
**Created**: 2026-11-19
**Status**: Completed

## Problem Statement

Follow-up review of 4 templates (`CL-041`, `CL-014`, `CL-010`, `CL-018`) identified specific visual layout and readability issues:

1. **`CL-041` (`thiep-cuoi-41`)**: Vertical realtime countdown `AkHJ6zTISE` (`top: 3755px`, `height: 280px`) extends down onto the lake portrait `Esgo6wZlhK` (`top: 3983.1px`), while the companion poem `cE-m8sQEzQ` sits cramped on the right with a broken mid-word wrap (`qua bốn mùa, l` / `ắng đọng`).
2. **`CL-014` (`thiep-cuoi-14`)**: Both `"Anh yêu em    Anh biết mà"` nodes are misplaced — `t2RvsxEB6l` sticks past the right-aligned poem edge of `oMnqoob6U2`, and `_q-tp6gcks` overlaps across the couple photos `T5FsV-SyJ8` and `a-aSppPvUs`.
3. **`CL-010` (`thiep-cuoi-10`)**: `"Liên hệ chú rể"` (`BFqJqd08hy`) shifts past the right boundary of its left contact frame `bhsE7hftyw` instead of matching the symmetric framing of `"Liên hệ cô dâu"` inside `AHOnPKACSW`.
4. **`CL-018` (`thiep-cuoi-18`)**: Calendar `f6ZwczMyi0` (`.template-three`) uses `opacity: 0.37` over a dark crimson portrait `h8rGls9Osf`, making dates faint and difficult to read.

## Acceptance Criteria
- `CL-041`: Horizontal 4-card countdown sits cleanly between centered poem `cE-m8sQEzQ` (with fixed `"lắng đọng"` word wrap) and `Esgo6wZlhK`, zero overlap (`overlapsLakePhoto === false`, `overlapsPoem === false`).
- `CL-014`: Quote `SGrhJTolzD` (trimmed trailing `.y`), `t2RvsxEB6l` (`"Anh yêu em — Anh biết mà"`), and poem `oMnqoob6U2` (centered `/`, balanced 4-verse stanza) align cleanly on the same horizontal center axis (`centerAlignedDelta === 0`), while `_q-tp6gcks` renders as 2 centered lines in the cream space below `a-aSppPvUs`, with zero overlap against photos or `4IaiNBtRq7`.
- `CL-010`: Both `"Liên hệ chú rể"` and `"Liên hệ cô dâu"` + phone icons align symmetrically inside frames `bhsE7hftyw` and `AHOnPKACSW` without touching borders or overlapping icons.
- `CL-018`: Calendar `f6ZwczMyi0` renders at `opacity: 1` with frosted cream card background, crisp burgundy date ink (`#7d1410`), and clear day-20 heart highlight; catalog hover live preview keeps `inViewVisibleRatio === 1`.
- Static checks (`oxlint`, `tsc -b`, `vite build`) pass with 0 errors and production Chrome QA passes at `390×844` and `1280×800`, with `Remaining QA processes: 0`.
