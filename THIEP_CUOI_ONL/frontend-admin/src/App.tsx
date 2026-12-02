import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminStoreProvider } from './store/AdminStoreContext';
import { AdminShell } from './components/layout/AdminShell';
import { OverviewPage } from './pages/overview/OverviewPage';
import { TemplatesListPage } from './pages/templates/TemplatesListPage';
import { TemplateEditorPage } from './pages/templates/TemplateEditorPage';
import { InvitationsListPage } from './pages/invitations/InvitationsListPage';
import { InvitationDetailPage } from './pages/invitations/InvitationDetailPage';
import { OrdersListPage } from './pages/orders/OrdersListPage';
import { OrderDetailPage } from './pages/orders/OrderDetailPage';
import { CustomersListPage } from './pages/customers/CustomersListPage';
import { CustomerDetailPage } from './pages/customers/CustomerDetailPage';
import { PlansListPage } from './pages/plans/PlansListPage';
import { PlanDetailPage } from './pages/plans/PlanDetailPage';
import { FinanceOverviewPage } from './pages/finance/FinanceOverviewPage';
import { FinanceExpensesPage } from './pages/finance/FinanceExpensesPage';
import { FinanceFundingPage } from './pages/finance/FinanceFundingPage';
import { SettingsGeneralPage } from './pages/settings/SettingsGeneralPage';
import { SettingsPaymentsPage } from './pages/settings/SettingsPaymentsPage';
import { SettingsSecurityPage } from './pages/settings/SettingsSecurityPage';

export function App() {
  return (
    <AdminStoreProvider>
      <BrowserRouter>
        <AdminShell>
          <Routes>
            <Route path="/" element={<Navigate to="/admin" replace />} />
            <Route path="/admin" element={<OverviewPage />} />

            <Route path="/admin/templates" element={<TemplatesListPage />} />
            <Route path="/admin/templates/new" element={<TemplateEditorPage />} />
            <Route path="/admin/templates/:id" element={<TemplateEditorPage />} />

            <Route path="/admin/invitations" element={<InvitationsListPage />} />
            <Route path="/admin/invitations/:id" element={<InvitationDetailPage />} />

            <Route path="/admin/orders" element={<OrdersListPage />} />
            <Route path="/admin/orders/:id" element={<OrderDetailPage />} />

            <Route path="/admin/customers" element={<CustomersListPage />} />
            <Route path="/admin/customers/:id" element={<CustomerDetailPage />} />

            <Route path="/admin/plans" element={<PlansListPage />} />
            <Route path="/admin/plans/:id" element={<PlanDetailPage />} />

            <Route path="/admin/finance" element={<FinanceOverviewPage />} />
            <Route path="/admin/finance/expenses" element={<FinanceExpensesPage />} />
            <Route path="/admin/finance/funding" element={<FinanceFundingPage />} />

            <Route path="/admin/settings" element={<Navigate to="/admin/settings/general" replace />} />
            <Route path="/admin/settings/general" element={<SettingsGeneralPage />} />
            <Route path="/admin/settings/payments" element={<SettingsPaymentsPage />} />
            <Route path="/admin/settings/security" element={<SettingsSecurityPage />} />

            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </AdminShell>
      </BrowserRouter>
    </AdminStoreProvider>
  );
}

export default App;
