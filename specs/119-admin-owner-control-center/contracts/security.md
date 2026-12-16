# Security contract - first slice and target

Existing ApiResponse envelopes and sanitized DTOs; never serialize private JPA accounts.

| Route | Identity | Invariant |
|---|---|---|
| POST /api/v1/auth/register | public | USER only, cannot select privileged role |
| POST /api/v1/auth/login | public | existing customer login, inactive account rejected |
| GET /api/v1/auth/me | authenticated | sanitized current account |
| /api/v1/admin/** | OWNER | anonymous/unsupported identity 401; valid USER 403 |
| POST /api/v1/orders/checkout | authenticated | current user and owned optional invitation |
| GET /api/v1/orders/my-orders | authenticated | own records only |
| GET /api/v1/orders/{id} | authenticated | own order, missing/foreign 404 |
| POST /api/v1/orders/{id}/confirm-mock | nobody | disabled, no mutation |
| GET /api/v1/templates/** and /api/v1/pricing-plans/** | public | preserve read contracts |

Malformed UUID/expired/invalid tokens never produce 500. Current database role/account
status determine authority; unknown and inactive expansion roles grant nothing.
Configured CORS origins only, no implicit LAN patterns. Current JWT API uses explicit
Authorization header, no auth cookie; future cookie refresh requires CSRF/origin protection.

Pending contracts: bootstrap, MFA enrollment/challenge/recovery, refresh rotation, sessions,
logout-all, step-up, rate limiting, immutable audit reads. These are not live endpoints.
