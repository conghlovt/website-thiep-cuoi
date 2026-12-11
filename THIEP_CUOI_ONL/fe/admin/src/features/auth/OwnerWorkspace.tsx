import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminStoreProvider } from '../../store/AdminStoreContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { SubNavTabs } from '../../components/layout/SubNavTabs';
import { OverviewPage } from '../../pages/overview/OverviewPage';
import { TemplatesListPage } from '../../pages/templates/TemplatesListPage';
import { TemplateEditorPage } from '../../pages/templates/TemplateEditorPage';
import { InvitationsListPage } from '../../pages/invitations/InvitationsListPage';
import { InvitationDetailPage } from '../../pages/invitations/InvitationDetailPage';
import { OrdersListPage } from '../../pages/orders/OrdersListPage';
import { OrderDetailPage } from '../../pages/orders/OrderDetailPage';
import { CustomersListPage } from '../../pages/customers/CustomersListPage';
import { CustomerDetailPage } from '../../pages/customers/CustomerDetailPage';
import { PlansListPage } from '../../pages/plans/PlansListPage';
import { PlanDetailPage } from '../../pages/plans/PlanDetailPage';
import { FinanceOverviewPage } from '../../pages/finance/FinanceOverviewPage';
import { FinanceExpensesPage } from '../../pages/finance/FinanceExpensesPage';
import { FinanceFundingPage } from '../../pages/finance/FinanceFundingPage';
import { SettingsGeneralPage } from '../../pages/settings/SettingsGeneralPage';
import { SettingsPaymentsPage } from '../../pages/settings/SettingsPaymentsPage';
import { OwnerSecurityPage } from './OwnerSecurityPage';
import { useAdminAuth } from './AdminAuthContext';

export function OwnerWorkspace() {
  const auth = useAdminAuth(), location = useLocation();
  if (auth.loading) return <p role="status" className="owner-loading">Đang kiểm tra phiên đăng nhập…</p>;
  if (auth.session.state !== 'AUTHENTICATED' || auth.session.user?.role !== 'OWNER') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <AdminStoreProvider><AdminShell><Routes>
    <Route index element={<OverviewPage />} />
    <Route path="templates" element={<TemplatesListPage />} /><Route path="templates/new" element={<TemplateEditorPage />} /><Route path="templates/:id" element={<TemplateEditorPage />} />
    <Route path="invitations" element={<InvitationsListPage />} /><Route path="invitations/:id" element={<InvitationDetailPage />} />
    <Route path="orders" element={<OrdersListPage />} /><Route path="orders/:id" element={<OrderDetailPage />} />
    <Route path="customers" element={<CustomersListPage />} /><Route path="customers/:id" element={<CustomerDetailPage />} />
    <Route path="plans" element={<PlansListPage />} /><Route path="plans/:id" element={<PlanDetailPage />} />
    <Route path="finance" element={<FinanceOverviewPage />} /><Route path="finance/expenses" element={<FinanceExpensesPage />} /><Route path="finance/funding" element={<FinanceFundingPage />} />
    <Route path="settings" element={<Navigate to="/admin/settings/general" replace />} /><Route path="settings/general" element={<SettingsGeneralPage />} /><Route path="settings/payments" element={<SettingsPaymentsPage />} />
    <Route path="settings/security" element={<OwnerSecurityPage navigation={<SubNavTabs items={[{ to: '/admin/settings/general', label: 'Thương hiệu & Chung' }, { to: '/admin/settings/payments', label: 'Kênh thanh toán' }, { to: '/admin/settings/security', label: 'Bảo mật chủ sở hữu' }]} />} />} />
    <Route path="security" element={<Navigate to="/admin/settings/security" replace />} /><Route path="*" element={<Navigate to="/admin" replace />} />
  </Routes></AdminShell></AdminStoreProvider>;
}
