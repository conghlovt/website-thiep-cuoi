# C42 clean photo repair
Date: 2026-11-17. User correction: repair the damaged watermark-free photos; do not restore watermark-bearing originals to the card.

## Requirements and acceptance
- Publish no watermark-bearing original photographs for C42.
- Inspect all11 photographs and the QR resource. Repair damaged eye/skin/background regions; retain good cleaned variants. Use built-in image editing AI for damaged areas, with original/reference identity guidance. Existing authorization permits Python local image processing; use localized blending to retain good pixels rather than replacing whole identities.
- Keep framing, dimensions/crops, source IDs and the seven functional repairs. Preserve originals privately as references.
- Make reviewed source mappings authoritative over the previous originalSourceKeys rollback, including archived/CDN/old retouched URLs and envelope crops.
- Verify edited regions visually, outside-region pixel invariance for localized repairs, clean source URL resolution, browser image decoding and the production build. No new AI or server processes remain after completion.

## Scope
Eleven photographic assets, one QR image and two unmarked design resources referenced by C42. Only five photo variants need a new repair pass; other cleaned photographs are retained after visual inspection. This supersedes feature010 FR-005's original-image rollback and its publication acceptance check.
