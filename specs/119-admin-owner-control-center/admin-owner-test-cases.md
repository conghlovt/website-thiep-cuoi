# Acceptance cases and evidence boundaries

Executed results belong in the final report. A case below being specified does not mean
the corresponding feature is implemented or production tested.

| # | Required case | First-slice coverage | Remaining acceptance |
|---|---|---|---|
| 1 | Anonymous cannot read Admin | real security-chain tests | real admin APIs and E2E login |
| 2 | USER cannot gain OWNER | current DB role/stale claim/method tests | real admin business endpoints |
| 3 | Foreign order inaccessible | order service and MockMvc scoped tests | PostgreSQL order integration |
| 4 | Customer cannot confirm payment | endpoint removed and explicit denial tests | verified provider-only receipt |
| 5 | Duplicate webhook grants/posts once | not implemented | replay + concurrent provider events + DB transaction |
| 6 | Wrong amount needs reconciliation | not implemented | under/overpayment/receiver/reference queue |
| 7 | Refund bounded by actual paid amount | not implemented | partial/full concurrent proof-backed refund |
| 8 | New prices preserve old orders | new-order price and old-order read tests | versioned plan/benefit snapshots |
| 9 | Hidden template excluded for new customers | not implemented | catalog visibility adapter + regression |
| 10 | New template version preserves old cards | existing editor snapshot suites retained | admin version publication integration |
| 11 | Template rollback | not implemented | real version history and restore |
| 12 | Image replacement preserves animation/crop | existing customer editor suites retained | reasoned admin assistance E2E |
| 13 | Video modal/editor loads correctly | not implemented | processing/Range/play/close/retry |
| 14 | Publication error has clear message | existing customer editor behavior retained | real admin recovery/action center |
| 15 | Owner revokes session | not implemented | rotation/revoke/all-device logout race cases |
| 16 | Referenced media cannot be deleted | existing MediaService tests retained | admin refs across versions/storage |
| 17 | Revenue/cost/capital/refund totals correct | not implemented | exact-money DB journal and report tests |
| 18 | Dashboard reflects real backend | production demo excluded only | aggregate/API/UI consistency |
| 19 | Persistence across refresh/browser | production demo excluded only | API-backed cross-browser CRUD |
| 20 | Backup recoverable in isolation | not implemented | DB+media restore/checksum/RPO/RTO drill |

Additional first-slice cases: null identity, foreign/missing invitation checkout, malformed
signed UUID/missing subject, invalid signature/expiry, deleted/locked/unknown-role account,
immediate DB role demotion, password/OAuth locked issuance rejection, exact-origin CORS,
unknown future auth/guest endpoints denied, migration default/check/backfill preservation,
FREE zero-price order does not publish a card, no sample QR, production build excludes
demo even when its environment flag is set, default development has no mock activation.

UI checks target 1440px and 390px, light/dark, keyboard/focus, landmarks, no overflow,
browser errors or API/storage access on the closed entry. Automated accessibility scan
does not replace manual assistive-technology testing. Local tests do not prove provider
integration, production load or recovery readiness.
