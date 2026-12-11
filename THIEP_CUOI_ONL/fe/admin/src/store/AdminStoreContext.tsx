import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAdminAuth } from '../features/auth/AdminAuthContext';
import { adminRequest, AdminApiError } from '../features/auth/adminAuthApi';
import type { AdminPlan, AdminSettings, AdminStoreState, AdminTemplate, CapitalFunding, CustomerInvitation, OperatingExpense } from '../types/admin';

export interface PaymentEvidence { transactionRef: string; receivedAmountVnd: number; receiverAccount: string; evidence: string; reason: string; resolveReview?: boolean }
export interface RefundEvidence { amountVnd: number; reason: string; transactionRef: string; evidence: string }
export interface ToastNotice { id: string; tone: 'success' | 'info' | 'warning'; message: string }
interface AdminStoreContextValue {
  state: AdminStoreState; pending: boolean; theme: 'light' | 'dark'; toggleTheme: () => void;
  toasts: ToastNotice[]; dismissToast: (id: string) => void; notify: (message: string, tone?: ToastNotice['tone']) => void;
  refresh: () => Promise<boolean>;
  saveTemplate: (template: AdminTemplate, isNew?: boolean, reason?: string) => Promise<AdminTemplate | undefined>;
  toggleTemplateStatus: (id: string, reason: string) => Promise<boolean>;
  duplicateTemplate: (id: string, reason: string) => Promise<AdminTemplate | undefined>;
  uploadImage: (file: File) => Promise<{ id: string; url: string } | undefined>;
  updateInvitation: (id: string, patch: Partial<CustomerInvitation> & { reason: string }) => Promise<boolean>;
  fixAndRepublishInvitation: (id: string, slug: string, reason: string) => Promise<boolean>;
  confirmOrderPayment: (id: string, evidence: PaymentEvidence) => Promise<boolean>;
  refundOrder: (id: string, evidence: RefundEvidence) => Promise<boolean>;
  cancelOrder: (id: string, reason: string) => Promise<boolean>;
  updateCustomerNotes: (id: string, notes: string, reason: string) => Promise<boolean>;
  updateCustomer: (id: string, operation: 'status' | 'plan', body: unknown) => Promise<boolean>;
  adjustPackage: (id: string, body: unknown) => Promise<boolean>;
  updateSupportTicket: (id: string, body: unknown) => Promise<boolean>;
  updatePlan: (code: AdminPlan['code'], patch: AdminPlan & { reason: string }) => Promise<boolean>;
  addExpense: (input: Omit<OperatingExpense, 'id'>) => Promise<boolean>;
  toggleExpenseStatus: (id: string, reason: string, evidence: string) => Promise<boolean>;
  deleteExpense: (id: string, reason: string) => Promise<boolean>;
  addFunding: (input: Omit<CapitalFunding, 'id'>) => Promise<boolean>;
  deleteFunding: (id: string, reason: string) => Promise<boolean>;
  updateGeneralSettings: (patch: AdminSettings['general'] & { reason: string }) => Promise<boolean>;
  updatePaymentSettings: (patch: AdminSettings['payments'] & { reason: string }) => Promise<boolean>;
}
const Context = createContext<AdminStoreContextValue | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const auth = useAdminAuth();
  const [state, setState] = useState<AdminStoreState | null>(null), [error, setError] = useState(''), [pending, setPending] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => { try { return localStorage.getItem('lovea_control_theme') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; } });
  const [toasts, setToasts] = useState<ToastNotice[]>([]), [stepUp, setStepUp] = useState(false), [code, setCode] = useState(''), [verified, setVerified] = useState(false);
  const busy = useRef(false), latest = useRef<AbortController | null>(null), retryAction = useRef<(() => Promise<unknown>) | null>(null);
  const stepDialog = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!stepUp) return;
    const previous = document.activeElement as HTMLElement | null, overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; const frame = requestAnimationFrame(() => stepDialog.current?.querySelector<HTMLElement>('input,button')?.focus());
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy.current) { setStepUp(false); setCode(''); retryAction.current = null; }
      if (event.key !== 'Tab') return;
      const controls = Array.from(stepDialog.current?.querySelectorAll<HTMLElement>('input:not(:disabled),button:not(:disabled)') || []);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', keyboard);
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = overflow; window.removeEventListener('keydown', keyboard); previous?.focus(); };
  }, [stepUp, verified]);
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('lovea_control_theme', theme); } catch { /* Optional preference only. */ } }, [theme]);
  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = crypto.randomUUID(); setToasts(previous => [...previous.slice(-3), { id, tone, message }]);
    window.setTimeout(() => setToasts(previous => previous.filter(item => item.id !== id)), 6000);
  }, []);
  const refresh = useCallback(async () => {
    latest.current?.abort(); const controller = new AbortController(); latest.current = controller;
    try {
      const value = await adminRequest<AdminStoreState>('/api/v1/admin/workspace', { signal: controller.signal });
      if (controller.signal.aborted) return false;
      if (!value || !['templates', 'invitations', 'orders', 'customers', 'plans', 'ledgerEntries', 'expenses', 'fundings'].every(key => Array.isArray((value as unknown as Record<string, unknown>)[key])) || !value.settings?.general || !value.settings?.payments || !value.settings?.security) throw new Error('Máy chủ chưa trả đủ dữ liệu quản trị. Hãy thử tải lại.');
      setState(value); setError(''); return true;
    }
    catch (failure) { if (!controller.signal.aborted) { setError(failure instanceof Error ? failure.message : 'Chưa tải được dữ liệu quản trị.'); await auth.handleFailure(failure); } return false; }
  }, [auth.handleFailure]);
  useEffect(() => { void refresh(); return () => latest.current?.abort(); }, [refresh]);
  async function mutate<T>(path: string, method: string, body: unknown, message: string): Promise<T | undefined> {
    if (busy.current) return undefined; busy.current = true; setPending(true); setError('');
    try {
      const value = await adminRequest<T>('/api/v1/admin/' + path, { method, body, csrf: auth.session.csrfToken });
      const loaded = await refresh(); notify(loaded ? message : message + ' Hãy tải lại dữ liệu để xem kết quả.', loaded ? 'success' : 'warning');
      return (value === undefined ? true : value) as T;
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'Chưa lưu được thay đổi.'; setError(message);
      if (failure instanceof AdminApiError && failure.status === 403 && /xác thực lại|15 phút|step.up|MFA/i.test(message)) { retryAction.current = () => mutate<T>(path, method, body, 'Đã lưu thay đổi.'); setVerified(false); setCode(''); setStepUp(true); }
      else await auth.handleFailure(failure);
      return undefined;
    } finally { busy.current = false; setPending(false); }
  }
  const write = async (path: string, method: string, body: unknown, message = 'Đã lưu thay đổi.') => !!(await mutate<boolean>(path, method, body, message));
  async function verifyStepUp() {
    setPending(true); setError('');
    try { await adminRequest('/api/v1/admin-auth/step-up', { method: 'POST', body: { code }, csrf: auth.session.csrfToken }); setVerified(true); setCode(''); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Chưa xác thực được.'); await auth.handleFailure(failure); }
    finally { setPending(false); }
  }
  if (!state) return <div className="owner-loading"><h1 className="text-xl font-semibold">Lovea Admin</h1>{error ? <><p role="alert" className="owner-error">{error}</p><button className="glass-btn-secondary owner-button" onClick={() => { void refresh(); }}>Tải lại dữ liệu quản trị</button></> : <p role="status">Đang tải dữ liệu quản trị…</p>}</div>;
  const value: AdminStoreContextValue = {
    state, pending, theme, toggleTheme: () => setTheme(previous => previous === 'light' ? 'dark' : 'light'), toasts,
    dismissToast: id => setToasts(previous => previous.filter(item => item.id !== id)), notify, refresh,
    saveTemplate: (template, isNew = false, reason = '') => mutate<AdminTemplate>('templates' + (isNew ? '' : '/' + encodeURIComponent(template.id)), isNew ? 'POST' : 'PUT', { ...template, expectedVersion: template.version, reason }, 'Đã lưu mẫu thiệp.'),
    duplicateTemplate: (id, reason) => mutate<AdminTemplate>(`templates/${encodeURIComponent(id)}/duplicate`, 'POST', { reason, version: state.templates.find(item => item.id === id)?.version }, 'Đã tạo bản nháp nhân bản.'),
    toggleTemplateStatus: (id, reason) => write(`templates/${encodeURIComponent(id)}/status`, 'PATCH', { reason, expectedVersion: state.templates.find(item => item.id === id)?.version, status: state.templates.find(item => item.id === id)?.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED' }),
    uploadImage: file => { const body = new FormData(); body.append('file', file); return mutate<{ id: string; url: string }>('templates/media', 'POST', body, 'Đã tải ảnh lên máy chủ.'); },
    updateInvitation: (id, patch) => write(`invitations/${encodeURIComponent(id)}`, 'PATCH', { ...patch, expectedRevision: state.invitations.find(item => item.id === id)?.draftRevision }),
    fixAndRepublishInvitation: (id, slug, reason) => write(`invitations/${encodeURIComponent(id)}/republish`, 'POST', { slug, reason, expectedRevision: state.invitations.find(item => item.id === id)?.draftRevision }),
    confirmOrderPayment: (id, evidence) => write(`orders/${encodeURIComponent(id)}/confirm`, 'POST', evidence, 'Đã ghi nhận thanh toán được đối soát.'),
    refundOrder: (id, evidence) => write(`orders/${encodeURIComponent(id)}/refund`, 'POST', evidence, 'Đã ghi nhận chứng từ hoàn tiền.'),
    cancelOrder: (id, reason) => write(`orders/${encodeURIComponent(id)}/cancel`, 'POST', { reason }, 'Đã hủy đơn hàng.'),
    updateCustomerNotes: (id, notes, reason) => write(`customers/${encodeURIComponent(id)}/notes`, 'PATCH', { notes, reason }),
    updateCustomer: (id, operation, body) => write(`customers/${encodeURIComponent(id)}/${operation}`, 'PATCH', body),
    adjustPackage: (id, body) => write(`packages/${encodeURIComponent(id)}/adjust`, 'POST', body),
    updateSupportTicket: (id, body) => write(`packages/support-tickets/${encodeURIComponent(id)}`, 'PATCH', body),
    updatePlan: (code, patch) => write(`plans/${encodeURIComponent(code)}`, 'PUT', patch),
    addExpense: input => write('expenses', 'POST', input, 'Đã ghi nhận chi phí.'),
    toggleExpenseStatus: (id, reason, evidence) => write(`expenses/${encodeURIComponent(id)}`, 'PATCH', { status: state.expenses.find(item => item.id === id)?.status === 'PAID' ? 'SCHEDULED' : 'PAID', reason, evidence }),
    deleteExpense: (id, reason) => write(`expenses/${encodeURIComponent(id)}`, 'DELETE', { reason }, 'Đã ghi nhận điều chỉnh chi phí.'),
    addFunding: input => write('fundings', 'POST', input, 'Đã ghi nhận nguồn vốn.'),
    deleteFunding: (id, reason) => write(`fundings/${encodeURIComponent(id)}`, 'DELETE', { reason }, 'Đã ghi nhận điều chỉnh nguồn vốn.'),
    updateGeneralSettings: patch => write('settings/general', 'PUT', patch), updatePaymentSettings: patch => write('settings/payments', 'PUT', patch),
  };
  return <Context.Provider value={value}>{error && !stepUp && <div role="alert" className="owner-mutation-error glass-panel"><p>{error}</p><button type="button" className="glass-btn-secondary owner-button" onClick={() => { void refresh(); }}>Tải lại dữ liệu</button><button type="button" className="owner-link-button" onClick={() => setError('')}>Đóng thông báo</button></div>}{pending && <p role="status" className="owner-mutation-status">Đang lưu và kiểm tra dữ liệu…</p>}<div inert={stepUp ? true : undefined}><fieldset disabled={pending} className="owner-workspace-fieldset">{children}</fieldset></div>{stepUp && <div className="owner-step-up-backdrop"><section ref={stepDialog} className="glass-float p-6 owner-step-up" role="dialog" aria-modal="true" aria-labelledby="step-up-title"><h2 id="step-up-title" className="text-lg font-semibold">Xác thực lại thao tác nhạy cảm</h2><p className="text-sm mt-2">Nhập mã sáu số từ ứng dụng xác thực. Sau đó chọn thử lại thao tác đã yêu cầu.</p>{error && <p role="alert" className="owner-error">{error}</p>}{!verified ? <form onSubmit={event => { event.preventDefault(); void verifyStepUp(); }}><label className="block mt-5 text-sm">Mã xác thực<input autoFocus className="glass-input w-full mt-2 px-3 py-2" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ''))} /></label><button className="glass-btn-primary owner-button mt-4" disabled={pending}>Xác minh</button></form> : <button type="button" className="glass-btn-primary owner-button mt-5" onClick={() => { setStepUp(false); setVerified(false); void retryAction.current?.(); }}>Thử lại thao tác</button>}<button type="button" className="glass-btn-secondary owner-button mt-4 ml-2" disabled={pending} onClick={() => { setStepUp(false); setCode(''); retryAction.current = null; }}>Hủy</button></section></div>}</Context.Provider>;
}
export function useAdminStore() { const value = useContext(Context); if (!value) throw new Error('Admin workspace is not loaded.'); return value; }
