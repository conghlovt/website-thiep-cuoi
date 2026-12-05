import { ArrowRight, BookOpen, CircleHelp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPricingPlans } from '../../services/catalogService';
import type { UserProfile } from '../../services/authService';
import type { DashboardInvitation } from './dashboardData';

interface Props {
  view: 'plans' | 'profile' | 'support';
  user: UserProfile;
  invitations: DashboardInvitation[];
  loading?: boolean;
  error?: string;
}

const number = (value: number) => value.toLocaleString('vi-VN');

export function DashboardSettings({ view, user, invitations, loading = false, error = '' }: Props) {
  const plan = getPricingPlans().find(item => item.code === String(user.planTier ?? '').toUpperCase());
  const accountInvitations = invitations.filter(item => item.source === 'account');
  const viewCountsKnown = accountInvitations.every(item => typeof item.server?.viewCount === 'number' && Number.isFinite(item.server.viewCount) && item.server.viewCount >= 0);
  const views = accountInvitations.reduce((sum, item) => sum + (item.server?.viewCount ?? 0), 0);
  const usageAvailable = !loading && !error;

  if (view === 'profile') return <section className="dash-panel" aria-labelledby="dash-profile-title">
    <div className="dash-panel-heading"><div><h2 id="dash-profile-title">Thông tin tài khoản</h2><p className="dash-subtle">Thông tin bạn đang sử dụng tại Lovea.</p></div></div>
    <dl className="dash-rows">
      <div><dt className="dash-subtle">Họ và tên</dt><dd>{user.fullName}</dd></div>
      <div><dt className="dash-subtle">Email</dt><dd>{user.email}</dd></div>
      <div><dt className="dash-subtle">Số điện thoại</dt><dd>{user.phoneNumber || 'Chưa bổ sung'}</dd></div>
      <div><dt className="dash-subtle">Gói hiện tại</dt><dd>{plan?.name ?? user.planTier}</dd></div>
    </dl>
    <p className="dash-subtle">Nếu cần hỗ trợ về tài khoản, hãy liên hệ Lovea.</p><Link className="dash-button dash-button-secondary" to="/ho-tro">Hỗ trợ tài khoản<ArrowRight size={16} aria-hidden="true" /></Link>
  </section>;

  if (view === 'support') return <section className="dash-panel" aria-labelledby="dash-support-title">
    <div className="dash-panel-heading"><div><h2 id="dash-support-title">Lovea luôn sẵn sàng hỗ trợ</h2><p className="dash-subtle">Tìm hướng dẫn hoặc nhận trợ giúp để hoàn thiện thiệp cưới.</p></div><CircleHelp size={22} aria-hidden="true" /></div>
    <div className="dash-rows">
      <Link className="dash-panel-heading" to="/huong-dan"><BookOpen size={22} aria-hidden="true" /><div><strong>Hướng dẫn sử dụng</strong><p className="dash-subtle">Tạo thiệp, chỉnh sửa nội dung và chia sẻ lời mời.</p></div><ArrowRight size={18} aria-hidden="true" /></Link>
      <Link className="dash-panel-heading" to="/ho-tro"><CircleHelp size={22} aria-hidden="true" /><div><strong>Trung tâm hỗ trợ</strong><p className="dash-subtle">Xem câu hỏi thường gặp và cách liên hệ Lovea.</p></div><ArrowRight size={18} aria-hidden="true" /></Link>
    </div>
  </section>;

  return <section className="dash-panel" aria-labelledby="dash-plan-title">
    <div className="dash-panel-heading"><div><h2 id="dash-plan-title">Gói dịch vụ của bạn</h2><p className="dash-subtle">Xem hạn mức và chọn gói phù hợp với ngày vui.</p></div><Link className="dash-button dash-button-secondary" to="/bang-gia">So sánh các gói<ArrowRight size={16} aria-hidden="true" /></Link></div>
    {plan ? <>
      <div className="dash-panel-heading"><h3>{plan.name}</h3><span className="dash-status">Gói hiện tại</span></div>
      <dl className="dash-stats-grid" aria-busy={loading}>
        <div><dt className="dash-subtle">Thiệp trong tài khoản</dt><dd><strong>{usageAvailable ? number(accountInvitations.length) : '—'}</strong> / {number(plan.maxInvitations)}</dd>{usageAvailable && <progress value={Math.min(accountInvitations.length, plan.maxInvitations)} max={Math.max(1, plan.maxInvitations)} aria-label="Số thiệp trong tài khoản so với hạn mức gói" />}</div>
        <div><dt className="dash-subtle">Ảnh tối đa mỗi thiệp</dt><dd><strong>{number(plan.maxPhotos)}</strong> ảnh</dd></div>
        <div><dt className="dash-subtle">Lượt xem đã ghi nhận</dt><dd><strong>{usageAvailable && viewCountsKnown ? number(views) : '—'}</strong> / {number(plan.maxViews)}</dd></div>
      </dl>
      {loading && <p className="dash-subtle" role="status">Đang tải mức sử dụng trong tài khoản…</p>}
      {error && <p className="dash-subtle" role="status">Chưa tải được mức sử dụng trong tài khoản. Hạn mức gói vẫn được hiển thị ở trên.</p>}
      <dl className="dash-rows"><div><dt className="dash-subtle">Thời gian lưu trữ theo gói</dt><dd>{plan.storageDuration}</dd></div></dl>
      <p className="dash-subtle">Bản nháp chỉ lưu trên thiết bị được quản lý riêng với thiệp trong tài khoản.</p>
    </> : <div className="dash-empty"><h3>Chưa xác định được thông tin gói</h3><p>Gói trong tài khoản: {user.planTier || 'Chưa có thông tin'}. Bạn có thể xem các gói hoặc liên hệ hỗ trợ.</p><Link className="dash-button dash-button-secondary" to="/ho-tro">Liên hệ hỗ trợ</Link></div>}
  </section>;
}
