import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, Layers, LayoutDashboard, MailOpen, Menu, Moon, ReceiptText, Search, Settings, Sun, Tags, Users, Wallet, X, type LucideIcon } from 'lucide-react';
import { SidebarNav } from './SidebarNav';

export interface AdminNavigationItem { to: string; label: string; icon: LucideIcon; badgeCount?: number; matchPrefix: string; exact?: boolean }
export interface AdminSearchResult { id: string; group: string; title: string; subtitle: string; to: string }
export interface AdminShellToast { id: string; tone: 'success' | 'info' | 'warning'; message: string }
export const ADMIN_NAVIGATION: AdminNavigationItem[] = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, matchPrefix: '/admin', exact: true },
  { to: '/admin/templates', label: 'Mẫu thiệp', icon: Layers, matchPrefix: '/admin/templates' },
  { to: '/admin/invitations', label: 'Thiệp của khách', icon: MailOpen, matchPrefix: '/admin/invitations' },
  { to: '/admin/orders', label: 'Đơn hàng', icon: ReceiptText, matchPrefix: '/admin/orders' },
  { to: '/admin/customers', label: 'Khách hàng', icon: Users, matchPrefix: '/admin/customers' },
  { to: '/admin/plans', label: 'Gói & giá', icon: Tags, matchPrefix: '/admin/plans' },
  { to: '/admin/finance', label: 'Tài chính', icon: Wallet, matchPrefix: '/admin/finance' },
  { to: '/admin/settings/general', label: 'Cài đặt', icon: Settings, matchPrefix: '/admin/settings' },
];
interface AdminShellFrameProps {
  children: ReactNode;
  brandName?: string;
  ownerName: string;
  ownerEmail: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  navigation?: AdminNavigationItem[];
  search?: (query: string) => AdminSearchResult[];
  searchLabel?: string;
  footerActions?: ReactNode;
  headerActions?: ReactNode;
  notice?: ReactNode;
  toasts?: AdminShellToast[];
  onDismissToast?: (id: string) => void;
}

/** Original Liquid Glass chrome, with no business store, seeded records or authentication assumptions. */
export function AdminShellFrame({ children, brandName = 'Lovea', ownerName, ownerEmail, theme, onToggleTheme, navigation = ADMIN_NAVIGATION, search, searchLabel = 'Đi đến chức năng quản trị…', footerActions, headerActions, notice, toasts = [], onDismissToast }: AdminShellFrameProps) {
  const [mobileOpen, setMobileOpen] = useState(false), [searchOpen, setSearchOpen] = useState(false), [searchTerm, setSearchTerm] = useState('');
  const drawer = useRef<HTMLElement>(null), palette = useRef<HTMLDivElement>(null);
  const location = useLocation(), navigate = useNavigate();
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [location.pathname]);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setMobileOpen(false); setSearchOpen(value => !value); }
      if (event.key === 'Escape') { setMobileOpen(false); setSearchOpen(false); }
      const dialog = mobileOpen ? drawer.current : searchOpen ? palette.current : null;
      if (event.key === 'Tab' && dialog) {
        const controls = Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]')).filter(item => item.offsetParent !== null);
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', keydown); return () => window.removeEventListener('keydown', keydown);
  }, [mobileOpen, searchOpen]);
  useEffect(() => {
    const dialog = mobileOpen ? drawer.current : searchOpen ? palette.current : null;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null, overflow = document.body.style.overflow;
    const frame = requestAnimationFrame(() => dialog.querySelector<HTMLElement>('input,button,a[href]')?.focus());
    document.body.style.overflow = 'hidden';
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = overflow; previous?.focus(); };
  }, [mobileOpen, searchOpen]);
  const quickResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return [];
    return search ? search(query).slice(0, 8) : navigation.filter(item => item.label.toLocaleLowerCase('vi').includes(query)).map(item => ({ id: item.to, group: 'Điều hướng', title: item.label, subtitle: item.to, to: item.to }));
  }, [searchTerm, navigation, search]);
  const railContent = <div className="flex h-full flex-col justify-between p-4">
    <div>
      <div className="flex items-center gap-3 px-2 py-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: 'var(--lg-glass-surface-strong)', border: '1px solid var(--lg-hairline-strong)' }}><img src="/lovea-mark.svg" alt="" className="h-7 w-7" /></div>
        <div className="min-w-0"><div className="truncate text-sm font-semibold">{brandName}</div><div className="truncate text-xs" style={{ color: 'var(--lg-ink-muted)' }}>Admin Portal</div></div>
      </div>
      <SidebarNav items={navigation.map(item => ({ ...item, active: item.exact ? location.pathname === '/admin' || location.pathname === '/admin/' : location.pathname.startsWith(item.matchPrefix) || item.matchPrefix === '/admin/settings' && location.pathname === '/admin/security' }))} />
    </div>
    <div className="pt-4 glass-border-t"><div className="px-2 py-1 text-xs" style={{ color: 'var(--lg-ink-muted)' }}><div className="font-medium truncate" style={{ color: 'var(--lg-ink-secondary)' }}>{ownerName}</div><div className="truncate" title={ownerEmail}>{ownerEmail}</div></div>{footerActions && <div className="mt-3">{footerActions}</div>}</div>
  </div>;
  return <div className="min-h-screen flex">
    <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen glass-rail" inert={mobileOpen || searchOpen ? true : undefined}>{railContent}</aside>
    <div className="flex-1 min-w-0 flex flex-col" inert={mobileOpen || searchOpen ? true : undefined}>
      {notice}
      <header className="sticky top-0 z-30 glass-topbar px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-3 max-w-[1360px] mx-auto">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button type="button" aria-label="Mở menu điều hướng" onClick={() => setMobileOpen(true)} className="lg:hidden rounded-lg p-2 shrink-0 cursor-pointer" style={{ backgroundColor: 'var(--lg-glass-surface-strong)', border: '1px solid var(--lg-hairline-strong)', color: 'var(--lg-ink)' }}><Menu className="h-5 w-5" /></button>
            <button type="button" aria-label="Mở tìm kiếm nhanh" onClick={() => setSearchOpen(value => !value)} className="flex w-full max-w-md items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm cursor-pointer min-w-0" style={{ backgroundColor: 'var(--lg-glass-surface-strong)', border: '1px solid var(--lg-hairline)', color: 'var(--lg-ink-muted)' }}><span className="flex items-center gap-2 min-w-0"><Search className="h-4 w-4 shrink-0" /><span className="truncate">{searchLabel}</span></span><kbd className="hidden sm:inline-block shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-code" style={{ backgroundColor: 'var(--lg-glass-subtle)' }}>Ctrl K</kbd></button>
          </div>
          <div className="flex items-center gap-2 shrink-0">{headerActions}<button type="button" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Chuyển sang Dark Glass' : 'Chuyển sang Daylight'} className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer">{theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}<span>{theme === 'light' ? 'Tối' : 'Sáng'}</span></button></div>
        </div>
      </header>
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6"><div className="max-w-[1360px] mx-auto">{children}</div></main>
    </div>
    {mobileOpen && <div role="dialog" aria-modal="true" aria-label="Menu điều hướng" className="fixed inset-0 z-50 lg:hidden flex"><div aria-hidden="true" className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs" onClick={() => setMobileOpen(false)} /><aside ref={drawer} className="relative z-10 w-72 max-w-[85vw] h-full glass-float rounded-none"><button type="button" aria-label="Đóng menu" onClick={() => setMobileOpen(false)} className="absolute top-3 right-3 h-8 w-8 inline-flex items-center justify-center rounded-lg cursor-pointer"><X className="h-5 w-5" /></button>{railContent}</aside></div>}
    {searchOpen && <div role="dialog" aria-modal="true" aria-label="Tìm kiếm nhanh toàn hệ thống" className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"><div aria-hidden="true" className="fixed inset-0 bg-slate-950/30 backdrop-blur-xs" onClick={() => setSearchOpen(false)} /><div ref={palette} className="relative z-10 w-full max-w-xl glass-float p-4"><div className="flex items-center gap-2.5 pb-3 glass-border-b"><Search className="h-4 w-4 shrink-0" style={{ color: 'var(--lg-ink-muted)' }} /><input type="text" aria-label="Từ khóa tìm kiếm nhanh" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder={searchLabel} className="w-full bg-transparent text-sm focus:outline-none" /><button type="button" aria-label="Đóng hộp tìm kiếm" onClick={() => setSearchOpen(false)} className="h-8 w-8 inline-flex items-center justify-center rounded-lg cursor-pointer shrink-0"><X className="h-4 w-4" /></button></div><div className="mt-3 max-h-80 overflow-y-auto">{searchTerm.trim() === '' ? <p className="py-6 text-center text-sm" style={{ color: 'var(--lg-ink-muted)' }}>Gõ từ khóa để tìm chức năng cần mở.</p> : quickResults.length === 0 ? <p className="py-6 text-center text-sm" style={{ color: 'var(--lg-ink-muted)' }}>Không có kết quả phù hợp cho “{searchTerm}”.</p> : <ul className="glass-divide">{quickResults.map(result => <li key={`${result.group}-${result.id}`}><button type="button" onClick={() => { navigate(result.to); setSearchOpen(false); setSearchTerm(''); }} className="flex w-full items-center justify-between gap-3 py-2.5 px-2 text-left rounded-lg glass-row-hover cursor-pointer"><div className="min-w-0"><div className="text-sm font-medium truncate">{result.title}</div><div className="text-xs font-code truncate" style={{ color: 'var(--lg-ink-muted)' }}>{result.subtitle}</div></div><span className="text-xs font-medium shrink-0" style={{ color: 'var(--lg-ink-muted)' }}>{result.group}</span></button></li>)}</ul>}</div></div></div>}
    <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">{toasts.map(toast => { const Icon = toast.tone === 'warning' ? AlertTriangle : toast.tone === 'info' ? Info : CheckCircle2; return <div key={toast.id} className="pointer-events-auto glass-float flex items-center justify-between gap-3 px-4 py-3 text-sm"><span className="flex items-center gap-2.5 min-w-0"><Icon className="h-4 w-4 shrink-0" style={{ color: `var(--lg-${toast.tone === 'warning' ? 'warning' : toast.tone === 'info' ? 'info' : 'success'})` }} /><span className="truncate font-medium">{toast.message}</span></span><button type="button" aria-label="Đóng thông báo" onClick={() => onDismissToast?.(toast.id)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg cursor-pointer shrink-0"><X className="h-4 w-4" /></button></div>; })}</div>
  </div>;
}
