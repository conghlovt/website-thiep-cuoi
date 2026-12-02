# Synchronize covered templates in the local website

Date: 2026-12-01

Updated all 13 replacement-cover entries: CL164, CL49, CL03, CL015, CL75,
CL87, CL96, CL17, CL19, CL60, CL52, CL77 and CL84.

- Captured the current rendered covers as `preview.jpg` in each existing V5
  asset directory, with decoded images and loaded fonts. The aspect ratio
  matches catalog cards so the cover artwork is not cropped by the card.
- Updated frontend and backend catalog thumbnails and opening metadata.
  CL17, CL19, CL52, CL77 and CL84 previously remained marked without a cover.
- Added `node THIEP_CUOI_ONL/scripts/build-full-catalog.mjs --sync-covers`
  to update just the covered entries in both catalogs. Normal catalog generation
  also applies the replacement-cover metadata.
- Compared before/after catalogs: exactly 13 entries changed in each file,
  confined to thumbnailUrl, hasEnvelope, openingEffectType and openingEffectLabel.
  Other templates and fields were preserved.

Verification: production build passed; catalog script syntax passed. All 13
entries at mobile 390px and desktop 1280px loaded the new cover thumbnail,
appeared in WITH_OPENING and were excluded from WITHOUT_OPENING (26 checks).
Inspected rendered CL52/CL77 catalog screenshots. Graphify refreshed/exported.
Evidence: `tmp/catalog-cover-sync-verification.json`, `tmp/catalog-CL52-*.png`,
`tmp/catalog-CL77-*.png`.

Website: http://localhost:5173/mau-thiep/cinelove?opening=with
This changes the local website and production build, not an online deployment.
