# Specification: Template footer and clean photographs
Created: 2026-11-14. Status: Implementation.

## User scenarios and testing
### US1 (P1): The closing Thank you caption appears when automatic playback reaches the end, without manually scrolling. Acceptance: at viewport heights where the caption is below the normal reveal threshold, playback reaches the true end and reveals it.
### US2 (P1): Remove CineLove lettering embedded in existing template images, including reused and cropped instances. User explicitly confirms ownership/authorization and authorizes local AI inpainting through Python for the full recovered library (2026-11-14). Acceptance: reviewed cleaned originals are referenced by preview, editor, guest and catalog; source originals remain preserved.

## Requirements
- FR-001: Flush end-of-scroll reveals before stopping motion playback for internal and window scrolling.
- FR-002: Keep original closing text, typeface, position and animation; prevent clipping.
- FR-003: Use local AI inpainting for the authorized full library. Preserve original dimensions, alpha and all pixels outside the watermark mask exactly. Keep previous image_gen results as reviewable variants; prefer local results where validated.
- FR-004: Apply reviewed replacements consistently to all templates referencing the same image, including CDN/local URL variants and exact crops.
- FR-005: Record source hashes, generated files, review state and any missing/unavailable sources; never claim unprocessed photographs have been cleaned.

## Success criteria
- SC-001: Automatic playback reveals Thank you at mobile/desktop sizes, then reports100% and stops at the true bottom.
- SC-002: Existing typography and CineLove regression suites pass, production builds.
- SC-003: Every detectable CineLove photo watermark with an accessible original receives a reviewed replacement; missing source files are explicitly listed.

## Assumptions and edge cases
Text already exists in C42 source. The defect is end-of-scroll cleanup before final reveal. Many gallery URLs are remote and absent from user archives/local files; initial direct download requests return403. Watermark detection may use OCR/image analysis, but raster edits must use the chosen AI tool. Do not replace missing photographs with different poses or remove unrelated photographer lettering.
