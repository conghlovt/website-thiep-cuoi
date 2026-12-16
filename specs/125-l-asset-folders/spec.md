# Rename CL asset folders to L and remove obsolete preview captures

User request: rename all cl folders to l and remove unnecessary content.

Constitution review: preserve template IDs, invitation data, payment records, source artwork and historical migrations. Directory prefix conversion preserves case (CL08→L08, cl08→l08); names like class/cloud are unrelated.

Clarification resolved from request and repository: rename folder segments, including review/snapshot folders, without renaming public template codes or persisted cl-thiep-cuoi identifiers. Dependencies, nested repositories, database storage and private uploads are outside cleanup.

Acceptance: no matching CL/cl directory segments remain in the inspected workspace (excluding dependency/generated trees); all static/dynamic asset paths resolve; saved CL image URLs remain compatible; obsolete screenshot-strip/poster captures are removed only after confirming the live renderer no longer references them. No source media/fonts/audio/uploads removed. Run build/lint, source-template browser checks and workspace integrity.
