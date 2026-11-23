# Data invariants
No domain schema changes. Catalog arrays retain original identities, metadata, ordering and image URLs. Image overrides remain {url,crops}; original mode stays durable. Template fallback ordering becomes createdAt ascending, then UUID ascending, maximum one row. API arrays and pagination behavior remain unchanged.
