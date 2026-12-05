import { useEffect, type RefObject } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { X, LogOut, ArrowUpRight } from 'lucide-react';
import type { UserProfile } from '../../services/authService';
import { LoveaBrand } from '../marketing/LoveaBrand';
import { AccountAvatar } from '../account/AccountAvatar';
import { accountPlanLabel } from '../account/accountLabels';
import { dashboardNav } from './dashboardNavigation';

interface Props { user: UserProfile; onLogout: () => void; dialogRef: RefObject<HTMLDialogElement | null>; onClose: () => void }
export function DashboardSidebar({ user, onLogout, dialogRef, onClose }: Props) {
  const close = () => dialogRef.current?.close();
  useEffect(() => {
    const media = matchMedia('(min-width:980px)');
    const resize = () => { if (media.matches) dialogRef.current?.close(); };
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, [dialogRef]);
  const content = <>
    <div className="dash-sidebar-brand"><Link to="/" aria-label="Lovea — Trang chủ"><LoveaBrand /></Link></div>
    <nav className="dash-side-nav" aria-label="Không gian tài khoản">
      {dashboardNav.map(group => <div className="dash-nav-group" key={group.title}>{group.title && <p>{group.title}</p>}{group.items.map(({ path, label, icon: Icon }) => <NavLink key={path} to={`/dashboard${path ? `/${path}` : ''}`} end onClick={close}><Icon size={20} strokeWidth={1.6} aria-hidden="true" />{label}</NavLink>)}</div>)}
      <Link className="dash-public-link" to="/" onClick={close}>Về trang Lovea<ArrowUpRight size={16} /></Link>
    </nav>
    <div className="dash-sidebar-account"><Link to="/dashboard/profile" onClick={close}><AccountAvatar user={user} size={36} /><span><strong>{user.fullName}</strong><small>Gói {accountPlanLabel(user.planTier)}</small></span></Link><button type="button" onClick={onLogout} aria-label="Đăng xuất"><LogOut size={18} /></button></div>
  </>;
  return <><aside className="dash-sidebar">{content}</aside><dialog className="dash-drawer" ref={dialogRef} aria-label="Menu tài khoản" onClose={onClose} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right) close(); } }}><button type="button" className="dash-drawer-close" onClick={close} aria-label="Đóng menu"><X size={21} /></button>{content}</dialog></>;
}
