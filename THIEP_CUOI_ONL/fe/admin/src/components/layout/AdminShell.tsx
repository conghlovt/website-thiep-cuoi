import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  MailOpen,
  ReceiptText,
  Users,
  Tags,
  Wallet,
  Settings,
  Search,
  Sun,
  Moon,
  RotateCcw,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { SidebarNav } from './SidebarNav';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
  matchPrefix: string;
  exact?: boolean;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { state, theme, toggleTheme, resetToSeedData, toasts, dismissToast } = useAdminStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pendingOrdersCount = state.orders.filter((o) => o.paymentStatus === 'PENDING').length;
  const errorInvitationsCount = state.invitations.filter((i) => i.status === 'PUBLISH_ERROR').length;
  const triageTotal =
    pendingOrdersCount +
    errorInvitationsCount +
    state.orders.filter((o) => o.paymentStatus === 'PAID' && o.refundRequested).length;

  const navItems: NavItem[] = [
    {
      to: '/admin',
      label: 'Tổng quan',
      icon: LayoutDashboard,
      badgeCount: triageTotal > 0 ? triageTotal : undefined,
      matchPrefix: '/admin',
      exact: true,
    },
    {
      to: '/admin/templates',
      label: 'Mẫu thiệp',
      icon: Layers,
      matchPrefix: '/admin/templates',
    },
    {
      to: '/admin/invitations',
      label: 'Thiệp của khách',
      icon: MailOpen,
      badgeCount: errorInvitationsCount > 0 ? errorInvitationsCount : undefined,
      matchPrefix: '/admin/invitations',
    },
    {
      to: '/admin/orders',
      label: 'Đơn hàng',
      icon: ReceiptText,
      badgeCount: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      matchPrefix: '/admin/orders',
    },
    {
      to: '/admin/customers',
      label: 'Khách hàng',
      icon: Users,
      matchPrefix: '/admin/customers',
    },
    {
      to: '/admin/plans',
      label: 'Gói & giá',
      icon: Tags,
      matchPrefix: '/admin/plans',
    },
    {
      to: '/admin/finance',
      label: 'Tài chính',
      icon: Wallet,
      matchPrefix: '/admin/finance',
    },
    {
      to: '/admin/settings/general',
      label: 'Cài đặt',
      icon: Settings,
      matchPrefix: '/admin/settings',
    },
  ];

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
        setConfirmReset(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const quickResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; group: string; title: string; subtitle: string; to: string }> = [];

    for (const tpl of state.templates) {
      if (tpl.name.toLowerCase().includes(q) || tpl.code.toLowerCase().includes(q) || tpl.slug.includes(q)) {
        results.push({
          id: tpl.id,
          group: 'Mẫu thiệp',
          title: tpl.name,
          subtitle: `${tpl.code} · ${tpl.tier}`,
          to: `/admin/templates/${tpl.id}`,
        });
      }
    }
    for (const inv of state.invitations) {
      if (
        inv.groomName.toLowerCase().includes(q) ||
        inv.brideName.toLowerCase().includes(q) ||
        inv.slug.toLowerCase().includes(q)
      ) {
        results.push({
          id: inv.id,
          group: 'Thiệp khách',
          title: `${inv.groomName} & ${inv.brideName}`,
          subtitle: `/${inv.slug}`,
          to: `/admin/invitations/${inv.id}`,
        });
      }
    }
    for (const ord of state.orders) {
      if (ord.orderCode.toLowerCase().includes(q) || ord.transferContent.toLowerCase().includes(q)) {
        results.push({
          id: ord.id,
          group: 'Đơn hàng',
          title: ord.orderCode,
          subtitle: `${ord.planCode} · ${ord.paymentStatus}`,
          to: `/admin/orders/${ord.id}`,
        });
      }
    }
    for (const cus of state.customers) {
      if (
        cus.fullName.toLowerCase().includes(q) ||
        cus.phone.includes(q) ||
        cus.email.toLowerCase().includes(q)
      ) {
        results.push({
          id: cus.id,
          group: 'Khách hàng',
          title: cus.fullName,
          subtitle: `${cus.phone} · ${cus.currentPlan}`,
          to: `/admin/customers/${cus.id}`,
        });
      }
    }
    return results.slice(0, 8);
  }, [searchTerm, state.customers, state.invitations, state.orders, state.templates]);

  const isNavActive = (item: NavItem) => {
    if (item.exact) return location.pathname === item.to || location.pathname === '/admin/';
    return location.pathname.startsWith(item.matchPrefix);
  };

  const railContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center gap-3 px-2 py-2">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
            style={{
              backgroundColor: 'var(--lg-glass-surface-strong)',
              border: '1px solid var(--lg-hairline-strong)',
              color: 'var(--lg-ink)',
            }}
          >
            <img src="/lovea-mark.svg" alt="" className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold" style={{ color: 'var(--lg-ink)' }}>
              {state.settings.general.brandName}
            </div>
            <div className="truncate text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Admin Portal
            </div>
          </div>
        </div>

        <SidebarNav items={navItems.map((item) => ({ to: item.to, label: item.label, icon: item.icon, badgeCount: item.badgeCount, active: isNavActive(item) }))} />
      </div>

      <div className="pt-4 glass-border-t">
        <div className="px-2 py-1 text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
          <div className="font-medium truncate" style={{ color: 'var(--lg-ink-secondary)' }}>
            {state.settings.security.ownerName}
          </div>
          <div className="truncate">{state.settings.security.ownerEmail || 'Lovea Admin'}</div>
        </div>
        <div className="mt-2">
          {confirmReset ? (
            <div className="rounded-lg p-2.5 text-xs" style={{ backgroundColor: 'var(--lg-glass-subtle)' }}>
              <p className="font-medium" style={{ color: 'var(--lg-ink)' }}>
                Đặt lại dữ liệu mẫu?
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetToSeedData();
                    setConfirmReset(false);
                  }}
                  className="glass-btn-primary px-2.5 py-1 text-xs cursor-pointer"
                >
                  Đặt lại
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="glass-btn-secondary px-2.5 py-1 text-xs cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors hover:opacity-85"
              style={{ color: 'var(--lg-ink-muted)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Khôi phục dữ liệu mẫu
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop glass rail */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen glass-rail">
        {railContent}
      </aside>

      {/* Mobile glass drawer */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full glass-float rounded-none">
            <button
              type="button"
              aria-label="Đóng menu"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 h-8 w-8 inline-flex items-center justify-center rounded-lg cursor-pointer"
              style={{ color: 'var(--lg-ink-secondary)' }}
            >
              <X className="h-5 w-5" />
            </button>
            {railContent}
          </aside>
        </div>
      ) : null}

      {/* Main workspace column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 glass-topbar px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="flex items-center justify-between gap-3 max-w-[1360px] mx-auto">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                aria-label="Mở menu điều hướng"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-lg p-2 shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--lg-glass-surface-strong)',
                  border: '1px solid var(--lg-hairline-strong)',
                  color: 'var(--lg-ink)',
                }}
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="relative flex-1 max-w-md min-w-0">
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm cursor-pointer min-w-0"
                  style={{
                    backgroundColor: 'var(--lg-glass-surface-strong)',
                    border: '1px solid var(--lg-hairline)',
                    color: 'var(--lg-ink-muted)',
                  }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Search className="h-4 w-4 shrink-0" />
                    <span className="truncate">Tìm mẫu, thiệp, đơn, khách...</span>
                  </span>
                  <kbd
                    className="hidden sm:inline-block shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-code"
                    style={{ backgroundColor: 'var(--lg-glass-subtle)', color: 'var(--lg-ink-muted)' }}
                  >
                    Ctrl K
                  </kbd>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Chuyển sang Dark Glass' : 'Chuyển sang Daylight'}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer shrink-0"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Tối</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Sáng</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-[1360px] mx-auto">{children}</div>
        </main>
      </div>

      {/* Command Search Floating Palette */}
      {searchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm nhanh toàn hệ thống"
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/30 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl glass-float p-4">
            <div className="flex items-center gap-2.5 pb-3 glass-border-b">
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--lg-ink-muted)' }} />
              <input
                type="text"
                autoFocus
                aria-label="Từ khóa tìm kiếm nhanh"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nhập tên mẫu, mã đơn ORD-, tên cặp đôi hoặc số điện thoại..."
                className="w-full bg-transparent text-sm focus:outline-none"
                style={{ color: 'var(--lg-ink)' }}
              />
              <button
                type="button"
                aria-label="Đóng hộp tìm kiếm"
                onClick={() => setSearchOpen(false)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg cursor-pointer shrink-0"
                style={{ color: 'var(--lg-ink-muted)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 max-h-80 overflow-y-auto">
              {searchTerm.trim() === '' ? (
                <p className="py-6 text-center text-sm" style={{ color: 'var(--lg-ink-muted)' }}>
                  Gõ từ khóa để tra cứu nhanh trên toàn hệ thống.
                </p>
              ) : quickResults.length === 0 ? (
                <p className="py-6 text-center text-sm" style={{ color: 'var(--lg-ink-muted)' }}>
                  Không có kết quả phù hợp cho "{searchTerm}".
                </p>
              ) : (
                <ul className="glass-divide">
                  {quickResults.map((res) => (
                    <li key={`${res.group}-${res.id}`}>
                      <button
                        type="button"
                        onClick={() => {
                          navigate(res.to);
                          setSearchOpen(false);
                          setSearchTerm('');
                        }}
                        className="flex w-full items-center justify-between gap-3 py-2.5 px-2 text-left rounded-lg glass-row-hover cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-medium" style={{ color: 'var(--lg-ink)' }}>
                            {res.title}
                          </div>
                          <div className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                            {res.subtitle}
                          </div>
                        </div>
                        <span className="text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                          {res.group}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast stack */}
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'warning' ? AlertTriangle : toast.tone === 'info' ? Info : CheckCircle2;
          const accentColor =
            toast.tone === 'warning'
              ? 'var(--lg-warning)'
              : toast.tone === 'info'
                ? 'var(--lg-info)'
                : 'var(--lg-success)';
          return (
            <div
              key={toast.id}
              className="pointer-events-auto glass-float flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
                <span className="truncate font-medium" style={{ color: 'var(--lg-ink)' }}>
                  {toast.message}
                </span>
              </span>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => dismissToast(toast.id)}
                className="h-7 w-7 inline-flex items-center justify-center rounded-lg cursor-pointer shrink-0"
                style={{ color: 'var(--lg-ink-muted)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
