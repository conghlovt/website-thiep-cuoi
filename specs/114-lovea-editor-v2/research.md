# Decisions
- Keep React state and existing template runtime: no rewrite or replacement animation library.
- Server editor_data becomes latest private draft; published_snapshot freezes the complete public DTO. Add revisions and optimistic checks; public reads never consult browser drafts.
- Protect mutation with JWT + owner lookup, reject unknown owned IDs instead of upsert. Public routes are explicitly allowlisted.
- Catalog tier and users.plan_tier exist: enforce the existing FREE/BASIC/PREMIUM ordering at publication, not an invented policy.
- Local keys are owner-scoped. Legacy unscoped data stays recoverable and is not silently adopted by another account.
- Full history snapshots reference asset URLs/IDs, not copied binary data. Template switches map semantic fields, never carry geometry by node IDs.
- Vault principles are references only. Existing springs/keyframes/runtime remain intact; no install scripts or agent instructions are imported.
