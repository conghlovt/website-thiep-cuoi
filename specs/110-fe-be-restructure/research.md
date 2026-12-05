# Research

- Graphify identified application roots, catalog tooling and legacy Vite middleware dependencies; actual files confirmed relationships. Broad graph query was truncated, then exact plugin explanation supplied all 11 relationships.
- Web and admin own independent package-lock/node_modules. Keep installs isolated to avoid changing resolution.
- Compose contains only PostgreSQL with named volume pgdata. Keeping its directory preserves thiep_cuoi_onl_pgdata and ports.
- be/start-local.ps1 looks two levels up for downloaded OAuth JSON. Backend relocation preserves depth; no credential-content edit/read needed.
- public/legacy contains patched runtime content and long Windows paths. Use extended paths for hash snapshot; never regenerate catalogs or unzip originals.
- Vite public copy and prepared HTML are required production output; do not remove assets to claim a faster build.
- Current Maven launcher uses machine-specific JDK/Maven. Document this existing limitation rather than upgrade toolchain during migration.
- Integrity baseline has exactly 5 failures: catalog mismatch; missing historical chungdoi archive; tools/investigation and two descendants. Preserve evidence and compare after path adaptation.
