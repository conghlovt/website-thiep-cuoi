# Home UI audit and entrance motion

User requests Impeccable bug review plus scroll entrances and button/text/image/card feedback on the homepage. Extend090 composition; preserve contents, source data, gallery157, real opening behavior and other pages. No new images or dependency.

Motion thesis: a restrained editorial sequence. Headings enter along their reading direction, image frames reveal their lower edge, comparable cards line up as lists. Content is visible before JS/observer, text opacity stays1. Stable pointer targets; hover/focus animates icons/color/inner imagery. Existing gallery loops remain the focal repeating motion.

Budget: one observer, one-shot entrance, at most4 active animations, list stagger≤120ms. No animated blur/layout, no delay on actual actions. Focus/pointer entry finishes a moving interactive target; offscreen/hidden/unmount/reduced cancels to its visible resting state. Reduced motion skips spatial effects and retains short color feedback.

Acceptance: measured audit findings corrected; mobile/desktop/medium render and interactions preserved; normal/reduced entrance and hover captures, re-entry/interrupt/fallback tests; build/lint/workspace/Graphify and independent motion/finish reviews. Document scope and remaining limits.
