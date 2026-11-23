# Plan: C42 seven repairs
## Summary
Add standalone serializable archived interactions for map/form/hint events in prepared HTML and shared runtime; keep bindings idempotent. Add C42 presentation defaults after source application and before saved edits. Stop C42 preview from opening implicitly. Add scoped original-image source keys and reverse aliases to existing manifest publishing, then regenerate source media maps.
## Technical Context
Existing TypeScript/React/Vite/Python and Chrome CDP harness. No new runtime dependencies, BE/schema changes or external generation. Source snapshots remain authoritative and unmodified; repairs are explicit compatibility defaults.
## Constitution Check
Constitution is an unfilled template; no additional gates. Design preserves existing boundaries.
## Research
Read-only research agent confirmed C42 UnifiedMap iframe lacks q/output; PluginForm native radio checked state is not reflected by saved guest-ui checked classes after original Next scripts are stripped. Feed preview unconditionally calls triggerOpenEnvelope. Paragraph source pre-wrap adds excessive lines; C42 layout requires scoped fit. The requested divider material is empty in saved markup. Source originals are retained for damaged face recovery.
## Project Structure
frontend/src/features/invitation/archivedTemplateRepairs.ts; sourceTemplateRuntime.ts; legacyTemplatePreparation.ts; CineLoveFeedPreview.tsx. Image override publication in scripts/build-clean-image-manifest.py and templateImagePolicy.json. Focused test in tests/layout-qa/verify-c42-seven-repairs.cjs. Evidence here.
## Validation
Development and production browser interaction checks; screenshot and measured paragraph bounds; exact original hashes; source/crop/resolver checks; general188-template, C42 captions/footer and C63 opening suites; build/lint. Stop owned servers/browser and do not start AI jobs.
