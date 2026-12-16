# API contract

First security slice: [contracts/security.md](contracts/security.md). Keep ApiResponse and
PagedResponse, validate DTOs, do not serialize private JPA entities. Transaction in service;
request/method/object authorization. Errors: 401 anonymous, 403 role denied, 404 foreign or
missing object, 400 invalid input, 409 revision conflict; no private stack trace.

Proposed prefixes below are NOT implemented APIs:

| Domain | /api/v1/admin prefix | Required contract |
|---|---|---|
| Dashboard | /dashboard | date range/timezone/real aggregates/actions |
| Templates | /templates | bounded query/draft/version/validate/publish/rollback |
| Invitations | /invitations | lifecycle/reasoned support/history/recovery |
| Customers | /customers | query/notes/lock/export/privacy/session revoke |
| Orders/payment/refund | /orders, /payments, /refunds | evidence/matching/bounded refund/idempotency |
| Plans | /plans | versions/effective dates/purchase snapshots |
| Finance | /finance | exact postings/reversals/expenses/capital/reports |
| Media | /media | references/versions/jobs/quota/safe retirement |
| CMS/SEO | /cms, /seo | typed safe content/preview/version/publish |
| Support | /support | scopes/messages/internal notes/history |
| Expansion | /marketing, /partners | approved policies/isolation |
| Operations | /analytics, /system, /settings, /audit-logs | real sources/masked secrets/no arbitrary shell |

Target lists: page=0,size=20,max=100, allowlisted search/filter/sort, stable DTO/UTC ISO-8601.
Use decimal-safe money serialization and server calculation. Add OpenAPI/contract tests per
phase before integration. Owner read permission never implies silent customer-content edits.
