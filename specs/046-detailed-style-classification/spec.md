# Specification: Detailed 5-Dimensional Template Style & Category Classification

**Feature Branch**: `046-detailed-style-classification`
**Status**: Completed

## Problem
`fullTemplateCatalog.json` and `/mau-thiep` previously categorized all 277 templates using coarse and skewed buckets:
1. `style` dumped 96 templates into `ROMANTIC`, ignored all 7 Chung Đôi `minimalism-*` templates (`MINIMAL` had 6), and assigned only 1 template to `MODERN`.
2. `eventType` had only 4 buckets (`WEDDING`, `BIRTHDAY`, `GRADUATION`, `EVENT`), lumping Year-End Parties, Housewarming, Mid-Autumn Festival, and Valentine together, and `TemplatesPage` had no tabs for non-wedding occasions.
3. `colorTag` mislabeled numerous pastel, blue, cream, or black cards as `DO_HY` (121/277).
4. `TemplatesPage` exposed only 7 coarse category pills, lacked sub-styles, lacked color filters, omitted the `BASIC` tier filter (68 CineLove templates), and did not expose sub-types of opening effects.

## Requirements
1. Keep `CineLove` (188) and `Chung Đôi` (89) as **two separate collections** on `/mau-thiep` (per user selection A1).
2. Classify 100% of the 277 templates across **5 dimensions**:
   - **Event / Occasion (`eventType` + `eventSubType`)**: 9 detailed occasions (`WEDDING`, `BIRTHDAY_KIDS`, `BIRTHDAY_ADULT`, `GRADUATION_CEREMONY`, `CLASS_REUNION`, `YEAR_END_NEW_YEAR`, `HOUSEWARMING`, `MID_AUTUMN`, `VALENTINE_ANNIVERSARY`).
   - **Style Taxonomy (`styleCategory` [7 groups] -> `subStyle` [21 detailed sub-styles])**:
     - `TRADITIONAL`: `TRAD_SONG_HY`, `TRAD_LONG_PHUNG`, `TRAD_CO_PHUC_SEN`, `TRAD_FESTIVAL_HERITAGE`
     - `LUXURY`: `LUX_ROYAL_BAROQUE`, `LUX_PALACE_ORIENTAL`, `LUX_COUTURE_GLAM`
     - `FLORAL`: `FLORAL_BOHO_WATERCOLOR`, `FLORAL_BOTANICAL_GARDEN`, `FLORAL_CLASSIC_CERAMIC`, `NATURE_OUTDOOR_SCENIC`
     - `ROMANTIC`: `ROM_KOREAN_PASTEL`, `ROM_STUDIO_ELEGANT`, `ROM_VINTAGE_CALLIGRAPHY`
     - `MINIMALIST`: `MIN_CLEAN_TYPO`, `MIN_MONOCHROME_BW`
     - `MODERN`: `MOD_EDITORIAL_CINEMA`, `MOD_SOCIAL_SCRAPBOOK`
     - `ARTISTIC`: `ART_CHIBI_CARTOON`, `ART_ILLUSTRATION_SKETCH`, `ART_WATERCOLOR_WORLD`
   - **Color Palette (`colorTag` — 9 normalized colors with hex swatches)**: `DO_HY`, `HONG_PASTEL`, `XANH_LA`, `XANH_DUONG`, `KEM_VANG`, `NAU_CAM`, `TIM_LAVENDER`, `TRANG_TINH_KHIET`, `DEN_SANG_TRONG`.
   - **Opening Effect (`hasEnvelope` + `openingEffectType` / `openingEffectLabel`)**: Preserve Batch 45 audit (`129` with = `40` CL + `89` CD; `148` without) and filter by the 7 detailed opening effect types.
   - **Plan Tier (`tier`)**: `FREE`, `BASIC`, `PREMIUM`.
3. Provide adaptive, URL-synced multi-dimensional filtering inside `/mau-thiep/:collection` without horizontal overflow on mobile (`390×844`) or desktop (`1280×800`), plus detailed labels/badges on `TemplateCard` and `InvitationDemoModal`.
4. Generate a complete template-by-template classification report (`CL-001`..`CL-188`, `CD-01`..`CD-89`).
