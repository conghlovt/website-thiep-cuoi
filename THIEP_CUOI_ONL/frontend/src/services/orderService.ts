import { requestApi } from './apiClient';

export interface PricingPlanItem {
  code: string;
  name: string;
  priceVnd: number;
  originalPriceVnd: string;
  durationDays: string;
  isPopular: boolean;
  description: string;
  features: string[];
}

export interface OrderItem {
  id: string;
  userId: string;
  invitationId?: string;
  planCode: string;
  amountVnd: number;
  paymentStatus: 'PENDING' | 'PAID' | 'CANCELLED';
  transactionRef: string;
  vietQrUrl: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  transferContent: string;
  createdAt: string;
}

export const orderService = {
  async getPricingPlans(): Promise<PricingPlanItem[]> {
    return requestApi<PricingPlanItem[]>('/api/v1/pricing-plans');
  },

  async checkout(planCode: string, invitationId?: string): Promise<OrderItem> {
    return requestApi<OrderItem>('/api/v1/orders/checkout', {
      method: 'POST',
      body: JSON.stringify({ planCode, invitationId }),
    });
  },

  async getOrderById(orderId: string): Promise<OrderItem> {
    return requestApi<OrderItem>(`/api/v1/orders/${orderId}`);
  },

  async confirmOrderMock(orderId: string): Promise<OrderItem> {
    return requestApi<OrderItem>(`/api/v1/orders/${orderId}/confirm-mock`, {
      method: 'POST',
    });
  },
};

