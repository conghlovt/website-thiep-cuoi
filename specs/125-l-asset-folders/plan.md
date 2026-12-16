# Plan

Graphify query identified TemplateCoverPoster, weddingCoverV5.assetUrl and the cover profile map. Actual code adds legacy HTML preparation, collection covers, editor image resolution, catalog generator and preview metadata tests.

1. Inventory directory mappings, hashes and collisions; inspect retention constraints.
2. Rename matching folders bottom-up, update path-only references in code/docs/config and dynamic path builders. Do not change identifier fields, source IDs or applied migrations.
3. Add a small canonical asset-path resolver for saved URLs and local middleware redirects; keep source opening engines self-contained for serialization.
4. Remove verified obsolete public/images/card-interiors and public/images/interiors (1547 files, ~57.5MiB), their poster generation, and the empty old frontend tree.
5. Verify file hashes after moving, static/dynamic image URLs, production builds and157 real source previews; refresh Graphify once.
