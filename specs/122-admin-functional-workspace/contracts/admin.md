# Admin operations contract

ApiResponse envelope; all `/api/v1/admin/**` require OWNER_MFA session, current ACTIVE
Owner. Unsafe requests require exact Origin and X-Admin-CSRF; no customer JWT bypass.
POST `/api/v1/admin-auth/step-up` {code} establishes recent MFA15min; expired recent
auth gives403 message prefix STEP_UP_REQUIRED. Ordinary validation400, missing404,
conflict409, no/expiredsession401, throttle429; no private database errors returned.

GET `/admin/workspace` returns existing `fe/admin/src/types/admin.ts` AdminStoreState,
using complete real arrays and actual security settings. Financial types extend for
partial refunds and immutable corrections. Domain GET endpoints may accept page/size/
query and return {items,total,page,size}; never imply partial arrays are all records.

| Domain | Mutations |
|---|---|
| templates | POST collection, PUT/id full config+expectedVersion/reason; POST/id/duplicate; PATCH/id/status; POST/templates/media multipart file |
| invitations | PATCH/id {slug,status,reason,expectedRevision}; POST/id/republish {slug?,reason,expectedRevision} |
| customers | PATCH/id/notes {notes,reason}; PATCH/id/status {status,reason}; plan updates when exposed |
| orders | POST/id/confirm {transactionRef,receivedAmountVnd,receiverAccount,evidence,reason}; POST/id/refund {amountVnd,transactionRef,evidence,reason}; POST/id/cancel {reason} |
| plans | PUT/code full validated plan+reason; new version, existing order snapshots retained |
| expenses | POST input+requestId; PATCH/id status+reason; DELETE/id reason records a correction/void |
| fundings | POST input+requestId; DELETE/id reason records a correction/void |
| settings | PUT/settings/general, PUT/settings/payments with reason and validated configuration |
| owner | PATCH/profile {fullName,email,currentPassword,code}; POST/password {currentPassword,newPassword,code}→204/revokeall; POST/recovery-codes {currentPassword,code}→{recoveryCodes} once |
| audit | GET/audit page/size, sanitized actor/action/resource/reason/correlation/time |

Write returns affected entity/id where needed, then client refreshes authoritative
state. Snapshot failure never substitutes seed. Real bank references and request IDs
deduplicate exact-payload retries; conflicts do not silently overwrite another record.

Public GET `/api/v1/platform/config`, `/api/v1/platform/plans` expose approved public
fields only. POST `/api/v1/webhooks/sepay` is independently authenticated with the
configured provider API key, validates incoming receiver/amount/content/id and fails
closed when configuration is absent. It never accepts Owner session as provider proof.
