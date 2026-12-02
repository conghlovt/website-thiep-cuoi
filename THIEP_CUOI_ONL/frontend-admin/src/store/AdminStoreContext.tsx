import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { INITIAL_ADMIN_STORE } from '../data/seedData';
import type {
  AdminOrder,
  AdminPlan,
  AdminSettings,
  AdminStoreState,
  AdminTemplate,
  CapitalFunding,
  CustomerInvitation,
  OperatingExpense,
} from '../types/admin';

const STORAGE_KEY = 'cdcl_admin_store_v1';
const THEME_STORAGE_KEY = 'cdcl_admin_theme_v1';

export type AdminTheme = 'light' | 'dark';

export interface ToastNotice {
  id: string;
  tone: 'success' | 'info' | 'warning';
  message: string;
}

interface AdminStoreContextValue {
  state: AdminStoreState;
  theme: AdminTheme;
  toggleTheme: () => void;
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  notify: (message: string, tone?: ToastNotice['tone']) => void;
  saveTemplate: (template: AdminTemplate) => AdminTemplate;
  toggleTemplateStatus: (id: string) => void;
  duplicateTemplate: (id: string) => AdminTemplate | undefined;
  updateInvitation: (id: string, patch: Partial<CustomerInvitation>) => void;
  fixAndRepublishInvitation: (id: string, newSlug?: string) => void;
  confirmOrderPayment: (orderId: string) => void;
  refundOrder: (orderId: string, amountVnd: number, reason: string) => void;
  cancelOrder: (orderId: string) => void;
  updateCustomerNotes: (customerId: string, notes: string) => void;
  updatePlan: (code: AdminPlan['code'], patch: Partial<AdminPlan>) => void;
  addExpense: (input: Omit<OperatingExpense, 'id'>) => void;
  toggleExpenseStatus: (id: string) => void;
  deleteExpense: (id: string) => void;
  addFunding: (input: Omit<CapitalFunding, 'id'>) => void;
  deleteFunding: (id: string) => void;
  updateGeneralSettings: (patch: Partial<AdminSettings['general']>) => void;
  updatePaymentSettings: (patch: Partial<AdminSettings['payments']>) => void;
  updateSecuritySettings: (patch: Partial<AdminSettings['security']>, auditAction?: string) => void;
  revokeSession: (sessionId: string) => void;
  resetToSeedData: () => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

function loadInitialState(): AdminStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_ADMIN_STORE);
    const parsed = JSON.parse(raw) as Partial<AdminStoreState>;
    if (!parsed || !Array.isArray(parsed.templates) || !Array.isArray(parsed.orders)) {
      return structuredClone(INITIAL_ADMIN_STORE);
    }
    return {
      ...structuredClone(INITIAL_ADMIN_STORE),
      ...parsed,
    };
  } catch {
    return structuredClone(INITIAL_ADMIN_STORE);
  }
}

function loadInitialTheme(): AdminTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminStoreState>(loadInitialState);
  const [theme, setTheme] = useState<AdminTheme>(loadInitialTheme);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private mode
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const saveTemplate = useCallback(
    (template: AdminTemplate) => {
      const now = new Date().toISOString();
      const saved: AdminTemplate = { ...template, updatedAt: now };
      setState((prev) => {
        const exists = prev.templates.some((t) => t.id === saved.id);
        return {
          ...prev,
          templates: exists
            ? prev.templates.map((t) => (t.id === saved.id ? saved : t))
            : [saved, ...prev.templates],
        };
      });
      notify(`Đã lưu mẫu "${saved.name}"`);
      return saved;
    },
    [notify]
  );

  const toggleTemplateStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        templates: prev.templates.map((t) => {
          if (t.id !== id) return t;
          const nextStatus = t.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED';
          return { ...t, status: nextStatus, updatedAt: new Date().toISOString() };
        }),
      }));
      notify('Đã cập nhật trạng thái hiển thị mẫu');
    },
    [notify]
  );

  const duplicateTemplate = useCallback(
    (id: string) => {
      let created: AdminTemplate | undefined;
      setState((prev) => {
        const source = prev.templates.find((t) => t.id === id);
        if (!source) return prev;
        const suffix = Math.floor(100 + Math.random() * 900);
        created = {
          ...structuredClone(source),
          id: `tpl-${Date.now()}`,
          code: `${source.code}-COPY`,
          slug: `${source.slug}-${suffix}`,
          name: `${source.name} (Bản sao)`,
          status: 'DRAFT',
          isFeatured: false,
          usageCount: 0,
          viewsCount: 0,
          updatedAt: new Date().toISOString(),
        };
        return { ...prev, templates: [created, ...prev.templates] };
      });
      if (created) notify(`Đã nhân bản mẫu "${created.name}"`);
      return created;
    },
    [notify]
  );

  const updateInvitation = useCallback(
    (id: string, patch: Partial<CustomerInvitation>) => {
      setState((prev) => ({
        ...prev,
        invitations: prev.invitations.map((inv) =>
          inv.id === id ? { ...inv, ...patch, updatedAt: new Date().toISOString() } : inv
        ),
      }));
      notify('Đã cập nhật thiệp khách');
    },
    [notify]
  );

  const fixAndRepublishInvitation = useCallback(
    (id: string, newSlug?: string) => {
      setState((prev) => ({
        ...prev,
        invitations: prev.invitations.map((inv) => {
          if (inv.id !== id) return inv;
          return {
            ...inv,
            slug: newSlug && newSlug.trim() ? newSlug.trim() : inv.slug,
            status: 'PUBLISHED',
            publishError: undefined,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
      notify('Đã khắc phục lỗi và xuất bản lại thiệp');
    },
    [notify]
  );

  const confirmOrderPayment = useCallback(
    (orderId: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target || target.paymentStatus === 'PAID') return prev;
        const fee = Math.round((target.amountVnd * prev.settings.payments.gatewayFeePercent) / 100);
        const ref = target.transactionRef.startsWith('CHỜ')
          ? `FT${Math.floor(10000000000 + Math.random() * 89999999999)}`
          : target.transactionRef;

        const updatedOrders: AdminOrder[] = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: 'PAID',
                paymentFeeVnd: fee,
                transactionRef: ref,
                paidAt: now,
              }
            : o
        );

        const updatedInvitations = prev.invitations.map((inv) => {
          if (inv.id !== target.invitationId) return inv;
          return {
            ...inv,
            planCode: target.planCode,
            status: inv.status === 'DRAFT' ? 'PUBLISHED' : inv.status,
            updatedAt: now,
          };
        });

        const updatedCustomers = prev.customers.map((cus) =>
          cus.id === target.customerId ? { ...cus, currentPlan: target.planCode } : cus
        );

        const planLabel = target.planCode === 'PREMIUM' ? 'Gói Cao Cấp' : 'Gói Cơ Bản';
        const newEntries = [
          {
            id: `led-${Date.now()}-rev`,
            orderId: target.id,
            type: 'REVENUE' as const,
            label: `Thu đơn ${target.orderCode} (${planLabel})`,
            amountVnd: target.amountVnd,
            createdAt: now,
            reference: ref,
          },
          {
            id: `led-${Date.now()}-fee`,
            orderId: target.id,
            type: 'PAYMENT_FEE' as const,
            label: `Phí thanh toán đơn ${target.orderCode}`,
            amountVnd: fee,
            createdAt: now,
            reference: `FEE-${target.orderCode.slice(-4)}`,
          },
        ];

        return {
          ...prev,
          orders: updatedOrders,
          invitations: updatedInvitations,
          customers: updatedCustomers,
          ledgerEntries: [...newEntries, ...prev.ledgerEntries],
        };
      });
      notify('Đã xác nhận thanh toán và ghi nhận vào sổ tài chính');
    },
    [notify]
  );

  const refundOrder = useCallback(
    (orderId: string, amountVnd: number, reason: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target || target.paymentStatus !== 'PAID') return prev;
        const safeAmount = Math.min(Math.max(amountVnd, 0), target.amountVnd);
        if (safeAmount <= 0) return prev;

        const updatedOrders: AdminOrder[] = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: 'REFUNDED',
                refundedAmountVnd: safeAmount,
                refundReason: reason.trim(),
                refundRequested: false,
                refundedAt: now,
              }
            : o
        );

        const refundEntry = {
          id: `led-${Date.now()}-ref`,
          orderId: target.id,
          type: 'REFUND' as const,
          label: `Hoàn tiền đơn ${target.orderCode} (${reason.trim()})`,
          amountVnd: safeAmount,
          createdAt: now,
          reference: `RF-${target.orderCode.slice(-4)}`,
        };

        const auditEntry = {
          id: `aud-${Date.now()}`,
          action: `Hoàn tiền đơn ${target.orderCode} (${safeAmount.toLocaleString('vi-VN')} ₫)`,
          actor: prev.settings.security.ownerEmail,
          ip: '115.79.142.18',
          createdAt: now,
        };

        return {
          ...prev,
          orders: updatedOrders,
          ledgerEntries: [refundEntry, ...prev.ledgerEntries],
          settings: {
            ...prev.settings,
            security: {
              ...prev.settings.security,
              auditLogs: [auditEntry, ...prev.settings.security.auditLogs],
            },
          },
        };
      });
      notify('Đã xử lý hoàn tiền và cập nhật sổ tài chính', 'warning');
    },
    [notify]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId && o.paymentStatus === 'PENDING' ? { ...o, paymentStatus: 'CANCELLED' } : o
        ),
      }));
      notify('Đã hủy đơn hàng chờ thanh toán', 'info');
    },
    [notify]
  );

  const updateCustomerNotes = useCallback(
    (customerId: string, notes: string) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, notes } : c)),
      }));
      notify('Đã lưu ghi chú chăm sóc khách hàng');
    },
    [notify]
  );

  const updatePlan = useCallback(
    (code: AdminPlan['code'], patch: Partial<AdminPlan>) => {
      setState((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => (p.code === code ? { ...p, ...patch } : p)),
      }));
      notify(`Đã cập nhật cấu hình gói ${code}`);
    },
    [notify]
  );

  const addExpense = useCallback(
    (input: Omit<OperatingExpense, 'id'>) => {
      setState((prev) => ({
        ...prev,
        expenses: [{ ...input, id: `exp-${Date.now()}` }, ...prev.expenses],
      }));
      notify(`Đã ghi nhận chi phí "${input.title}"`);
    },
    [notify]
  );

  const toggleExpenseStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) =>
          e.id === id ? { ...e, status: e.status === 'PAID' ? 'SCHEDULED' : 'PAID' } : e
        ),
      }));
      notify('Đã cập nhật trạng thái khoản chi');
    },
    [notify]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      notify('Đã xóa khoản chi phí', 'info');
    },
    [notify]
  );

  const addFunding = useCallback(
    (input: Omit<CapitalFunding, 'id'>) => {
      setState((prev) => ({
        ...prev,
        fundings: [{ ...input, id: `fun-${Date.now()}` }, ...prev.fundings],
      }));
      notify(input.type === 'CAPITAL_IN' ? 'Đã ghi nhận đợt đưa vốn vào dự án' : 'Đã ghi nhận hoàn vốn chủ sở hữu');
    },
    [notify]
  );

  const deleteFunding = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        fundings: prev.fundings.filter((f) => f.id !== id),
      }));
      notify('Đã xóa bản ghi nguồn vốn', 'info');
    },
    [notify]
  );

  const updateGeneralSettings = useCallback(
    (patch: Partial<AdminSettings['general']>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, general: { ...prev.settings.general, ...patch } },
      }));
      notify('Đã lưu cài đặt thương hiệu & hệ thống');
    },
    [notify]
  );

  const updatePaymentSettings = useCallback(
    (patch: Partial<AdminSettings['payments']>) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          payments: { ...prev.settings.payments, ...patch },
          security: {
            ...prev.settings.security,
            auditLogs: [
              {
                id: `aud-${Date.now()}`,
                action: 'Cập nhật cấu hình kênh thanh toán VietQR / SePay',
                actor: prev.settings.security.ownerEmail,
                ip: '115.79.142.18',
                createdAt: now,
              },
              ...prev.settings.security.auditLogs,
            ],
          },
        },
      }));
      notify('Đã lưu cấu hình thanh toán');
    },
    [notify]
  );

  const updateSecuritySettings = useCallback(
    (patch: Partial<AdminSettings['security']>, auditAction?: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          security: {
            ...prev.settings.security,
            ...patch,
            auditLogs: auditAction
              ? [
                  {
                    id: `aud-${Date.now()}`,
                    action: auditAction,
                    actor: prev.settings.security.ownerEmail,
                    ip: '115.79.142.18',
                    createdAt: now,
                  },
                  ...prev.settings.security.auditLogs,
                ]
              : prev.settings.security.auditLogs,
          },
        },
      }));
      notify('Đã cập nhật thiết lập bảo mật');
    },
    [notify]
  );

  const revokeSession = useCallback(
    (sessionId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          security: {
            ...prev.settings.security,
            sessions: prev.settings.security.sessions.filter((s) => s.id !== sessionId || s.isCurrent),
            auditLogs: [
              {
                id: `aud-${Date.now()}`,
                action: 'Thu hồi phiên đăng nhập thiết bị từ xa',
                actor: prev.settings.security.ownerEmail,
                ip: '115.79.142.18',
                createdAt: now,
              },
              ...prev.settings.security.auditLogs,
            ],
          },
        },
      }));
      notify('Đã đăng xuất thiết bị đã chọn');
    },
    [notify]
  );

  const resetToSeedData = useCallback(() => {
    const fresh = structuredClone(INITIAL_ADMIN_STORE);
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
    notify('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu', 'info');
  }, [notify]);

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      state,
      theme,
      toggleTheme,
      toasts,
      dismissToast,
      notify,
      saveTemplate,
      toggleTemplateStatus,
      duplicateTemplate,
      updateInvitation,
      fixAndRepublishInvitation,
      confirmOrderPayment,
      refundOrder,
      cancelOrder,
      updateCustomerNotes,
      updatePlan,
      addExpense,
      toggleExpenseStatus,
      deleteExpense,
      addFunding,
      deleteFunding,
      updateGeneralSettings,
      updatePaymentSettings,
      updateSecuritySettings,
      revokeSession,
      resetToSeedData,
    }),
    [
      state,
      theme,
      toggleTheme,
      toasts,
      dismissToast,
      notify,
      saveTemplate,
      toggleTemplateStatus,
      duplicateTemplate,
      updateInvitation,
      fixAndRepublishInvitation,
      confirmOrderPayment,
      refundOrder,
      cancelOrder,
      updateCustomerNotes,
      updatePlan,
      addExpense,
      toggleExpenseStatus,
      deleteExpense,
      addFunding,
      deleteFunding,
      updateGeneralSettings,
      updatePaymentSettings,
      updateSecuritySettings,
      revokeSession,
      resetToSeedData,
    ]
  );

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used inside AdminStoreProvider');
  }
  return ctx;
}
