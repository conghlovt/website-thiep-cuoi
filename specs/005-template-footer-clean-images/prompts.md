# Image edit prompt set

Tool: built-in image_gen. No CLI fallback and no local Python raster retouching.
Each source image was an edit target. User explicitly confirmed ownership/authorization and selected individual AI edits. All instructions below were instantiated with that target's original dimensions.

## C42 hero
Edit target: the supplied original wedding photograph. User owns/has authorization to remove its watermark. Remove every occurrence of the diagonal text cinelove.me, including at top left, across the couple, and near the bottom. Reconstruct only affected underlying pixels. Preserve faces, identities, pose, hands, dress, flowers, hair, suit, lighting, framing and1280x748 aspect ratio. No cropping, new text, logos, beautification or other changes. Opaque output.

## Source photo batches
Authorized precision image edit. Remove only every diagonal cinelove.me / CineLove.me wordmark at top/middle/bottom. Restore affected pixels from their surroundings. Preserve identical people, faces, expressions, body shapes, hands, clothing, hair, poses, shoes, bouquets, background, lighting, colors and original aspect ratio. Preserve unrelated text and photographer marks. No beautification, reframing or artistic changes.

## Designed images
The source-photo instructions additionally required every other word, name, date, punctuation mark, QR code, font and layout to remain unchanged. Five design-text false positives were excluded from the published registry.

## C42 recovered album
Authorized precise edit of the supplied original image. Remove only all cinelove.me lettering at every top/middle/bottom location; reconstruct underlying hair, skin, fabric and background. Preserve identities, faces, poses, flowers, clothing, hands, lighting, colors, exact composition and original aspect ratio. No reframing, beautification or additions.

## Transparent sticker re-edit
The source image is a transparent cutout/sticker. Preserve its transparent background, full silhouettes and existing salmon pink outline. Remove only CineLove lettering. Do not add an opaque black/white backdrop; preserve genuine alpha. transparent_background=true was used for this final output.
