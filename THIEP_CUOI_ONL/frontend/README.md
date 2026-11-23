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

Vite prepares template HTML for both dev and production; review vite.config.ts together with src/features/invitation/legacyTemplatePreparation.ts.

The currently unintegrated authService/mediaService/orderService modules correspond to existing backend APIs and are retained. The catalog generation tool at ../scripts/build-full-catalog.mjs writes the frontend catalog; keep backend/src/main/resources/data/fullTemplateCatalog.json synchronized when regenerating. Legacy template assets are runtime inputs, including dynamically referenced files.

See [architecture](../docs/architecture.md) and [layout QA](../tests/layout-qa/README.md).
