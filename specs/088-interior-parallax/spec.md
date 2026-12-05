# Nội dung thiệp và bộ sưu tập parallax

User: all sample cards show interior invitation content; covers only in demo/detail. Redesign featured collection with parallax scrolling. Preserve invitation data, cover behavior, existing user preview work and account/public routes.

## Acceptance
1. Home collection, public catalog and legacy template cards display rendered interior posters, not cover thumbnails.
2. Interior posters come from actual original documents with opening overlay dismissed; no data rewritten. Missing poster falls back to labelled placeholder, never silently to a cover.
3. Demo/detail continue starting closed and open only by user activation.
4. Featured collection layers respond to page scroll at distinct bounded speeds, no scroll hijacking/autoplay. Selection, swipe and keyboard still work; current sample stays readable.
5. Reduced motion yields static composition and normal controls; pause work offscreen/hidden, no permanent RAF loop.
6. Verify all poster files and representative actual renders, browser interaction/motion, build/lint, update Graphify and scoped DESIGN.

Scope: display assets/components. No edits to source template content, canonical cover assets, pricing/auth/backend/admin.
