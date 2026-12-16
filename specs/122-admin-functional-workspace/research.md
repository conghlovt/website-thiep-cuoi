# Evidence and decisions

The current workspace routes render placeholders for business modules; the preserved
pages/store still simulate writes. Reusing their view structure with a real async
provider minimizes UI churn. Imported template manifests differ from generic Admin
preview configurations, so durable config alone is insufficient publication.

Current `catalogData.ts` offers are prices0/199000/299000, durations6months/2years/
5years, photo limits10/50/100, invitation limits1/3/5, views300/10000/50000. Existing
orders remain unchanged when offers change. Runtime validation must not invent older
demo benefits or bank accounts.

SePay implementation follows official API-key authenticated webhook documentation:
[integration](https://developer.sepay.vn/vi/sepay-webhooks/tich-hop-webhook),
[webhooks](https://docs.sepay.vn/tich-hop-webhooks.html). Provider availability and
production credentials remain external; fixture requests prove local behavior only.

Reuse V20 encrypted TOTP/one-use recovery/session authority. Sensitive mutations use
a per-session recent-MFA timestamp; endpoint code and password rate limits remain
bounded in process. User asked to finish existing functions, so there is no blocking
new product question before this bounded implementation.
