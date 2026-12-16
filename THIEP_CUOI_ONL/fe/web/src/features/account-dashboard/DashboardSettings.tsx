import { PublicContacts } from '../../components/common/ContactLinks';
import { TechnicalSupportPanel } from './TechnicalSupportPanel';
import { ArrowRight, BookOpen, CircleHelp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { canFeature, useAccountPackage } from '../../services/accountPackageService';
import type { UserProfile } from '../../services/authService';
import type { DashboardInvitation } from './dashboardData';
import { AccountPackagePanel } from './AccountPackagePanel';

interface Props { view:'plans'|'profile'|'support';user:UserProfile;invitations:DashboardInvitation[];loading?:boolean;error?:string }
export function DashboardSettings({view,user}:Props) {
  const account=useAccountPackage(view==='support');
  if(view==='profile')return <section className="dash-panel" aria-labelledby="dash-profile-title"><div className="dash-panel-heading"><div><h2 id="dash-profile-title">Thông tin tài khoản</h2><p className="dash-subtle">Thông tin bạn đang sử dụng tại Lovea.</p></div></div><dl className="dash-rows"><div><dt className="dash-subtle">Họ và tên</dt><dd>{user.fullName}</dd></div><div><dt className="dash-subtle">Email</dt><dd>{user.email}</dd></div><div><dt className="dash-subtle">Số điện thoại</dt><dd>{user.phoneNumber||'Chưa bổ sung'}</dd></div></dl><Link className="dash-button dash-button-secondary" to="/dashboard/plans">Gói dịch vụ của bạn<ArrowRight size={16}/></Link></section>;
  if(view==='support')return <section className="dash-panel" aria-labelledby="dash-support-title"><div className="dash-panel-heading"><div><h2 id="dash-support-title">Lovea luôn sẵn sàng hỗ trợ</h2><p className="dash-subtle">Tìm hướng dẫn hoặc nhận trợ giúp cho tài khoản của bạn.</p></div><CircleHelp size={22} aria-hidden="true"/></div><div className="dash-rows"><Link className="dash-panel-heading" to="/huong-dan"><BookOpen size={22}/><div><strong>Hướng dẫn sử dụng</strong><p className="dash-subtle">Tạo thiệp, chỉnh sửa nội dung và chia sẻ lời mời.</p></div><ArrowRight size={18}/></Link><Link className="dash-panel-heading" to="/ho-tro"><CircleHelp size={22}/><div><strong>Trung tâm hỗ trợ</strong><p className="dash-subtle">Thông tin liên hệ và giải đáp trước khi lựa chọn.</p></div><ArrowRight size={18}/></Link></div>
    <PublicContacts />
    {account.loading?<p role="status">Đang kiểm tra quyền lợi hỗ trợ…</p>:account.error?<p role="alert">{account.error}<button type="button" onClick={account.reload}>Thử lại</button></p>:canFeature(account.package,'support.ticket.create')?<TechnicalSupportPanel/>:<p className="dash-subtle">Hỗ trợ kỹ thuật theo gói dành cho VIP. Bạn vẫn có thể xem hướng dẫn và liên hệ về tài khoản hoặc thanh toán.</p>}
  </section>;
  return <AccountPackagePanel/>;
}
