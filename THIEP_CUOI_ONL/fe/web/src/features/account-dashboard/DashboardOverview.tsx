import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, FileHeart, Globe, Heart, LayoutTemplate, BookOpen } from 'lucide-react';
import type { UserProfile } from '../../services/authService';
import { AccountPackagePanel } from './AccountPackagePanel';
import { InvitationAnalyticsPanel } from './InvitationAnalyticsPanel';
import type { DashboardInvitation } from './dashboardData';
import type { DashboardResponse } from './useDashboardData';

interface Props { user:UserProfile; invitations:DashboardInvitation[]; responses:DashboardResponse[]; loading:boolean; error:string; engagementError:string; onEdit:(item:DashboardInvitation)=>void; editKey:string; query:string }
export function DashboardOverview({invitations,responses,loading,engagementError,onEdit,editKey,query}:Props) {
  const wishes = responses.filter(item=>item.wishMessage?.trim()).length;
  const attending = responses.filter(item=>item.attendanceStatus==='ATTENDING').reduce((sum,item)=>sum+(Number.isFinite(item.attendeeCount)?Math.max(0,item.attendeeCount):0),0);
  const recent = invitations.filter(item=>`${item.title} ${item.couple}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi'))).slice(0,3);
  return <div className="dash-overview-grid">
    <section className="dash-panel dash-recent"><div className="dash-panel-heading"><h2>{query?'Kết quả tìm thiệp':'Thiệp gần đây'}</h2><Link to="/dashboard/invitations">Tất cả thiệp<ChevronRight size={16}/></Link></div>
      {loading&&!invitations.length?<div className="dash-skeleton" role="status" aria-label="Đang tải thiệp"><span/><span/><span/></div>:recent.length?<div className="dash-recent-list">{recent.map(item=><div className="dash-recent-item" key={item.key}>{item.thumbnailUrl?<img src={item.thumbnailUrl} width="62" height="82" alt="" loading="lazy"/>:<span className="dash-thumb-placeholder"><FileHeart size={25}/></span>}<div><strong>{item.title}</strong><span>{item.couple||'Thiệp cưới của bạn'}</span><small>{item.source==='device'?'Nháp trên thiết bị này':item.status==='published'?'Đã xuất bản':'Đã lưu trong tài khoản'}</small></div><button type="button" className="dash-icon-button" disabled={!!editKey} onClick={()=>onEdit(item)} aria-label={`Chỉnh sửa ${item.title}`}><ArrowRight size={19}/></button></div>)}</div>:<div className="dash-welcome-empty"><FileHeart size={30} strokeWidth={1.3}/><h3>{query?'Chưa tìm thấy thiệp phù hợp':'Bắt đầu lời mời của hai bạn'}</h3><p>{query?'Thử tìm bằng tên thiệp hoặc tên cô dâu, chú rể.':'Chọn một thiết kế bạn thích, thêm câu chuyện và gửi đến người thương.'}</p><Link className="dash-button dash-button-secondary" to="/mau-thiep">Khám phá mẫu thiệp<ArrowRight size={16}/></Link></div>}
    </section>
    <section className="dash-panel dash-response-summary"><div className="dash-panel-heading"><h2>Từ những người thương</h2><Heart size={19}/></div><div className="dash-summary-rows">{[{label:'Lời chúc',count:wishes,path:'wishes'},{label:'Phản hồi tham dự',count:responses.length,path:'rsvp'},{label:'Khách xác nhận tham dự',count:attending,path:'rsvp'}].map(item=><Link to={`/dashboard/${item.path}`} key={item.label}><span>{item.label}</span><strong>{loading||engagementError?'—':item.count.toLocaleString('vi-VN')}</strong><ChevronRight size={16}/></Link>)}</div><p className="dash-subtle">{engagementError?'Chưa tải đủ phản hồi. Bạn có thể thử lại trong mục khách mời.':'Tổng hợp từ những thiệp trong tài khoản của bạn.'}</p></section>
    <AccountPackagePanel compact />
    <InvitationAnalyticsPanel invitations={invitations}/>
    <section className="dash-panel dash-plan-promo"><h2>Thêm không gian<br/>cho ngày vui.</h2><p>Xem giới hạn thiệp, hình ảnh và thời gian lưu trữ phù hợp với hai bạn.</p><Link className="dash-button" to="/bang-gia">Xem các gói<ArrowRight size={16}/></Link><div className="dash-promo-line" aria-hidden="true"><FileHeart size={48} strokeWidth={1}/><span>Một lời mời,<br/>nhiều yêu thương.</span></div></section>
    <section className="dash-panel dash-shortcuts"><div className="dash-panel-heading"><h2>Lối tắt</h2></div><div className="dash-shortcut-grid"><Link to="/mau-thiep"><LayoutTemplate size={22}/>Mẫu thiết kế<ArrowRight size={16}/></Link><Link to="/dashboard/favorites"><Heart size={22}/>Mẫu yêu thích<ArrowRight size={16}/></Link><Link to="/dashboard/websites"><Globe size={22}/>Website đã xuất bản<ArrowRight size={16}/></Link><Link to="/huong-dan"><BookOpen size={22}/>Hướng dẫn tạo thiệp<ArrowRight size={16}/></Link></div></section>
  </div>;
}
