# Separate template collections — 2026-11-17

## Result
The catalog entry `/mau-thiep` now offers two separate collections:
- CineLove:188 templates at `/mau-thiep/cinelove`.
- Chung Đôi:89 templates at `/mau-thiep/chungdoi`.

Both source datasets reference the original277 stable template IDs. Existing internal unified lookup is retained for saved-document compatibility. Assets already occupy separate `legacy/cinelove` and `legacy/chungdoi` directories; no images, archives or publication policy were changed.

Search, styles, event types, tiers, sorting and pagination operate within the selected collection. Reset does not switch source. Switching collection or navigating history/remounting starts the correct source-specific page. Legacy style query links on the chooser are preserved when selecting a collection. Unknown collection slugs redirect to the chooser.

The editor's template picker now shows all templates in the current source collection (188/89), replacing the former first40 CineLove-only list. The draft resolver previously substituted a CineLove template of matching style when a Chung Đôi ID was requested; exact source identities are now preserved. Existing saved drafts were not migrated or overwritten.

## Review paths
- `frontend/src/services/catalogData.ts`: CineLove/Chung Đôi source arrays.
- `frontend/src/services/catalogService.ts`: source collection metadata.
- `frontend/src/pages/TemplatesPage.tsx`: chooser and route-scoped filtering.
- `frontend/src/app/router/AppRouter.tsx`: optional collection route.
- `frontend/src/components/common/TemplateCard.tsx`: source/identity attributes for integration checks.
- `frontend/src/features/cinelove-editor/{CineLoveEditorPage.tsx,cineLoveAutosave.ts}`: source-preserving editor entry and template picker.
- `tests/layout-qa/verify-template-collections.cjs`: development/production integration coverage.

## Verification
- Production build passed; existing large-chunk warnings remain.
- Lint exit0 with the existing8 warnings; no new warnings.
- Development and production browser checks passed: two chooser entries; all188 CineLove and89 Chung Đôi cards match the original source IDs exactly; no overlap; direct links, reload, switch, history, filter reset, legacy style query and unknown-route redirect work.
- Both editor entries retain source and show the complete matching188/89 template picker. Development checks verified resolution of all277 exact IDs without source substitution.
- Existing CineLove regression passed188 templates/12271 animation keys, geometry, automatic scroll, replay, lifecycle, editor and guest fixture.
- Current image registry checks passed2014 entries and2486 checksum-matching cached originals. All188 source graphs,12479 nodes and6301 localized references passed verification.
- Workspace verifier preserves all6 archive checksums and277 demo links/catalog equality, but exits1 because historical cleanup paths `tools/investigation`, its `reference/mehappy_rules.css` and `baselines/20261111` are currently absent. This feature did not delete or recreate those investigation assets.
- No backend schema/API change or database server was needed.

## Convergence
Checked FR-001 through FR-005, SC-001 through SC-003, both user stories and route/editor edge cases. No actionable gaps remain within this feature. Constitution checks skipped because the constitution is an unfilled template. Test process cleanup is recorded after shutdown.

Assistant-owned development/production preview servers stopped; no test browser remains listening on9333. Existing user services were preserved.
