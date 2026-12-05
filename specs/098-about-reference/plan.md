# Implementation plan

Implement the approved reference on `/ve-lovea` only. Keep the existing router, authentication, creation flow and default public Header/Footer. Add an explicit About variant; scope every new style to that variant or the About page. Use small route components, semantic sections and actual configured links.

Use generated photographic assets with recorded prompts and native alpha for the hero/silk. Use a clean capture of the real editor inside a CSS device frame. Text stays native HTML. No invitation data or animations change.

Motion: one finite hero arrival, a heart stroke, restrained image depth and one-shot section reveals. No animation when reduced motion is requested. Stop depth updates offscreen or with a hidden document; do not update React state per frame.

Validate the built page at 1024, 1440, 1280, 820, 390 and 360 pixels. Compare the composition manually against the inline reference; a numerical pixel diff is unavailable because the supplied reference has no local raster. Verify native links, keyboard/focus, images/fonts, reduced motion, console and neighboring routes. Run TypeScript, lint, build, workspace gate and refresh Graphify once. Deliver local HTTP screenshots and a candid report.
