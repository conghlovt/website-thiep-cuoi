# Frontend

React + TypeScript + Vite. Entry: src/main.tsx -> src/App.tsx -> src/app/router/AppRouter.tsx.

| Folder | Responsibility |
|---|---|
| src/app/router | Routes and lazy loading |
| src/pages | Route-level screens |
| src/features/cinelove-editor | Editor state and canvas bridge |
| src/features/editor | Shared editor types, constants and controls |
| src/features/invitation | Invitation rendering, iframe, animations and fonts |
| src/components/common, layout | Shared UI and site layout |
| src/services | API client and template catalog |
| src/hooks, types, styles | Shared hooks, domain types and style tokens |
| public/legacy | Dynamically loaded template HTML, fonts and images |

Run from this directory:

```powershell
npm ci
npm run dev
npm run build
npm run lint
```

Vite prepares template HTML for both dev and production; review tooling/legacyTemplatesPlugin.ts together with src/features/invitation/legacyTemplatePreparation.ts. vite.config.ts contains only application/server configuration.

Local dev/preview: http://localhost:5183. The `/api/v1` and `/uploads` proxies target http://127.0.0.1:8093. Dev and preview share this port; run one at a time.

The reviewed `src/services/fullTemplateCatalog.json` is the canonical catalog. From the app root (`THIEP_CUOI_ONL`), run `npm run catalog:sync` to copy its exact bytes to `be/src/main/resources/data/fullTemplateCatalog.json`, and `npm run catalog:check` to detect drift without writing files. Syncing does not regenerate entries, modify template HTML/manifests or update an already seeded database.

The tool at `../../scripts/build-full-catalog.mjs` can discover entries from source HTML; it preserves reviewed frontend fields for existing IDs and writes both catalogs from one serialized buffer. Its `--sync-covers` mode updates cover metadata from the frontend catalog and also writes both copies. Review generated changes deliberately. Run `npm run test:catalog` from the app root for sync/drift regression tests. Legacy template assets remain runtime inputs, including dynamically referenced files.

See [architecture](../../docs/architecture.md) and [layout QA](../../tests/layout-qa/README.md).

Prepared template HTML uses a bounded LRU in tooling/preparedTemplateCache.ts (16 entries, 16 MiB UTF-8 text budget). The middleware validates files/media on each request and invalidates changed HTML/config/media; production build output remains generated from source. See ../../docs/codebase-cleanup.md for deletion/retention evidence and measured results.
