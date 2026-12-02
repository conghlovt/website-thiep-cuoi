# Contracts: Admin Routes & Store Actions

## 1. Sitemap Route Contract (19 Named Routes + Redirects)

| Section | Path | Page Component | Primary Purpose |
|---|---|---|---|
| Root Redirect | `/` | `Navigate to /admin` | Default landing redirect |
| Tổng quan | `/admin` | `OverviewPage` | Triage queue, pending payments, publish errors, monthly revenue |
| Mẫu thiệp | `/admin/templates` | `TemplatesListPage` | Search/filter templates, quick publish/hide, duplicate |
| Mẫu thiệp | `/admin/templates/new` | `TemplateEditorPage` | Create new template + live cover/opening/scroll preview |
| Mẫu thiệp | `/admin/templates/:id` | `TemplateEditorPage` | Edit template cover, demo images, layout, opening/scroll effects |
| Thiệp của khách | `/admin/invitations` | `InvitationsListPage` | Search couple invitations, copy link, filter errors |
| Thiệp của khách | `/admin/invitations/:id` | `InvitationDetailPage` | Inspect status, fix publish errors, preview, link to order/customer |
| Đơn hàng | `/admin/orders` | `OrdersListPage` | Filter orders by status/channel, reconcile VietQR |
| Đơn hàng | `/admin/orders/:id` | `OrderDetailPage` | Confirm payment, process refund, inspect linked invitation/plan |
| Khách hàng | `/admin/customers` | `CustomersListPage` | Filter/search customer profiles |
| Khách hàng | `/admin/customers/:id` | `CustomerDetailPage` | Profile, care notes, invitations list, purchase history |
| Gói & giá | `/admin/plans` | `PlansListPage` | Compare FREE/BASIC/PREMIUM tiers and entitlements |
| Gói & giá | `/admin/plans/:id` | `PlanDetailPage` | Edit tier pricing, limits, and entitlement toggles |
| Tài chính | `/admin/finance` | `FinanceOverviewPage` | Gross revenue, refunds, payment fees, operating expenses, owner capital, net balance |
| Tài chính | `/admin/finance/expenses` | `FinanceExpensesPage` | Manage operating expenses |
| Tài chính | `/admin/finance/funding` | `FinanceFundingPage` | Manage owner capital injections & returns |
| Cài đặt | `/admin/settings` | `Navigate to /admin/settings/general` | Settings index redirect |
| Cài đặt | `/admin/settings/general` | `SettingsGeneralPage` | Brand identity, public domain, support channels, watermark |
| Cài đặt | `/admin/settings/payments` | `SettingsPaymentsPage` | VietQR bank account, SePay webhook, gateway fee %, refund policy |
| Cài đặt | `/admin/settings/security` | `SettingsSecurityPage` | Owner profile, password, 2FA, active sessions, audit log |

## 2. Store Action Signatures (`useAdminStore()`)

- `saveTemplate(template: AdminTemplate): AdminTemplate`
- `toggleTemplateStatus(id: string): void`
- `duplicateTemplate(id: string): AdminTemplate | undefined`
- `updateInvitation(id: string, patch: Partial<CustomerInvitation>): void`
- `fixAndRepublishInvitation(id: string, newSlug?: string): void`
- `confirmOrderPayment(orderId: string): void`
- `refundOrder(orderId: string, amountVnd: number, reason: string): void`
- `cancelOrder(orderId: string): void`
- `updateCustomerNotes(customerId: string, notes: string): void`
- `updatePlan(code: AdminPlan['code'], patch: Partial<AdminPlan>): void`
- `addExpense(input: Omit<OperatingExpense, 'id'>): void`
- `toggleExpenseStatus(id: string): void`
- `deleteExpense(id: string): void`
- `addFunding(input: Omit<CapitalFunding, 'id'>): void`
- `deleteFunding(id: string): void`
- `updateGeneralSettings(patch: Partial<AdminSettings['general']>): void`
- `updatePaymentSettings(patch: Partial<AdminSettings['payments']>): void`
- `updateSecuritySettings(patch: Partial<AdminSettings['security']>, auditAction?: string): void`
- `revokeSession(sessionId: string): void`
- `resetToSeedData(): void`
