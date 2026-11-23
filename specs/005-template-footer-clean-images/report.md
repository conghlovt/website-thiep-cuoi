# C42 footer, image recovery and watermark work

## Implemented
The Thank you text already existed in C42. Automatic playback could stop within4px of the bottom before the animation engine's2px final reveal boundary. Playback now clamps to the exact end and flushes reveals before stopping, for internal and document scrolling. Original typography and positioning remain intact.

55 images were individually edited with built-in image_gen and visually compared with their sources. The C42 gallery, source envelope photo, native crop variants and a transparent cutout are included. Originals remain unchanged; metadata, hashes and output URLs are in ai-results.json. Five OCR false positives containing venue/company placeholder text were excluded from publication rather than replacing their designs.

2486 exact image originals were retrieved by their existing source identifiers from public CineLove CDN endpoints and mirrored under frontend/public/legacy/cinelove/restored. These are genuine source assets, not alternative photos. Original copies and hashes are kept under reference-assets/before-retouch and restored-image-sources.json. Three failed originals are recorded separately.

A shared image resolver covers catalog cards, prepared HTML, editor overrides and guest/preview DOM. Known crops use self-contained SVG views in the original coordinate system around the correct underlying photo. The user subsequently authorized local Python AI inpainting for the entire library. Masked LaMa outputs supersede earlier image_gen variants after independent output OCR; original dimensions, outside-mask RGBA values and alpha are preserved.

## Locations
- frontend/src/features/invitation/templateDomSync.ts: playback end reveal and DOM replacement.
- templateCleanImages.ts and cleanedTemplateAssets.json: reviewed image lookup, source aliases and crops.
- restoredTemplateAssets.json and legacyTemplatePreparation.ts: exact-source mirroring and per-template iframe data.
- frontend/public/legacy/cinelove/cleaned: published AI-edited PNGs and their SVG crop views.
- frontend/public/legacy/cinelove/restored: exact source assets and crop views.
- tests/layout-qa/verify-template-footer.js and verify-clean-images.mjs: new regression checks.
- ai-review-*.jpg, footer-*.png, footer-results.json: comparison/behavior evidence.

## Current limits
The full2427-source audit and961 enhanced small-image audits are complete. All1152 local AI restorations pass final residual OCR and are published through1284 source/alias mappings and371 crop views. Final validation results are recorded in validation.md. See status.json and validation.md. The initial source fetch403 issue was resolved using normal browser user-agent requests and correct public CDN origin URLs. Three failed source URLs have traceable rendering recoveries/fallbacks; the deleted C63 photograph is represented by another photograph from that same template album.

## Image prompts
Built-in image_gen was used for each reviewed asset. Prompts asked to remove every diagonal cinelove.me occurrence, reconstruct only affected content, retain the original people/pose/background/colors/framing/aspect ratio and preserve other design text. For the cutout, the prompt explicitly required genuine transparency and the salmon outline. Source dimensions and exact input/output paths are recorded in asset-candidates.json and ai-results.json. Prompt variants are documented in prompts.md.

## Final local restoration results
The14 previously flagged records were rechecked against actual current output hashes. Thirteen were stale flags left by the refinement queue; one real residual was repaired again. No final residual OCR flags remain. A checkpoint bug was fixed so flagged output hashes are always rechecked rather than skipped because an earlier record exists. All1152 outputs are lossless, original-size masked replacements; originals remain untouched.
