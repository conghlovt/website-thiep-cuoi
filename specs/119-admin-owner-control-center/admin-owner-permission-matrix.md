# Permission matrix

Initially activate OWNER and USER only. GUEST is anonymous. Reserved ADMIN/SUPPORT/PARTNER
names deny by default until their permissions and policy are implemented.

| Operation | GUEST | USER | OWNER | Future roles |
|---|---|---|---|---|
| Public catalog/pricing/published view | yes | yes | yes | public only |
| Guest link/RSVP/wishes | published/token/policy | same | same | same |
| Customer draft/media/guest/order APIs | no | owned records | own customer records only | no |
| /api/v1/admin/** | no | no | yes when implemented | no |
| Reconciliation/refund | no | no | evidence+step-up+reason+audit | no |
| Customer assistance/export/delete | no | request own data | bounded reason+audit+recovery | no |
| Owner bootstrap/role grant | no | no | privileged process, never public registration | no |
| Secret configuration | no | no | masked read + step-up write | no |
| Edit/delete audit log | no | no | no ordinary API | no |
| Production deploy/restore | no | no | protected CI+explicit approval | no |

First slice enforces current DB role/status and customer ownership even for Owner. A role
alone never replaces consent/audit. MFA/sessions/step-up remain pending and production admin
stays disabled. Frontend guards never replace backend authorization.
