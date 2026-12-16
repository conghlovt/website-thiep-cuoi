# Payment flow — target, not deployed

First slice removes confirm-mock and sample receiver QR. It does not integrate SePay.
Verified receiver config, webhook, entitlements and refund processing are still absent.

1. Authenticate customer; server selects plan version and validates optional invitation owner.
   Save immutable price/benefit/receiver snapshot, expiry and unique reference.
2. Generate transfer/QR only with verified receiver. Missing config means no payment
   instructions or payment-state transition; never infer receiver from demo data.
3. HTTPS provider webhook authenticates using current official contract (verify at implementation),
   validates receiver/direction/amount/reference and stores unique event/transaction evidence.
4. Lock/match order; mismatch/unmatched transfers enter reconciliation rather than PAID revenue.
5. In one transaction record matched payment, order state, one benefit grant and unique
   revenue/fee postings. Retries cannot duplicate benefits or journal records.
6. Show confirmed state to customer. Payment never implicitly publishes an invitation.
7. Refund needs reason/step-up and locked paid-minus-evidenced-refunds bound. Mark executed
   only after real provider/manual proof; record refund/reversal and audited benefit policy.

Keep order/payment/refund states distinct where required. FREE PAID means a zero-price
order, not received money; never count it as paid revenue. Minimize/redact provider payloads.
No provider capability or production success is asserted without verification.
