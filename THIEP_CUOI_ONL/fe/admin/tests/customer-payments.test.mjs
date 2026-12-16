import assert from 'node:assert/strict';
import test from 'node:test';
import { hasVerifiedPayment, verifiedCustomerSpend } from '../src/utils/customerPayments.ts';

test('customer cash excludes legacy paid status without an actual receipt', () => {
  const legacy = { paymentStatus: 'PAID', amountVnd: 399000, refundedAmountVnd: 0 };
  const receipt = { paymentStatus: 'PAID', amountVnd: 299000, refundedAmountVnd: 0, paidAt: '2026-12-07T00:00:00Z', paymentEvidence: 'Matched statement' };
  assert.equal(hasVerifiedPayment(legacy), false);
  assert.equal(verifiedCustomerSpend([legacy, receipt]), 299000);
  assert.equal(verifiedCustomerSpend([{ ...receipt, paymentEvidence: '  ' }]), 0);
});

test('customer cash subtracts only evidenced refunds and reaches zero on full refund', () => {
  const receipt = { paymentStatus: 'PARTIALLY_REFUNDED', amountVnd: 299000, refundedAmountVnd: 99000, paidAt: '2026-12-07T00:00:00Z', paymentEvidence: 'Matched statement' };
  assert.equal(verifiedCustomerSpend([receipt]), 200000);
  assert.equal(verifiedCustomerSpend([{ ...receipt, paymentStatus: 'REFUNDED', refundedAmountVnd: 299000 }]), 0);
  assert.equal(verifiedCustomerSpend([{ ...receipt, paymentStatus: 'PENDING' }]), 0);
});
