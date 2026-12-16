# Admin frontend

Independent React/TypeScript/Vite application, local port 5184. The default entry is the real Lovea Control Center Owner login, with mandatory two-factor authentication and a server-managed session cookie. Customer JWTs and browser demo data do not grant access.

```powershell
npm ci
npm run dev
npm run build
npm run verify:production
npm run lint
```

From application root, use npm run dev:admin or start-admin.bat. Source ownership and dependencies remain independent of ../web. Open ../../lovea.code-workspace to review application domains separately. See ../../docs/fe-be-restructure.md for old/new paths and verification limits.

Run the backend with `..\..\be\start-local.ps1` first. The development and preview servers proxy `/api/v1` to `http://127.0.0.1:8093`; open `http://localhost:5184/admin`. Unauthenticated routes redirect to `/admin/login`. An ACTIVE OWNER account must be provisioned through the privileged backend setup tool; there is no public Owner registration or built-in login credential in this frontend.

The first login enrolls an Authenticator application using the displayed private key, then verifies a six-digit time-based code. Save the recovery codes shown once before entering the Control Center. Later logins use the app or one unused recovery code. The authenticated workspace reuses the original Liquid Glass rail with all eight navigation groups, command search, mobile drawer, theme controls and glass panels. All nineteen route entries use the real `/api/v1/admin/workspace` snapshot and domain mutation APIs. Templates, customer invitations/notes/status, evidenced payments/refunds, versioned plans, finance corrections and settings persist in PostgreSQL. `/admin/settings/security` supports profile/password/recovery, combined audit history and session revocation, with `/admin/security` retained as an alias.

Session cookies are HttpOnly; CSRF state, enrollment keys and recovery codes remain in memory only. The frontend stores only the display theme. Production hosting must route `/api/v1` to the backend on the same public origin, with HTTPS/secure cookie and the exact configured Admin origin. `vite preview` is for local verification, not a production server.

The design-preview mode and its entry were removed at the user's request. Both
development and production open the real authenticated workspace only; the old
`VITE_ADMIN_DEMO` variable has no effect. Existing Liquid Glass navigation, theme,
dashboard and session security remain in use.

`verify:production` checks the real auth endpoints, restored navigation and absence
of preview controls, mock business state and customer JWT browser storage. Keep
`NODE_ENV=production` for production builds; do not override it to development.

See the [Vietnamese operations guide](../../../specs/122-admin-functional-workspace/guide.vi.md)
and [acceptance report](../../../specs/122-admin-functional-workspace/report.vi.md).
Configure the actual receiving bank before reconciling payments. Manual payment/refund
actions record evidence; they do not transfer money. SePay requires private backend
configuration and provider-dashboard setup. Imported source designs expose protected
controls, while templates created in Admin have an editable generated renderer.
