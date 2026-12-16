import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, FileHeart, Globe, Heart, LayoutTemplate, BookOpen, LifeBuoy, UserRound, Crown, UsersRound, ChevronLeft } from 'lucide-react';
import type { UserProfile } from '../../services/authService';
import { AccountPackagePanel } from './AccountPackagePanel';
import { InvitationAnalyticsPanel } from './InvitationAnalyticsPanel';
import type { DashboardInvitation } from './dashboardData';
import type { DashboardResponse } from './useDashboardData';

interface Props { user:UserProfile; invitations:DashboardInvitation[]; responses:DashboardResponse[]; loading:boolean; error:string; engagementError:string; onEdit:(item:DashboardInvitation)=>void; editKey:string; query:string }
export function DashboardOverview({invitations,responses,loading,error,engagementError,onEdit,editKey,query}:Props) {
  const [slide,setSlide]=useState(0);
  const offers=[
    {title:'Mở thêm hạn mức cho ngày vui',description:'So sánh số thiệp được xuất bản và thời gian lưu trữ.',path:'/bang-gia',label:'Xem các gói'},
    {title:'Chọn thiết kế cho ngày cưới',description:'Xem trước bìa, bố cục và hiệu ứng trước khi tạo thiệp.',path:'/mau-thiep',label:'Khám phá mẫu'},
    {title:'Cần hỗ trợ làm thiệp?',description:'Gửi yêu cầu và theo dõi phản hồi ngay trong tài khoản.',path:'/dashboard/support',label:'Yêu cầu hỗ trợ'}
  ];
  const offer=offers[slide];
  const wishes = responses.filter(item=>item.wishMessage?.trim()).length;
  const attending = responses.filter(item=>item.attendanceStatus==='ATTENDING').reduce((sum,item)=>sum+(Number.isFinite(item.attendeeCount)?Math.max(0,item.attendeeCount):0),0);
  const views=invitations.reduce((sum,item)=>sum+(item.server?.viewCount||0),0);
  const recent = invitations.filter(item=>`${item.title} ${item.couple} ${item.server?.slug||""}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))).slice(0,3);
  return <div className="dash-overview-grid">
    <section className="dash-panel dash-recent"><div className="dash-panel-heading"><h2>{query?'Kết quả tìm thiệp':'Thiệp gần đây'}</h2><Link to="/dashboard/invitations">Tất cả thiệp ({invitations.length})<ChevronRight size={16}/></Link></div>
      {loading&&!invitations.length?<div className="dash-skeleton" role="status" aria-label="Đang tải thiệp"><span/><span/><span/></div>:recent.length?<div className="dash-recent-list">{recent.map(item=>{
        const path='/dashboard/invitations/'+encodeURIComponent(item.key);
        return <article className="home-card" key={item.key}>
          <Link to={path} aria-label={'Xem chi tiết '+item.title}>{item.thumbnailUrl?<img src={item.thumbnailUrl} alt=""/>:<FileHeart size={32}/>}</Link>
          <div>
            <small>{item.source==='device'?'Nháp trên thiết bị này':item.status==='published'?'Công khai':item.status==='expired'?'Hết hạn':'Bản nháp'}</small>
            <h3><Link to={path}>{item.title}</Link></h3>
            <button type="button" disabled={!!editKey} onClick={()=>onEdit(item)} aria-label={'Chỉnh sửa '+item.title}>{editKey===item.key?'Đang mở…':'Chỉnh sửa'} <ArrowRight size={16}/></button>
          </div>
        </article>
      })}</div>:error?null:<div className="dash-welcome-empty"><FileHeart size={30} strokeWidth={1.3}/><h3>{query?'Chưa tìm thấy thiệp phù hợp':'Bắt đầu lời mời của hai bạn'}</h3><p>{query?'Thử tìm bằng tên thiệp hoặc tên cô dâu, chú rể.':'Chọn một thiết kế bạn thích, thêm câu chuyện và gửi đến người thương.'}</p><Link className="dash-button dash-button-secondary" to="/mau-thiep">Khám phá mẫu thiệp<ArrowRight size={16}/></Link></div>}
    </section>
    <section className="dash-panel home-response">
      <h2>Từ những người thương</h2>
      <div>{[
        {label:'Lời chúc',count:wishes,path:'wishes'},
        {label:'Phản hồi tham dự',count:responses.length,path:'rsvp'},
        {label:'Khách tham dự',count:attending,path:'rsvp'},
        {label:'Lượt xem',count:views,path:'views'}
      ].map(item=><Link to={'/dashboard/'+item.path} key={item.label}>
        <span>{item.label}<ChevronRight size={15}/></span>
        <strong>{loading||error||(engagementError&&item.path!=='invitations')?'—':item.count.toLocaleString('vi-VN')}</strong>
      </Link>)}</div>
      {engagementError&&<p className="dash-subtle">Chưa tải đủ phản hồi. Mở mục Phản hồi tham dự để thử lại.</p>}
    </section>
    <AccountPackagePanel compact />
    <InvitationAnalyticsPanel invitations={invitations}/>
    <section className="dash-panel dash-plan-promo inv-discover">
      <div className="inv-promo-controls">Khám phá thêm
        <button aria-label="Mục trước" onClick={()=>setSlide((slide+offers.length-1)%offers.length)}><ChevronLeft size={18}/></button>
        <button aria-label="Mục sau" onClick={()=>setSlide((slide+1)%offers.length)}><ChevronRight size={18}/></button>
      </div>
      <div aria-live="polite"><h2>{offer.title}</h2><p>{offer.description}</p><Link className="dash-button" to={offer.path}>{offer.label}<ArrowRight size={16}/></Link></div>
    </section>
    <section className="dash-panel dash-shortcuts"><div className="dash-panel-heading"><h2>Lối tắt</h2></div><div className="dash-shortcut-grid"><Link to="/mau-thiep"><LayoutTemplate size={22}/>Mẫu thiết kế<ArrowRight size={16}/></Link><Link to="/dashboard/favorites"><Heart size={22}/>Mẫu yêu thích<ArrowRight size={16}/></Link><Link to="/dashboard/websites"><Globe size={22}/>Website đã xuất bản<ArrowRight size={16}/></Link><Link to="/huong-dan"><BookOpen size={22}/>Hướng dẫn tạo thiệp<ArrowRight size={16}/></Link>
      <Link to="/dashboard/support"><LifeBuoy size={22}/>Yêu cầu hỗ trợ<ArrowRight size={16}/></Link>
      <Link to="/dashboard/profile"><UserRound size={22}/>Thông tin tài khoản<ArrowRight size={16}/></Link>
      <Link to="/dashboard/plans"><Crown size={22}/>Gói dịch vụ<ArrowRight size={16}/></Link>
      <Link to="/dashboard/rsvp"><UsersRound size={22}/>Phản hồi tham dự<ArrowRight size={16}/></Link></div></section>
  </div>;
}
