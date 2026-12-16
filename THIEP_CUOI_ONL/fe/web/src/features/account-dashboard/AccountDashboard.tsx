import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileHeart, Heart, ArrowRight, BookOpen, Crown, Menu, Plus, Search, RefreshCw } from 'lucide-react';
import type { UserProfile } from '../../services/authService';
import { invitationService } from '../../services/invitationService';
import { useAccountSession } from '../marketing/useAccountSession';
import { LoveaBrand } from '../marketing/LoveaBrand';
import { AccountMenu } from '../account/AccountMenu';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardOverview } from './DashboardOverview';
import { DashboardCollections } from './DashboardCollections';
import { DashboardEngagement } from './DashboardEngagement';
import { DashboardSettings } from './DashboardSettings';
import { InvitationManagementPage } from './InvitationManagementPage';
import { useDashboardData } from './useDashboardData';
import { restoreDashboardInvitation, type DashboardInvitation } from './dashboardData';
import { getStoredToken } from '../../services/apiClient';
import { deleteLoveaPage, getLoveaPageById } from '../lovea-editor/loveaAutosave';
import { readDashboardFavorites, toggleDashboardFavorite } from './dashboardFavorites';
import { dashboardTitles } from './dashboardNavigation';
import { InvitationLibrary } from './InvitationLibrary';
import './dashboard.css';
import { DashboardPartners } from './DashboardPartners';
import './workspace.css';

const descriptions: Record<string,string> = {
  'wedding-profile': 'Thông tin hai bạn, ngày cưới và địa điểm tổ chức.',
  websites: 'Mở và quản lý các trang cưới của bạn.',
  favorites: 'Tìm lại những thiết kế bạn đã lưu.',
  wishes: 'Những lời yêu thương gửi đến ngày vui của hai bạn.',
  rsvp: 'Theo dõi xác nhận của khách để chuẩn bị đón tiếp.',
  plans: 'Xem quyền lợi, thời hạn và lịch sử thanh toán.',
  profile: 'Thông tin bạn dùng để đăng nhập và nhận hỗ trợ.',
  support: 'Tra cứu hướng dẫn hoặc liên hệ với Lovea.',
  views: 'Theo dõi lượt xem và nhu cầu sử dụng của bạn.',
  partners: 'Đăng ký hợp tác cùng Lovea.',
};

function DashboardWorkspace({user,onLogout}:{user:UserProfile;onLogout:()=>Promise<boolean>}) {
  const data=useDashboardData(user.id);
  const navigate=useNavigate();
  const location=useLocation();
  const view=location.pathname.split('/')[2]||'';
  const routeParts=location.pathname.split('/').filter(Boolean);
  const detailKey=view==='invitations'&&routeParts.length===3?(()=>{try{return decodeURIComponent(routeParts[2]);}catch{return '__invalid_invitation_key__';}})():'';
  const detailItem=detailKey?data.invitations.find(item=>item.key===detailKey):undefined;
  const [query,setQuery]=useState('');
  const [favorites,setFavorites]=useState(()=>readDashboardFavorites(user.id));
  const [editKey,setEditKey]=useState('');
  const [actionError,setActionError]=useState('');
  const drawer=useRef<HTMLDialogElement>(null);
  const drawerButton=useRef<HTMLButtonElement>(null);
  const search=useRef<HTMLInputElement>(null);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const key=(event:KeyboardEvent)=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();search.current?.focus();}};
    const storage=()=>setFavorites(readDashboardFavorites(user.id));
    document.addEventListener('keydown',key);window.addEventListener('storage',storage);
    return()=>{document.removeEventListener('keydown',key);window.removeEventListener('storage',storage);};
  },[user.id]);
  useEffect(()=>{
    document.title=`${dashboardTitles[view]||'Tài khoản'} — Lovea`;
    const frame=requestAnimationFrame(()=>title.current?.focus({preventScroll:true}));
    return()=>cancelAnimationFrame(frame);
  },[view]);
  const logout=async()=>{drawer.current?.close();if(await onLogout())navigate('/dang-nhap',{replace:true});};
  const edit=async(item:DashboardInvitation)=>{if(editKey)return;setEditKey(item.key);setActionError('');try{const target=await restoreDashboardInvitation(item);navigate(target);}catch(error){setActionError(error instanceof Error?error.message:'Chưa mở được thiết kế. Vui lòng thử lại.');}finally{setEditKey('');}};
  const removeInvitation=async(item:DashboardInvitation,deferRefresh=false)=>{
    const token=getStoredToken();
    if(!token)throw new Error('Vui lòng đăng nhập lại.');
    if(item.server)await invitationService.deleteInvitation(item.server.id);
    if(token!==getStoredToken())throw new Error('Tài khoản đã thay đổi.');
    if(item.localPage){
      const id=item.localPage.pageId;
      deleteLoveaPage(id);
      if(getLoveaPageById(id))throw new Error('Chưa xóa được bản nháp trên thiết bị.');
    }
    if(!deferRefresh)data.refresh();
  };
  const favorite=(id:string)=>{try{setFavorites(toggleDashboardFavorite(user.id,id));setActionError('');}catch{setActionError('Chưa lưu được mẫu yêu thích. Kiểm tra quyền lưu trữ của trình duyệt rồi thử lại.');}};
  if(!Object.hasOwn(dashboardTitles,view))return <Navigate to="/dashboard" replace/>;
  return <div className="account-dashboard" data-library={!detailKey}>
    <a className="dash-skip" href="#dashboard-main">Đến nội dung chính</a>
    <DashboardSidebar user={user} onLogout={logout} dialogRef={drawer} onClose={()=>drawerButton.current?.focus()}/>
    <div className="dash-workspace">
      <header className="dash-topbar">
        <button type="button" className="dash-icon-button dash-menu-button" aria-label="Mở menu tài khoản" ref={drawerButton} onClick={()=>drawer.current?.showModal()}><Menu size={21}/></button>
        <form className="dash-search" role="search" onSubmit={event=>{event.preventDefault();navigate('/dashboard/invitations');}}><Search size={18} aria-hidden="true"/><label className="dash-sr-only" htmlFor="dashboard-search">Tìm thiệp của bạn</label><input id="dashboard-search" ref={search} placeholder="Tìm thiệp của bạn…" value={query} onChange={event=>setQuery(event.target.value)}/><kbd>Ctrl K</kbd></form>
        <div className="dash-topbar-actions"><Link className="dash-upgrade" to="/dashboard/plans"><Crown size={17}/><span>Gói của bạn</span></Link><Link className="dash-icon-button dash-help" to="/huong-dan" aria-label="Hướng dẫn sử dụng"><BookOpen size={20}/></Link><AccountMenu user={user} onLogout={logout}/></div>
      </header>
      <main id="dashboard-main" className="dash-main">
        {!detailKey && <div className="dash-page-heading">
          <div>
            {view && <div className="inv-eyebrow">Không gian của bạn</div>}
            <h1 ref={title} tabIndex={-1}>{view ? dashboardTitles[view] : `Chào ${user.fullName}`}<span>.</span></h1>
            <p>{!view ? 'Ngày vui của hai bạn, bắt đầu từ một lời mời.' : descriptions[view] || 'Thiết kế, chỉnh sửa và chia sẻ lời mời của bạn.'}</p>
          </div>
          {(!view || ['invitations','websites','wedding-profile','favorites'].includes(view)) &&
            <Link to="/mau-thiep" className="dash-button"><Plus size={17}/>Tạo thiệp mới</Link>}
        </div>}
        {data.error&&<div className="dash-notice" role="alert"><p>{data.error}</p><button type="button" onClick={data.refresh}><RefreshCw size={16}/>Thử lại</button></div>}
        {actionError&&<div className="dash-notice" role="alert"><p>{actionError}</p><button type="button" onClick={()=>setActionError('')}>Đóng</button></div>}
        {detailKey?(detailItem?<InvitationManagementPage key={detailItem.key} item={detailItem} responses={data.responses} responsesLoading={data.loading} responsesError={data.engagementError} onEdit={item=>void edit(item)} onRefresh={data.refresh} onDelete={()=>{data.refresh();navigate('/dashboard/invitations',{replace:true});}}/>:data.loading?<div role="status" className="dash-empty">Đang tải thiệp…</div>:<section className="dash-panel dash-empty"><h2>Không tìm thấy thiệp</h2><p>Thiệp không còn trong tài khoản hiện tại hoặc đã bị xóa.</p><Link className="dash-button dash-button-secondary" to="/dashboard/invitations">Về danh sách thiệp</Link></section>)
          :!view?<DashboardOverview user={user} invitations={data.invitations} responses={data.responses} loading={data.loading} error={data.error} engagementError={data.engagementError} onEdit={item=>void edit(item)} editKey={editKey} query={query}/>
          :view==='invitations'?<InvitationLibrary invitations={data.invitations} onEdit={item=>void edit(item)} onDelete={removeInvitation} refresh={data.refresh} editKey={editKey} query={query} loading={data.loading} error={data.error}/>
          :view==='views'?<section className="dash-panel space-y-4">
            <h2 className="text-xl font-semibold">Lượt xem thiệp của bạn</h2>
            {data.loading ? <p role="status">Đang tải lượt xem…</p> : !data.error &&
              <strong className="block text-3xl">{data.invitations.reduce((total,item)=>total+(item.server?.viewCount||0),0).toLocaleString('vi-VN')} lượt</strong>}
            <p className="dash-subtle">Lovea hiện không giới hạn lượt xem theo gói. Bạn có thể nâng cấp để tăng số thiệp hoặc thời gian sử dụng.</p>
            <Link className="dash-button" to="/bang-gia">Xem bảng giá và chọn gói</Link>
          </section>
          :view==='partners'?<DashboardPartners email={user.email}/>
          :view==='wedding-profile'||view==='websites'||view==='favorites'?<DashboardCollections view={view} invitations={data.invitations} favorites={favorites} onFavorite={favorite} onEdit={item=>void edit(item)} onDelete={removeInvitation} editKey={editKey} query={query} loading={data.loading}/>
          :view==='wishes'||view==='rsvp'?<DashboardEngagement view={view} responses={data.responses} loading={data.loading} error={data.engagementError} onRetry={data.refresh}/>
          :<DashboardSettings view={view as 'plans'|'profile'|'support'} user={user} invitations={data.invitations} loading={data.loading} error={data.error}/>}
        <footer className="dash-footer"><Link to="/">Lovea</Link><span>Mỗi lời mời, một câu chuyện.</span><Link to="/phap-ly?tab=privacy">Bảo mật</Link></footer>
      </main>
      {!detailKey&&<nav className="inv-dock" aria-label="Điều hướng chính">
        <Link to="/dashboard" aria-current={!view?'page':undefined}><LayoutDashboard/>Tổng quan</Link>
        <Link to="/dashboard/invitations" aria-current={view==='invitations'?'page':undefined}><FileHeart/>Thiệp của tôi</Link>
        <Link to="/mau-thiep"><Plus/>Tạo mới</Link>
        <Link to="/dashboard/wishes" aria-current={view==='wishes'?'page':undefined}><Heart/>Lời chúc</Link>
        <button onClick={()=>drawer.current?.showModal()}><Menu/>Thêm</button>
      </nav>}

    </div>
  </div>;
}

export function AccountDashboard() {
  const session=useAccountSession();
  if(session.status==='loading')return <div className="dash-session-gate"><div className="dash-session-panel" role="status"><LoveaBrand/><p>Đang mở không gian của bạn…</p></div></div>;
  if(session.status==='error')return <div className="dash-session-gate"><div className="dash-session-panel"><LoveaBrand/><h1>Chưa kết nối được tài khoản</h1><p>Kiểm tra kết nối và thử lại để mở thiệp của bạn.</p><button type="button" className="dash-button" onClick={session.retry}>Thử lại<RefreshCw size={17}/></button><Link to="/dang-nhap">Về trang đăng nhập<ArrowRight size={16}/></Link></div></div>;
  if(!session.user)return <Navigate to="/dang-nhap" replace/>;
  return <DashboardWorkspace key={session.user.id} user={session.user} onLogout={session.logout}/>;
}
