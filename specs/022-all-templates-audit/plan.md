# Implementation Plan: All-Template Audit & Convergence

1. Static asset & configuration audit across all `277` catalog items and `188` CineLove source configs (`0` missing local assets verified).
2. Shared runtime repairs:
   - `sourceTemplateRuntime.ts` + `legacyTemplatePreparation.ts`: replace `.words` skeleton bars inside `.letter` with clean couple `<img class="letter-image">` across all `PluginAnimatedEnvelope` templates (`41`, `42`, `44`, `48`, `53`).
   - `sourceOpening.ts` + `archivedTemplateRepairs.ts`: NFC-normalize cover hint text (`thiep-cuoi-48`), generalize `.envelope-container` cover pause/open rules, infer nearby venue addresses for empty-address `UnifiedMap`/`SimpleMap` nodes, always add `[data-cl-map-address]` fallback links, and repair placeholder `cinelove.me` direction links.
3. Full production build + 188-template Chrome CDP sweep + representative Detail Modal verification across all opening/map/Chung Đôi types (`1280` & `390`).
4. Stop all test processes and inspect result screenshots.
