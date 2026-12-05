disposition: ship

### continuity

Verdict pass limited to the two prior findings. The regenerated motion-report.json parses; all 128 report-referenced frames decode at 1440 x 900 (117 normal, 11 reduced). Both sequences describe the same route, viewport, pointer interaction, return dwell, and native wheel.

Header lettering stays legible across the new wheel boundary: motion/normal/110.jpg through 112.jpg at 4503-4586.3 ms, and motion/reduced/008.jpg through 010.jpg at 4340.1-4473.4 ms. The first painted scrolled frame has wine text on the ivory header in both modes. Both scroll-settled.png files retain that state. No new material regression is visible in the scored regions.

### craft

The header theme changes without spatial movement or a washed-out intermediate foreground. Normal motion/104.jpg at 4303 ms and 109.jpg at 4469.7 ms show the restored stationery composition during the stationary dwell. Search and category measurements retain their original geometry throughout pointer entry and return.

### reduced_motion

The reduced sequence declares reduced: true. Its state measurements retain zero layer translations, RAF idle, and zero running decorative animations. The header remains readable at the first recorded post-wheel frame, reduced/008.jpg, approximately 31 ms after the wheel event. Ordinary scroll movement is retained; no decorative spatial movement is reintroduced by the scored fixes.

### material_fixes

1. Resolved - header foreground/background coordination. Normal/111.jpg at 4536.3 ms is the pre-scroll composition; normal/112.jpg at 4586.3 ms is the scrolled composition with wine lettering already visible. Reduced/008.jpg at 4340.1 ms and 009.jpg at 4373.5 ms likewise show readable wine lettering, maintained through scroll-settled.png. No remaining work for this finding.
2. Resolved - exact pointer rest and finite RAF evidence. The normal report records all three layers at exact x/y 0px with RAF idle at the pointer-restored state, 1215 ms after pointer leave, and again 263 ms later in stationary idle dwell. Normal/104.jpg at 4303 ms and 109.jpg at 4469.7 ms show the stable restored composition before wheel. The reduced report records exact zero translations and RAF idle in the matching states. No remaining work for this finding.

### keep

Keep the stationery arrival, heart line, image-only depth, stationary HTML controls, native scrolling, reduced-motion composition, and offscreen pause. This ship verdict covers the two scored fixes and their observed regressions; it is not a new whole-surface audit. CDP frames and local timestamps do not certify hardware frame rate. Hidden-tab behavior, a full 14-second light cycle, mobile motion, and numerical reference fidelity were not recaptured in this verdict pass.
