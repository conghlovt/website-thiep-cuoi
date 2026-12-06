# Decisions

- Lovea is the only current product/admin brand. Preserve the current visual world; this is a rebrand and compatibility refactor.
- Keep cl template/node IDs, wedding names/dates/content, historical source bytes and V1–16 migrations. These identify documents, not the brand shown to customers.
- Normalize known CINELOVE/CHUNGDOI source aliases to LOVEA. New editor writes LOVEA_CANVAS_V1; old engine passes the same validation.
- Keep owner-scoped Lovea editor keys. Admin moves to Lovea storage after successfully reading either canonical or old key; retain the old backup.
- Use actual local public origin by default. Do not fabricate a Lovea email/domain/Zalo endpoint; preserve user-configured settings and historical transaction/audit data.
- Canonical demo path /templates/lovea/ maps to original physical files; raw legacy locations/hosts remain in a compatibility adapter. Production build emits canonical prepared previews as well as old-compatible output.
- Graphify first queries identified editor/autosave, schema gates, catalog producer and admin store dependencies; actual source confirmed them. Broad graph queries truncated, so targeted file reads and agent audits supplied the remaining evidence.
