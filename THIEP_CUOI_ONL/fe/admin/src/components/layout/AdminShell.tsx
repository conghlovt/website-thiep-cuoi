import { useCallback, useState, type ReactNode } from 'react';
import { LogOut, RefreshCw } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { useAdminAuth } from '../../features/auth/AdminAuthContext';
import { ADMIN_NAVIGATION, AdminShellFrame, type AdminSearchResult } from './AdminShellFrame';

export function AdminShell({ children }: { children: ReactNode }) {
  const { state, theme, toggleTheme, toasts, dismissToast, refresh } = useAdminStore(), auth = useAdminAuth();
  const [pending, setPending] = useState(false), [error, setError] = useState('');
  const orders = state.orders.filter(order => order.paymentStatus === 'PENDING').length;
  const errors = state.invitations.filter(invitation => invitation.status === 'PUBLISH_ERROR').length;
  const triage = orders + errors + state.orders.filter(order => ['PAID', 'PARTIALLY_REFUNDED'].includes(order.paymentStatus) && order.refundRequested).length;
  const navigation = ADMIN_NAVIGATION.map(item => ({ ...item, badgeCount: item.to === '/admin' ? triage || undefined : item.to === '/admin/orders' ? orders || undefined : item.to === '/admin/invitations' ? errors || undefined : undefined }));
  const search = useCallback((query: string) => {
    const results: AdminSearchResult[] = [];
    for (const item of state.templates) if ((item.name + item.code + item.slug).toLowerCase().includes(query)) results.push({ id: item.id, group: 'Mẫu thiệp', title: item.name, subtitle: item.code, to: '/admin/templates/' + item.id });
    for (const item of state.invitations) if ((item.groomName + ' ' + item.brideName + item.slug).toLowerCase().includes(query)) results.push({ id: item.id, group: 'Thiệp khách', title: item.groomName + ' & ' + item.brideName, subtitle: '/' + item.slug, to: '/admin/invitations/' + item.id });
    for (const item of state.orders) if ((item.orderCode + item.transferContent).toLowerCase().includes(query)) results.push({ id: item.id, group: 'Đơn hàng', title: item.orderCode, subtitle: item.paymentStatus, to: '/admin/orders/' + item.id });
    for (const item of state.customers) if ((item.fullName + item.phone + item.email).toLowerCase().includes(query)) results.push({ id: item.id, group: 'Khách hàng', title: item.fullName, subtitle: item.email, to: '/admin/customers/' + item.id });
    for (const item of navigation) if (item.label.toLowerCase().includes(query)) results.push({ id: item.to, group: 'Điều hướng', title: item.label, subtitle: item.to, to: item.to });
    return results;
  }, [state.templates, state.invitations, state.orders, state.customers]);
  return <AdminShellFrame brandName={state.settings.general.brandName || 'Lovea'} ownerName={auth.session.user?.fullName || 'Owner'} ownerEmail={auth.session.user?.email || ''} theme={theme} onToggleTheme={toggleTheme} navigation={navigation} search={search} searchLabel="Tìm mẫu, thiệp, đơn, khách…" toasts={toasts} onDismissToast={dismissToast} headerActions={<button type="button" className="glass-btn-secondary p-2" aria-label="Tải lại dữ liệu" onClick={() => { void refresh(); }}><RefreshCw size={16} /></button>} footerActions={<><button className="glass-btn-secondary owner-button owner-full text-xs" disabled={pending} onClick={async () => { setPending(true); setError(''); try { await auth.signOut(); } catch (failure) { setError(failure instanceof Error ? failure.message : 'Chưa đăng xuất được.'); await auth.handleFailure(failure); } finally { setPending(false); } }}><LogOut size={16} />{pending ? 'Đang đăng xuất…' : 'Đăng xuất'}</button>{error && <p role="alert" className="owner-error">{error}</p>}</>}>{children}</AdminShellFrame>;
}
