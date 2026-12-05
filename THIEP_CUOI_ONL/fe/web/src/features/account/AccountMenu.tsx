import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, BookOpen, ChevronDown, Diamond, FileHeart, Heart, LayoutDashboard, LogOut, RefreshCw, SquarePen, UserRound } from 'lucide-react';
import type { UserProfile } from '../../services/authService';
import { AccountAvatar } from './AccountAvatar';
import { accountPlanLabel } from './accountLabels';
import './account-menu.css';

const menuGroups = [
  [
    { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { to: '/dashboard/invitations', label: 'Thiệp của tôi', icon: FileHeart },
    { to: '/dashboard/favorites', label: 'Mẫu yêu thích', icon: Heart },
    { to: '/mau-thiep', label: 'Tạo thiệp mới', icon: SquarePen },
  ],
  [
    { to: '/dashboard/profile', label: 'Thông tin cá nhân', icon: UserRound },
    { to: '/dashboard/plans', label: 'Gói dịch vụ của tôi', icon: Diamond },
  ],
  [{ to: '/huong-dan', label: 'Hướng dẫn', icon: BookOpen }],
];

export function AccountMenu({ user, onLogout, onOpen }: { user: UserProfile; onLogout: () => void; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => { if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false); };
    const keyboard = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', outside, { passive: true });
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', keyboard);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); document.removeEventListener('keydown', keyboard); };
  }, [open]);
  return <div className="account-menu" ref={container}>
    <button type="button" className="account-menu-trigger" ref={button} aria-expanded={open} aria-controls={id} aria-label={`Tài khoản của ${user.fullName}`} onClick={() => { if (!open) onOpen?.(); setOpen(!open); }}>
      <AccountAvatar user={user} size={30} /><ChevronDown className="account-menu-chevron" size={14} aria-hidden="true" />
    </button>
    {open && <div className="account-menu-popover" id={id}>
      <div className="account-menu-person">
        <div className="account-menu-identity"><AccountAvatar user={user} size={42} /><div><strong>{user.fullName}</strong><span className="account-menu-email">{user.email}</span></div></div>
        {user.googleLinked === true && <a className="account-menu-google" href="/oauth2/authorization/google"><RefreshCw size={14} aria-hidden="true" />Cập nhật ảnh Google</a>}
        <div className="account-menu-plan"><span>Gói {accountPlanLabel(user.planTier)}</span><Link to="/dashboard/plans" onClick={() => setOpen(false)}>Nâng cấp <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
      </div>
      <nav aria-label="Tài khoản">
        {menuGroups.map((group, index) => <div className="account-menu-group" key={index}>
          {group.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/dashboard'} className={to === '/mau-thiep' ? 'account-menu-create' : undefined} onClick={() => setOpen(false)}><Icon size={19} strokeWidth={1.7} aria-hidden="true" />{label}</NavLink>)}
        </div>)}
      </nav>
      <button type="button" className="account-menu-logout" onClick={() => { setOpen(false); onLogout(); }}><LogOut size={19} strokeWidth={1.7} aria-hidden="true" />Đăng xuất</button>
    </div>}
  </div>;
}
