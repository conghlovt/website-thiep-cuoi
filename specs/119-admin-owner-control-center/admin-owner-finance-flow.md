# Owner finance — target, not implemented

Verified receipt -> unique revenue source; payment fee -> separate cost; executed refund
proof -> refund posting; operating payment -> operating cash out; capital contribution ->
financing cash in (never revenue); capital return -> financing cash out. A personal-paid
project expense needs expense plus Owner funding/liability without duplicate cash movement.

| Metric | Formula/convention |
|---|---|
| Net revenue | verified sales less evidenced refunds; fees separate |
| Management profit | net revenue less operating costs and fees for defined recognition period |
| Cash balance | opening cash + actual inflows - actual outflows by cash account |
| Net Owner capital | contributions less evidenced capital returns |
| Monthly burn | defined trailing-period operating cash out less operating inflow, per full month |
| Runway | available project cash / positive monthly burn; otherwise not applicable |
| Break-even order count | fixed costs / positive average contribution per order; otherwise not applicable |
| ROI | cumulative defined management profit / positive invested capital * 100%; zero denominator not applicable |

Use BigDecimal/NUMERIC exact VND, explicit timezone/period/rounding/account boundaries.
Never report seed orders/expenses as real finance. Ledger corrections append linked
reversal + replacement; unique source kind and transactional locking prevent duplicate
postings. Receipts private; exports controlled/audited. Internal management reporting is
not a claim of legal tax/accounting compliance. Owner confirms recognition policy before backfill.
