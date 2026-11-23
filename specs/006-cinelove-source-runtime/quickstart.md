# Rebuild and verify the CineLove source pipeline

Run from the workspace root in PowerShell.

```powershell
python scripts/import-cinelove-source.py
python scripts/recover-cinelove-media.py
python scripts/recover-cinelove-fonts.py
python scripts/import-cinelove-source.py
node THIEP_CUOI_ONL/tests/layout-qa/verify-source-configs.mjs
```

Start one development server for browser verification.

```powershell
npm --prefix THIEP_CUOI_ONL/frontend run dev -- --host 127.0.0.1 --port 5173
```

Run browser suites sequentially. The Chrome CDP harness owns its test browser.

```powershell
$env:BASE_URL='http://127.0.0.1:5173'
node THIEP_CUOI_ONL/tests/layout-qa/verify-source-catalog.cjs
node THIEP_CUOI_ONL/tests/layout-qa/verify-cinelove-regressions.js
node THIEP_CUOI_ONL/tests/layout-qa/verify-template-footer.js
node THIEP_CUOI_ONL/tests/layout-qa/verify-c42-typography.js
node THIEP_CUOI_ONL/tests/layout-qa/verify-c63-opening.cjs
npm --prefix THIEP_CUOI_ONL/frontend run build
```

The importer validates all original graphs against supplemental JSON before publishing per-template files. Repeated runs preserve identical output. Prepared production HTML includes one normalized template per invitation.

Read report.md and source-gaps.json for original-resource gaps, archived variants, invalid-crop recovery and earlier fallbacks. Adding exact missing files to their source paths under public/legacy/cinelove/_external and rerunning import updates matching references.
