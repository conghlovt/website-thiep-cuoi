# Impeccable motion verdict — current instant preview

**Disposition: ship.** Review covers the87 referenced composited frames/crops in `motion-stream-report.json`, not hardware FPS.

- Entry paints interior by53,3ms after the recorded hover action; sustained travel has no replay or sibling movement.
- Exit frames37,1–170,4ms retain control geometry and fade/return without visible brightness dip, orphan layer or control reflow. Poster settled by187,1ms; native phase events remove the preview183ms after leave.
- Shadows, badges and neighboring Card remain stable.
- Reduced motion holds at offset0 through the stationary capture; native manual click shows the next section with controls retained.
- No material fixes remain. Preserve immediate activation, one moving Card, bounded segment lifecycle, fixed geometry and original live demos.

The earlier screenshot-only packet was rejected for missing intermediate exit frames and an unexplained reduced capture state. Continuous screencast with native event/action timestamps replaced it; use `motion-stream/` as current evidence.
