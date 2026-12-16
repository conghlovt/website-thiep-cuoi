import { clearSelectedTemplate, selectedTemplatePath } from './templateSelection';
import { requestApi } from './apiClient';

export type SalePlanCode = 'FREE' | 'BASIC' | 'VIP';
export interface UpgradeQuote { planCode: SalePlanCode; currentPlanCode: string; amountVnd: number; originalAmountVnd: number; upgradeAmountVnd: number; orderType: string; currency: string; planVersion: number }
export interface CustomerOrder {
  refundWindowDays?: number | null;
  manualReview?: boolean;
  id: string; planCode: string; amountVnd: number; paymentStatus: string; transactionRef: string;
  vietQrUrl?: string | null; bankName?: string | null; accountNumber?: string | null; accountHolder?: string | null;
  transferContent?: string | null; createdAt: string; expiresAt?: string | null; paidAt?: string | null; orderType?: string; fromPlanCode?: string; currency?: string;
}
export const billingService = {
  quote: (planCode: string) => requestApi<UpgradeQuote>(`/api/v1/orders/quote?planCode=${encodeURIComponent(planCode)}`),
  checkout: (planCode: string) => requestApi<CustomerOrder>('/api/v1/orders/checkout', { method: 'POST', body: JSON.stringify({ planCode }) }),
  order: (id: string, signal?: AbortSignal) => requestApi<CustomerOrder>(`/api/v1/orders/${encodeURIComponent(id)}`, { signal }),
  history: (signal?: AbortSignal) => requestApi<CustomerOrder[]>('/api/v1/orders/my-orders', { signal }),
  cancel: (id: string) => requestApi<CustomerOrder>(`/api/v1/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
};
const selectionKey = 'lovea-selected-plan';
export function rememberPlan(code: string) { if (['FREE', 'BASIC', 'VIP'].includes(code)) try { clearSelectedTemplate(); sessionStorage.setItem(selectionKey, code); } catch { /* URL still retains selection. */ } }
export function selectedPlan() { try { const value = sessionStorage.getItem(selectionKey); return value && ['FREE', 'BASIC', 'VIP'].includes(value) ? value : null; } catch { return null; } }
export function clearSelectedPlan() { try { sessionStorage.removeItem(selectionKey); } catch { /* Restricted storage. */ } }
export function accountReturnPath() { const template = selectedTemplatePath(); if (template) return template; const code = selectedPlan(); return code ? `/bang-gia?plan=${encodeURIComponent(code)}` : '/dashboard'; }
export const orderStatusLabel = (status: string) => ({ PENDING: 'Chờ thanh toán', PAID: 'Đã thanh toán', FAILED: 'Thanh toán chưa thành công', EXPIRED: 'Đơn đã hết hạn', CANCELLED: 'Đã hủy', REVIEW_REQUIRED: 'Đang đối soát', REFUNDED: 'Đã hoàn tiền', PARTIALLY_REFUNDED: 'Đã hoàn một phần' } as Record<string, string>)[status] || 'Đang kiểm tra';
