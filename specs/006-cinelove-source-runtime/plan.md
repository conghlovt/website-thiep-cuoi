# Implementation Plan

## Technical Context
Python standard-library streaming archive importer and LZUTF8 decoder. Existing React/TypeScript/Vite application, archived component HTML/CSS, shared DOM runtime, existing clean-image resolver and Chrome CDP harness.

## Constitution Check
The project constitution contains unfilled template placeholders. Follow existing FE/BE structure and user-authorized scope.

## Architecture
Decode all 188 original node graphs and compare complete values against supplemental JSON. Retain all source props/hierarchy in versioned per-template public JSON with archive/member hashes and deterministic compact index. Validate tree references and all observed component/motion types. Generate local media inventory and per-template references.
Vite development and production HTML preparation inject only the active template JSON. Shared DOM baseline hydration runs once before editor scans or saved overrides. Preserve source component markup, CSS, widgets and crop geometry. Geometry/typography and source image defaults supplement DOM without resetting later edits. Source settings drive entrance motion and continuous layers. Opening type and inline components use one shared configuration-aware controller across preview/editor/guest.
Use source CSS keyframes for continuous motion and retain separate outer geometry, entrance child and continuous-motion child. Recover media using existing local clean/restored mappings, archived resources and accessible original URLs. Record failures with provenance.

## Phases
1. Deterministic importer, source comparison and graph/media audit.
2. Per-template delivery and shared source baseline.
3. Source motion/opening integration and editor compatibility.
4. All188 source/browser checks, existing regressions and build. Stop owned test processes afterwards.

## Validation
The user explicitly requests automatic verification. Test full source data equality, deterministic generation, graph integrity, media existence, exact original text/styles, configured motion, covers, scrolling and saved overrides. Run browser checks sequentially with one owned headless browser and bounded concurrency to limit RAM.
