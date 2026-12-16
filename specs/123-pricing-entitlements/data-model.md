# Model and safe migration

Extend existing grants as packages: nullable order_id, lifecycle status/activation/first-publish/previous-grant/plan-version/price fields. Unique nonnull order prevents duplicate activation. users current grant and first_free_published_at persist independently of invitation deletion. Existing snapshots/expiry remain immutable; choose verified legacy benefits rather than assuming new quota. New Free initialized lazily under user row lock, without fake payment order.

Retain inactive historical PREMIUM; add VIP and new FREE/BASIC versions with initial commercial prices0/149000/259000, quotas1/2/3, guests20/null/null, durations72h/calendar2years/unlimited. Never rename historical order plan_code or rewrite snapshots. V23 immutable triggers stay effective; additive migration only.

Orders add expiry/source package/from-code/order type/quote snapshots as needed; existing payment/event/reference/ledger records retained. Invitations can associate effective package, preserve IDs/slugs/editor revisions. Owner reads survive expiry. Guest tokens random and concealed for non-VIP; old group columns read-compatible but no active grouping UI/API. Existing audit records owner adjustments/config changes without changing receipts.
