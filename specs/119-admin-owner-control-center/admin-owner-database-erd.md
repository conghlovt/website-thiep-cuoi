# Physical ERD relations and extension boundaries

This table maps existing V1–V17 relationships. Read actual migrations for all physical
columns; proposed tables below are not already-created schema.

| Table | PK | FK / relation | Existing invariant |
|---|---|---|---|
| users | id UUID | account root | unique email, role, plan_tier |
| wedding_templates | id UUID | referenced by invitations | unique slug, editor manifest |
| wedding_invitations | id UUID | user_id -> users; template_id -> wedding_templates | unique slug, optimistic revision, draft/public snapshots |
| guests | id UUID | invitation_id -> wedding_invitations | unique invite_token |
| guest_responses | id UUID | invitation_id -> invitations; nullable guest_id -> guests | attendance/event/moderation |
| pricing_orders | id UUID | user_id -> users; nullable invitation_id -> invitations | NUMERIC(12,0), unique transaction_ref |
| oauth_identities | id UUID | user_id -> users | unique provider binding |
| editor_media | id UUID | owned by account | private metadata/hash/references |
| invitation_revisions | id UUID | invitation_id -> invitations | preserved editor history |

First change: users.account_status ACTIVE/LOCKED, default ACTIVE, check constraint. No
automatic Owner promotion, price rewrite or customer/template mutation. Test V18 against
fresh and upgraded isolated schemas; never modify V1–V17.

Pending extensions: sessions/MFA/recovery/audit -> users; template_versions -> templates;
media refs/variants/jobs -> editor_media; versioned plans and order benefit/price snapshots;
provider events/transactions/refunds -> orders; ledger -> unique source posting; expenses/
capital -> cash account. Require UUID/UTC/FK/check/index, optimistic revisions and row locks
for rotation/recovery/payment/refund races. Phase-specific models/contracts must precede code.
