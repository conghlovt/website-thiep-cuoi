# Persistent commerce, plans and Owner finance

The commerce domain is `vn.thiepcuoi.admin.commerce`, migrated by V22. Existing
customer order routes keep their DTO contract and ownership checks. Production
`OrderService` uses the database catalog; its two-argument constructor remains
only for isolated legacy security tests.

## API boundary

Every `/api/v1/admin/**` operation requires the current MFA-authenticated Owner
cookie. Mutations also require the configured Admin origin and CSRF header.
Payment confirmation, refund recording, offer changes and payment settings require
recent MFA through the shared operations helper. Success follows database commit.

| Method/path below `/api/v1/admin` | Body |
|---|---|
| `GET /orders?page=0&size=25&q=&status=` | Page size 1–100; explicit operational DTOs |
| `GET /orders/{id}` | Order, purchased snapshot and receipt/refund evidence |
| `POST /orders/{id}/confirm` | `transactionRef, receivedAmountVnd, receiverAccount, evidence, reason`; optional actual `paymentFeeVnd`, ISO `paidAt` |
| `POST /orders/{id}/refund` | `amountVnd, reason, transactionRef, evidence`; optional ISO `refundedAt` |
| `POST /orders/{id}/cancel` | `reason`; pending orders only |
| `PUT /plans/{code}` | Full Admin plan fields, current `version`, `reason` |
| `POST /expenses` | Expense fields, `requestId` UUID, `evidence`, `reason` |
| `PATCH /expenses/{id}` | `status: PAID, reason, evidence`; scheduled entries only |
| `DELETE /expenses/{id}` | `reason`; cancel scheduled entries or append a posted reversal |
| `POST /fundings` | Funding fields, `requestId` UUID, `evidence`, `reason` |
| `DELETE /fundings/{id}` | `reason`; append a reversal, preserve history |
| `PUT /settings/general` | Nonsecret general fields and `reason` |
| `PUT /settings/payments` | Nonsecret receiver/provider fields and `reason` |

The root workspace endpoint composes `snapshot()` arrays `orders`, `plans`,
`ledgerEntries`, `expenses`, `fundings` and the general/payment settings sections.
Root replaces the security section with actual Owner authentication data.

## Money and history

VND amounts are bounded integer `BigDecimal`/`NUMERIC(12,0)` values. Confirmation
requires exact order amount and the receiver captured at checkout. Historical
orders without a receiver can use an Owner-confirmed configured receiver at their
first actual receipt; this attestation is captured with the immutable payment.

The checkout reference and the bank transaction reference are separate values.
Bank references are unique across payments and refunds. Identical receipt/refund
retries are idempotent; conflicting reuse fails. Financial operations serialize
short evidence transactions and lock the affected order. Concurrent refunds cannot
exceed the original amount. Partial refunds stay `PARTIALLY_REFUNDED` until the
full amount has been evidenced.

Neither payment nor refund publishes an invitation. A verified receipt creates
one entitlement grant with purchased benefits and expiration; it never downgrades
an existing tier. Changing plans creates a new immutable version. A database
trigger prevents changes to original order price, purchaser, plan and benefits.
The initial catalog follows current public `catalogData.ts`: FREE 0 VND/6 months,
BASIC 199000 VND/2 years, PREMIUM 299000 VND/5 years. Historical 399000 VND orders
remain unchanged, without fabricated receipts, grants or revenue.

Posted ledger entries and payment/refund evidence reject ordinary SQL update or
delete. Expense/funding corrections append a reverse posting and keep the source
row with a reason. Active arrays omit voided sources. Ledger rows expose positive
`amountVnd`, `cashDirection` +1/−1 and optional `reversesEntryId`; their `createdAt`
represents the occurrence and `recordedAt` the bookkeeping time. Capital flows
never become revenue. Estimates of gateway fees do not create fee postings;
only an explicitly recorded actual fee does.

## Provider configuration

`POST /api/v1/webhooks/sepay` accepts JSON and independently checks the constant-time
`Authorization: Apikey …` credential. Set a private `SEPAY_WEBHOOK_API_KEY` of at
least 24 characters outside source control. The Owner must supply verified bank
name, six-digit BIN, account number, account holder and public HTTPS webhook URL
before enabling automatic receipts. Missing configuration fails closed; no bank
details or secrets are invented. The API returns only configuration booleans.

The listener verifies positive stable event ID, incoming direction, exact receiver,
amount and checkout-reference token. Duplicate events have one immutable record;
changed replay payloads conflict. Mismatches remain recorded exceptions without
revenue or benefit grants. SePay transaction time is interpreted in Vietnam time.
The success response is `{"success":true}`. Configuration does not prove live
provider connectivity; a provider dashboard setup and a separately authorized
bank smoke test remain external steps.

Implementation follows [SePay's webhook payload and response contract](https://developer.sepay.vn/vi/sepay-webhooks/tich-hop-webhook)
and [API-key authentication/deduplication guidance](https://docs.sepay.vn/tich-hop-webhooks.html).
No outbound bank transfer, refund transfer or provider account configuration is
performed by these endpoints. Manual refunds record an already completed transfer
with evidence.

## Verification

`AdminCommerceDatabaseTest` opts in with `LOVEA_DB_QA=true`. It migrates unique
`commerce_qa_<32 hex>` schemas on loopback PostgreSQL port 15433, seeds only test
identities/templates, upgrades existing historical orders, and drops only the
validated disposable schemas in `finally`. It covers immutable snapshots,
concurrent payment/refunds, retry payloads, no automatic publication, capital and
reversal formulas, provider validation and secret-free settings. Existing order
service/controller ownership regressions remain in the focused suite.
