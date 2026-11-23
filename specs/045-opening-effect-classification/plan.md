# Implementation Plan: Opening Effect Classification

1. Sync `fullTemplateCatalog.json` deterministically from actual CineLove (`preview.html`, `config/*.json`, custom covers) and Chung Đôi (`demo.html`) files.
2. Extend `domain.ts` (`TemplateOpeningFilter`, `openingEffectLabel`), `catalogData.ts`, and `catalogService.ts` (`opening` filter in `filterTemplates`).
3. Update `TemplatesPage.tsx`, `TemplateCard.tsx`, and `InvitationDemoModal.tsx` with count breakdowns, interactive filter pills (`?opening=with|without`), and status badges.
4. Build (`oxlint`, `tsc -b`, `vite build`) and verify in real Chrome at `1280×800` and `390×844` across `/mau-thiep`, `/mau-thiep/cinelove`, `/mau-thiep/cinelove?opening=with`, and `/mau-thiep/chungdoi`.
