import type { AdminOrder } from '../types/admin';

export function hasVerifiedPayment(order: AdminOrder): boolean {
  return ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.paymentStatus)
    && !!order.paidAt && !!order.paymentEvidence?.trim();
}

export function verifiedCustomerSpend(orders: AdminOrder[]): number {
  return orders.filter(hasVerifiedPayment)
    .reduce((total, order) => total + order.amountVnd - order.refundedAmountVnd, 0);
}
