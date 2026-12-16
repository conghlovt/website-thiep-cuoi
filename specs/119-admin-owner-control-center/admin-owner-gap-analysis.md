# Gap analysis

| Priority | Gap | Consequence | Work |
|---|---|---|---|
| P0 | public orders/foreign reads/mock PAID | unauthorized data/payment mutation | T005 scoped identity/remove mock |
| P0 | fixed ROLE_USER JWT | Owner/revocation ineffective | T006 current database role/status |
| P0 | sample bank QR | unverified real-looking transfer instructions | remove sample receiver/QR |
| P0 | simulated security/finance | browser changes look operational | T008 explicit development demo/production block |
| P1 | no MFA/sessions/audit/bootstrap | security phase incomplete | T009–012 |
| P1 | no admin API | UI cannot operate real records | T013–016 |
| P1 | PREMIUM price mismatch | inconsistent offers/orders | Owner approved 299000; preserve old order amounts |
| P1 | no plan snapshots/payment evidence | benefits/refund/dedup not guaranteed | T017–020 |
| P1 | generic admin preview | animation/layer loss risk | adapters/version tests T021–024 |
| P1 | browser finance | no real journal | T025–027 exact ledger |
| P1 | no backup/restore/CI | no release evidence | T034–038 |

Resolved policy: PREMIUM 299000 approved 2026-12-06. Pending policies/config: partner
commissions/white-label, retention/load/RPO/RTO, receiver/provider/staging/storage. These
block their dependent modules, not immediate access-control fixes. Missing credentials
never justify fabricated production results. Do not skip security phase gates.
