# Verification
Run frontend at http://127.0.0.1:5183. Check /mau-thiep, /mau-thiep/cinelove, and /#bo-suu-tap. Confirm no idle frame; hover/tap one, inspect real source/calendar/album, fixed rectangles/badges; switch quickly, leave, Escape, tap outside, hide tab, filter/unmount. Repeat reduced motion, phone390px and tablet820px. Use source-matched all157 template probe and original demo opening regression.

Current instant-preview verification (from workspace root):

```powershell
node --experimental-strip-types --test specs/092-card-hover-auto-scroll/coordinator.test.mjs
node specs/092-card-hover-auto-scroll/instant-preview.cjs
node specs/092-card-hover-auto-scroll/instant-edge.cjs
node specs/092-card-hover-auto-scroll/instant-touch-pan.cjs
node specs/092-card-hover-auto-scroll/capture-motion-stream.cjs
node specs/092-card-hover-auto-scroll/original-demo.cjs
```

Run browser scripts sequentially: each owns its QA Chrome process. Avoid editing frontend modules during a catalog run; Vite hot refresh resets hover ownership.

Rebuild captures with the local FE running: `node specs/092-card-hover-auto-scroll/capture-strips.cjs`. Unchanged source hashes are skipped. To force a selected template after replacing an image/font at the same URL, pass its original slug, e.g. `node specs/092-card-hover-auto-scroll/capture-strips.cjs thiep-cuoi-122`. Captures are development artifacts shipped as static public assets; production does not run Chrome or this generator.
