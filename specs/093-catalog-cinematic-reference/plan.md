# Plan: cinematic catalog opening
## Technical context
React19/TypeScript/Vite, existing React Router query params, Lucide icons, local Lovea Display/Inter fonts. No new packages, backend or data model. CSS scoped to lovea-catalog-page/lovea-catalog-header.
## Constitution
Domain-local catalog hero/motion components; native semantic controls and focus; existing data/callbacks and preview lifecycle retained; visual/build/lint/integrity checks required. Existing catalog/archive integrity failures remain out of scope.
## Architecture
CatalogPage keeps current filtering/sorting/pagination and exposes callbacks to CatalogCinematicHero and CatalogDiscoveryControls. Header adds exact-route class and one passive scroll attribute update, preserving all other routes. Hero owns layered image artwork and bounded pointer/scroll RAF with visibility/reduced-motion cleanup. Search draft derives from URL without remounting input. Metadata supplies filters and count.
## Assets
Generated transparent stationery composition, opaque velvet/champagne backdrop, transparent photographic filmstrip. All UI typography/icons/controls remain DOM/SVG. Right scene may be one composite per user brief. Original and optimized alpha assets saved locally with prompts/provenance. No generated image masquerades as a specific template screenshot.
## Motion
One authored stationery arrival, small image-only pointer/scroll depth, light breathing on a bounded graphic. No text/control parallax, hover target movement or full-screen video. Stop loops offscreen/hidden and remove spatial motion for reduced preference. Header dimensions constant across background transition.
## Verification
Capture baseline and final1728x864/1440/1280/820/390/360. Functional query variants, URL/history, quick filters and combinations, native selects, reset/page1, details/demo/create/login/menu. Geometry and behavior regression for instant previews; other-route screenshots. Motion normal/reduced/exit evidence and independent Impeccable review; no universal FPS/pixel-perfect claim.
