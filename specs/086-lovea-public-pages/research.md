# Research and decisions

- Existing authService supports email login/register/current-user/logout through /api/v1/auth. No OAuth endpoints found. User explicitly selected email with unconnected social controls.
- Catalog and pricing already have independent URLs but legacy look. Use new public implementations at canonical routes; preserve collection-specific legacy catalog and original templates/drafts.
- Existing guide article IDs support location.state article selection. Support page links to actual selected article.
- Existing source assets CL122/photo.webp, cover previews and generated stationery background have provenance in spec085. Reuse clean plates; do not generate replacement UI or text inside bitmap.
- Existing API client sends bearer token; no new token store introduced. QA may intercept synthetic responses solely for contract tests, labelled distinctly from live backend tests.
