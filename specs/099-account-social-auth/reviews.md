# Independent reviews — account refinement

## Visual finish: ship
Fresh reviewer opened13 required native frames: login/register at320/360/390/820/1440, mobile menu, email error and OAuth cancellation. It found no material visual fix. Keep compact mobile header, direct mode navigation, restrained tablet panel, balanced desktop photo/form, and honest unavailable-provider state. Verdict applies to rendered UI, not live Google/Meta activation; controlled-response captures were labeled.

## Security/integration
Fresh backend/frontend audit confirmed fixed callback URLs, OIDC/server profile validation, state/nonce, no automatic email linking, single-use60s browser handoff, exact Origin, no provider token retention, stateless API isolation and shared frontend callback request. It found configured CORS origins were ignored by an older application rule. A narrow correction now merges configured origins with existing dev patterns; three regressions test HTTPS upstream success, unknown external rejection and preserved localhost behavior. Full suite:39 passed, compile passed. Source changes restricted to SecurityConfig and OAuthSecurityFlowTest for that finding.

## React/source
Applied React Best Practices checks to component boundaries, controlled async state, hook dependencies, native forms/labels, state derived from the URL, request cancellation and one-use callback deduplication. Hoisted date evaluation and passed the focus ref explicitly to avoid new compiler warnings. Unknown callback reasons use own-property lookup, including `__proto__`, and render safe fallback copy.

No actual provider app credentials were available, as the user confirmed. No external account/console was registered or published. No production OAuth success is asserted.
