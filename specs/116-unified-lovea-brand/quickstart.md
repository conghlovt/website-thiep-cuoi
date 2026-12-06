# Verification

Web/admin: build and lint at their package roots. Confirm Lovea on public pages/editor/admin desktop1440 and mobile390, menus and buttons remain usable.

BE: LOVEA_DB_QA=true Maven package; isolated migration test preserves all non-source fields and verifies source filters old/new. Main DB applies V17 only after private backup and protected-record fingerprints.

Browser QA: load an old-engine draft, save into new engine, publish/restore via actual API, and load old/new demo URLs with valid image/font assets. Confirm no storage account bypass or unsigned private-media access.

Workspace: python -B scripts/verify-workspace.py; catalog equality, canonical archive hashes, old migrations and157 sourceHTML/manifests; Graphify exact app scope then HTML export. Record all expected compatibility-only legacy references.

Repeat final scoped checks from the workspace root after building web:

```powershell
node --test THIEP_CUOI_ONL/tests/brand/*.test.mjs
node specs/116-unified-lovea-brand/run-template-alias-checks.mjs
python specs/116-unified-lovea-brand/test_template_aliases.py
node specs/116-unified-lovea-brand/audit-imports.mjs
node specs/116-unified-lovea-brand/verify-final.mjs
node specs/116-unified-lovea-brand/browser-checks/final-smoke.cjs
```

The final smoke uses local web/admin/QA servers (5183/5184/5185). All matrix writes and uploads use the isolated QA API/schema, not public invitation records. The scripts under this feature keep their evidence together.
