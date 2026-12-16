# Current and proposed sitemap

One Lovea Control Center, no separate Owner dashboard.

| Route | Current | Target |
|---|---|---|
| /admin | demo overview | real dashboard/action center |
| /admin/templates, /new, /:id | demo list/editor | CRUD/version/quality/real preview |
| /admin/invitations, /:id | demo list/detail | lifecycle/reasoned support/recovery |
| /admin/customers, /:id | demo | profile/notes/orders/privacy/sessions |
| /admin/orders, /:id | demo | evidence/reconciliation/refunds |
| /admin/plans, /:id | demo | versioned plans/benefits |
| /admin/finance, /expenses, /funding | demo | ledger/expenses/capital/reports |
| /admin/settings/general, /payments, /security | demo | masked config/real Owner security |
| /admin/login, /admin/settings/audit-logs | absent | MFA/session and immutable audit read |
| /admin/media | absent | media/reference/jobs |
| /admin/website, /seo | absent | versioned CMS/metadata |
| /admin/support | absent | tickets |
| /admin/marketing, /partners | absent | policy-gated expansion |
| /admin/analytics | absent | real funnel |
| /admin/system, /backups | absent | real health/jobs/recovery |

Preserve 17 page components covering 18 screen routes. Historical documentation says 19;
that is not the current inventory. Do not advertise nonexistent routes as working features.
Production entry remains disabled until real Owner authentication and APIs are ready.
