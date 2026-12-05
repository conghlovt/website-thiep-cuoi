import { useState, type FormEvent } from 'react';
import { ShieldCheck, KeyRound, Laptop, LogOut } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatDateTime } from '../../utils/formatters';
import { SubNavTabs } from '../../components/layout/SubNavTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';

const SETTINGS_TABS = [
  { to: '/admin/settings/general', label: 'Thương hiệu & Chung' },
  { to: '/admin/settings/payments', label: 'Kênh thanh toán' },
  { to: '/admin/settings/security', label: 'Bảo mật chủ sở hữu' },
];

export function SettingsSecurityPage() {
  const { state, updateSecuritySettings, revokeSession, notify } = useAdminStore();
  const sec = state.settings.security;

  const [ownerName, setOwnerName] = useState(sec.ownerName);
  const [ownerEmail, setOwnerEmail] = useState(sec.ownerEmail);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    updateSecuritySettings({ ownerName, ownerEmail }, 'Cập nhật thông tin tài khoản chủ sở hữu');
  };

  const handlePasswordChange = (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setPwError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('Mật khẩu mới phải từ 8 ký tự trở lên.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('Mật khẩu xác nhận chưa trùng khớp.');
      return;
    }
    setPwError('');
    updateSecuritySettings(
      { lastPasswordChange: new Date().toISOString() },
      'Đổi mật khẩu đăng nhập chủ sở hữu'
    );
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    notify('Đã cập nhật mật khẩu an toàn');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-bold leading-tight">Bảo mật tài khoản chủ sở hữu</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
            Quản lý xác thực 2 lớp (2FA), mật khẩu, thiết bị đang đăng nhập và nhật ký thao tác nhạy cảm.
          </p>
        </div>

        <SubNavTabs items={SETTINGS_TABS} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile + 2FA + Password */}
        <section className="lg:col-span-6 glass-panel p-5 sm:p-6 space-y-6">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <h2 className="text-lg font-semibold">Thông tin chủ sở hữu</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Tên hiển thị</label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="glass-input w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Email đăng nhập</label>
                <input
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  className="glass-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <button type="submit" className="glass-btn-secondary px-4 py-2 text-sm cursor-pointer">
              Cập nhật hồ sơ
            </button>
          </form>

          <div className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--lg-hairline)' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" style={{ color: sec.twoFactorEnabled ? 'var(--lg-success)' : 'var(--lg-warning)' }} />
                <h2 className="text-lg font-semibold">Xác thực 2 lớp (2FA)</h2>
              </div>
              <StatusBadge
                label={sec.twoFactorEnabled ? 'Đang bật' : 'Chưa bật'}
                tone={sec.twoFactorEnabled ? 'success' : 'warning'}
              />
            </div>
            <p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
              Yêu cầu mã OTP từ ứng dụng Authenticator khi đăng nhập từ thiết bị lạ hoặc xác nhận hoàn tiền. Còn{' '}
              <strong className="tabular-nums">{sec.recoveryCodesRemaining}</strong> mã dự phòng.
            </p>
            <button
              type="button"
              onClick={() =>
                updateSecuritySettings(
                  { twoFactorEnabled: !sec.twoFactorEnabled },
                  !sec.twoFactorEnabled ? 'Bật xác thực 2 lớp (2FA)' : 'Tạm tắt xác thực 2 lớp (2FA)'
                )
              }
              className="glass-btn-secondary px-4 py-2 text-sm cursor-pointer"
            >
              {sec.twoFactorEnabled ? 'Tạm tắt 2FA' : 'Bật bảo vệ 2FA'}
            </button>
          </div>

          <form onSubmit={handlePasswordChange} className="pt-5 border-t space-y-4" style={{ borderColor: 'var(--lg-hairline)' }}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold inline-flex items-center gap-2">
                <KeyRound className="h-4 w-4" />
                Đổi mật khẩu quản trị
              </h2>
              <span className="text-xs tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
                Đổi gần nhất: {formatDateTime(sec.lastPasswordChange)}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Nhập mật khẩu hiện tại"
                  className="glass-input w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    className="glass-input w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="glass-input w-full px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {pwError ? (
              <p className="text-xs font-medium" style={{ color: 'var(--lg-danger)' }}>
                {pwError}
              </p>
            ) : null}

            <button type="submit" className="glass-btn-primary px-4 py-2 text-sm cursor-pointer">
              Cập nhật mật khẩu
            </button>
          </form>
        </section>

        {/* Active Sessions & Audit Log */}
        <section className="lg:col-span-6 glass-panel p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-3">Phiên đăng nhập đang hoạt động</h2>
            <div className="glass-divide">
              {sec.sessions.map((session) => (
                <div key={session.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <Laptop className="h-4 w-4 shrink-0 mt-1" style={{ color: 'var(--lg-ink-muted)' }} />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{session.device}</div>
                      <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                        {session.location} · {session.lastActive}
                      </div>
                    </div>
                  </div>
                  {session.isCurrent ? (
                    <StatusBadge label="Phiên hiện tại" tone="success" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => revokeSession(session.id)}
                      className="glass-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs cursor-pointer shrink-0"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Thu hồi
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t" style={{ borderColor: 'var(--lg-hairline)' }}>
            <h2 className="text-lg font-semibold mb-3">Nhật ký thao tác bảo mật</h2>
            <div className="glass-divide">
              {sec.auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
                  <div>
                    <div className="font-medium">{log.action}</div>
                    <div className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                      {log.actor} · IP {log.ip}
                    </div>
                  </div>
                  <div className="text-xs tabular-nums shrink-0" style={{ color: 'var(--lg-ink-muted)' }}>
                    {formatDateTime(log.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
