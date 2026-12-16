# Lovea Control Center audit

Date: 2026-12-06. Initial workspace/application Git status was clean. No production access
or credential inspection. Baseline audit is preserved separately from post-fix results.

## Audit Matrix
| Module | Route | Component | Backend API | Database | Security | Test | Status | Missing | Priority |
|---|---|---|---|---|---|---|---|---|---|
| Owner/auth | /admin/login proposed | App/AuthService/JWT filter | auth/login/register/me | users/oauth_identities | baseline fixed ROLE_USER | OAuth plus new security tests | PARTIAL | bootstrap/MFA/sessions/audit | P0 |
| Dashboard | /admin | OverviewPage | no admin API | existing source records | no baseline gate | build/lint only | MOCK | aggregates/action center | P1 |
| Templates | /admin/templates/* | List/Editor | public GET templates | wedding_templates | public catalog only | pagination tests | MOCK | admin CRUD/lifecycle/versions/real preview | P1 |
| Invitations | /admin/invitations/* | List/Detail | customer CRUD/publish/revisions | invitations/revisions | existing customer ownership | snapshot/revision suites | MOCK | admin lifecycle/reasoned assistance | P1 |
| Customers | /admin/customers/* | List/Detail | auth/me only | users | sanitized DTO | profile/OAuth suites | MOCK | list/notes/privacy/export/session | P1 |
| Orders | /admin/orders/* | List/Detail/OrderService | checkout/my-orders/id/mock baseline | pricing_orders | baseline public/IDOR | new tests in final report | BROKEN | scoped access + real admin integration | P0 |
| Payments/refunds | /admin/orders/* | mock store actions | no provider/refund API | no evidence/refunds | no payment invariants | none | MOCK | SePay/reconciliation/idempotency/proof | P0 |
| Plans | /admin/plans/* | List/Detail | hardcoded pricing | no plan/version | no entitlement service | no DB plan tests | MOCK | versioned plans/snapshots/expiry | P1 |
| Finance | /admin/finance/* | Overview/Expenses/Funding | none | no ledger/expenses/capital | browser-only | none | MOCK | entire backend/reporting | P1 |
| Media | /admin/media proposed | customer MediaService | owned upload/list/content/delete | editor_media | signatures/ownership/references | MediaServiceTest | PARTIAL | admin assets/video/jobs/S3 | P2 |
| CMS/SEO | /admin/website/* proposed | static public pages | none | no CMS | private-default invitation indexing | none | MISSING | content versioning/metadata/redirects | P2 |
| Support | /admin/support proposed | static public page | none | no tickets | no scopes | none | MISSING | tickets/messages/history | P2 |
| Marketing/partners | proposed routes | none | none | none | inactive future roles | none | MISSING | approved policy first | P3 |
| Analytics/alerts | /admin/analytics proposed | counters/mock overview | no aggregate API | counters only | no consent/retention flow | none | MISSING | funnel/actionable alerts | P2 |
| Settings/system/audit | /admin/settings/* | mock settings | no admin API | no settings/audit/jobs | simulated 2FA/revoke | none | MOCK | real security/health/backup | P1 |

COMPLETE requires UI+API+DB+authorization+executed tests. No administration module qualifies.
PARTIAL means some real implementation; MOCK means simulated business behavior; MISSING
means absent; BROKEN violates an invariant; UNVERIFIED lacks enough evidence.

Detailed source/line evidence: [backend](backend-audit.md), [frontend](frontend-audit.md),
[operations](operations-audit.md). Post-fix status: [final report](admin-owner-final-report.md).
Graphify broad results were truncated; source inventory/rg/direct reads verified the findings.
