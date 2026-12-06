# Data / compatibility

Template: stable id/code/slug/node identity; canonical source LOVEA. Old aliases are accepted at boundaries. No duplicate template records.

Editor document: current engine LOVEA_CANVAS_V1, legacy CINELOVE_CANVAS_V1 read with equivalent validation. New serialization uses current engine; persisted historical snapshots/revisions retain original bytes until an explicit user operation creates a new version.

Admin store: canonical lovea_admin_store_v1/theme; old cdcl_admin_store_v1/theme read as fallback, left intact. Only exact legacy seeded brand/settings values migrate. Custom domain, contact, financial records, invitations and IDs remain intact.

URLs: canonical namespace is virtual in source and materialized for generated previews; original physical sources and old links remain valid. Migration V17 changes only template source/default.
