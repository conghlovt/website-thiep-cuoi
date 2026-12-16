# Roadmap

Detailed work/dependencies/current checkboxes: [tasks.md](tasks.md).

| Phase | Acceptance | Migration | Rollback | State |
|---|---|---|---|---|
| 0 Audit | source-backed matrix/spec/gaps | none | documents revert | complete for current source inventory |
| 1 Security | anonymous/foreign/role/lock denied; real MFA/session/audit | additive status then sessions/MFA/audit | keep additive schema; never reopen exposure | first slice only, full phase pending |
| 2 Core | persisted real records across browsers/errors | reuse/additive domain schema | app rollback, preserve records | pending Phase 1 |
| 3 Payment | replay/mismatch/refund/snapshot/provider evidence | plans/evidence/grants/refunds | disable checkout, retain evidence/reconcile | pending Phase 2/config |
| 4 Template/media | old invitations preserved, versions/refs/video checks | immutable versions/refs/jobs | select old published version, retain assets | pending Phase 3 |
| 5 Finance | exact journal/capital/cash/reversal totals | checked evidence-based backfill | corrective reversals, no deletion | pending Phase 4 |
| 6 Operations | content rollback/support scopes/privacy alerts | content/tickets/events | disable integration, retain history | pending Phase 5 |
| 7 Expansion | approved policies/coupon races/isolation | policy-specific schema | disable activation, retain obligations | pending Phase 6/policy |
| 8 Hardening | staging/security/load/restore gates | isolated rehearsal | approved image rollback/recovery | pending prior gates |

No phase completes merely because docs/routes/buttons exist. Distinguish implemented,
tested, unverified and externally blocked work. Do not implement all modules simultaneously.
