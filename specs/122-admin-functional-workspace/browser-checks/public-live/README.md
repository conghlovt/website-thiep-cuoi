# Public web acceptance

Run `../public-workspace-live.cjs` from the workspace root only after the root
fixture and the Admin browser runner signal readiness. The ignored fixture names
the disposable local API; the separate public-template handoff contains only a
published test template identity and image URL. No Owner cookie or password is used.

The real HTTP flow checks database-backed public prices/config/catalog, an image
uploaded by Admin, and the published generated document mounted by the public
preview route at 1440px and 390px. Browser screenshots contain synthetic fixture
content only. Public brand/contact strings are compared with API responses.

Network failures are a separate transport section: the runner uses `route.abort`
for pricing/catalog requests, asserts honest error states without seeded fallback,
then removes the interception and retries against the actual API. It never supplies
a mocked response. An unmatched real catalog search checks the empty state.

`results.json` records the two forms of evidence separately. The runner writes
the ignored `admin-public-browser.done` marker only after every check passes.
Mobile uses Chrome viewport/touch emulation, not a physical phone.
