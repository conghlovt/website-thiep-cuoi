# Validation guide

From workspace root: `python scripts/verify-workspace.py`.
In be: `.\mvn.cmd test`. In fe/admin: `npm run lint` and `npm run build`.
In fe/web: `npm run build`. Record executed results in final report.

Inspect production admin at desktop/mobile: no imported demo records or confirmation.
Development demo requires explicit opt-in. Test anonymous and cross-account orders,
locked/deleted identities and disabled mock mutation; preserve current OAuth/RSVP suites.
Run database tests separately in isolated schemas per operations audit; mocked tests do
not prove PostgreSQL persistence. Do not load production credentials or customer data.
