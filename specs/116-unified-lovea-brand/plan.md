# Implementation Plan: Unified Lovea brand

## Technical Context
React19/TypeScript/Vite web and admin; SpringBoot4/Java27/PostgreSQL/Flyway BE. Reuse existing typography, palette and motion; no dependency. Scope source namespaces, current brand copy, canonical metadata, URL adapter and migration. Existing historical manifests/migrations/archives remain immutable.

## Constitution Check
Feature boundaries retained. Brand changes explicit user authorization. Canonical Lovea source/engine contract with bounded compatibility; no API security bypass. Snapshot and real DB backup before apply. Build/render/integrity gates. No unrelated redesign or domain acquisition.

## Structure / Ownership
- Web source: features/lovea-editor, LoveaFeedPreview, utils/loveaIdentity; rename consumers together.
- BE: CanvasDocumentEngine, TemplateBrand, V17 migration; dual-read, canonical responses.
- Root: admin brand/store migration, catalog/source, canonical /templates/lovea URL adapter in tooling and integrity resolver, docs/tests.

## Research decisions
Current Lovea editor storage keys remain; old cdcl_admin keys copied only after valid load. Old source/engine aliases are data compatibility, not a second brand. Stable cl IDs and native asset bytes remain. Lovea URL maps to physical archived resources; no fake domains/hosts. Admin demo default external endpoints removed if exact old placeholders; configured real endpoints preserved. Existing old audit/payment records preserve transaction identity. Canonical source labels LOVEA; source origin/history documented separately.

## Validation
Negative engine/source compatibility tests, isolated V16→17 DB comparison, real QA old/new document save/publish/history, old/new URL asset loads, admin store migration including custom fields, desktop/mobile screenshots, build/lint/integrity. Compare all157 sourceHTML/manifest hashes and all old migration hashes. Record required legacy references and remaining limits.