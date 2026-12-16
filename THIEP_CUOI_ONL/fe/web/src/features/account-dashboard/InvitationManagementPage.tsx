import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, FileHeart, Link2, MessageCircle, Pencil, QrCode, Send, Settings, UsersRound } from 'lucide-react';
import { invitationService } from '../../services/invitationService';
import { GuestManager } from '../lovea-editor/EditorGuestsPanel';
import { usePublicSiteUrl } from '../../services/usePublicSiteUrl';
import { generateQrSvgDataUrl } from '../../utils/qrCode';
import { cloneLoveaPage, deleteLoveaPage } from '../lovea-editor/loveaAutosave';
import { AccountPackagePanel } from './AccountPackagePanel';
import type { DashboardInvitation } from './dashboardData';
import type { DashboardResponse } from './useDashboardData';

type Tab = 'share' | 'guests' | 'responses' | 'settings';
interface Props { item: DashboardInvitation; responses: DashboardResponse[]; responsesLoading: boolean; responsesError: string; onEdit: (item: DashboardInvitation) => void; onRefresh: () => void; onDelete: () => void }
const tabs: { id: Tab; label: string; icon: typeof Link2 }[] = [
  { id: 'share', label: 'Chia sẻ', icon: Link2 }, { id: 'guests', label: 'Khách mời', icon: UsersRound },
  { id: 'responses', label: 'Phản hồi', icon: MessageCircle }, { id: 'settings', label: 'Cài đặt', icon: Settings },
];
const statusLabel = (item: DashboardInvitation) => item.status === 'published' ? 'Công khai' : item.status === 'expired' ? 'Hết hạn' : 'Bản nháp';

export function InvitationManagementPage({ item, responses, responsesLoading, responsesError, onEdit, onRefresh, onDelete }: Props) {
  const publicSiteUrl = usePublicSiteUrl();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: Tab = tabs.some(value => value.id === rawTab) ? rawTab as Tab : 'share';
  const server = item.server;
  const publicUrl = item.status==='published' && server?.isPublished && server.slug ? publicSiteUrl(`/thiep/${encodeURIComponent(server.slug)}`) : null;
  const canGenerateQr = !!publicUrl && new TextEncoder().encode(publicUrl).length <= 271;
  const qr = useMemo(() => canGenerateQr && publicUrl ? generateQrSvgDataUrl(publicUrl) : '', [canGenerateQr, publicUrl]);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [message,setMessage]=useState('');
  const [qrOpen, setQrOpen] = useState(false);
  const ownResponses = responses.filter(response => response.invitationId === server?.id);
  const wishes = ownResponses.filter(response => !!response.wishMessage?.trim());
  const rsvps = ownResponses.filter(response => response.responseKind !== 'WISH' && response.attendanceStatus !== 'NONE');
  const people = rsvps.filter(response => response.attendanceStatus === 'ATTENDING').reduce((sum, response) => sum + Math.max(0, Number(response.attendeeCount) || 0), 0);

  useEffect(() => {
    document.title = `${item.title} — Quản lý thiệp — Lovea`;
  }, [item.key, item.title]);

  const copy = async (value: string, label = 'Đã sao chép đường dẫn.') => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setNotice(label); window.setTimeout(() => setCopied(false), 2200); }
    catch { setNotice('Trình duyệt chưa cho phép sao chép. Hãy chọn và sao chép đường dẫn thủ công.'); }
  };
  const mutate = async (action: () => Promise<unknown>, success: string) => {
    if (busy) return;
    setBusy(true); setNotice('');
    try { await action(); setNotice(success); onRefresh(); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Thao tác chưa hoàn tất. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  };
  const share = async (text = '') => {
    if (!publicUrl) return;
    setNotice('');
    if (navigator.share) {
      try { await navigator.share({title:item.title,text,url:publicUrl}); return; }
      catch (error) { if (error instanceof Error && error.name === 'AbortError') return; }
    }
    await copy(text ? text + '\n' + publicUrl : publicUrl, text ? 'Đã sao chép lời nhắn và đường dẫn.' : undefined);
  };
  const tabTo = (value: Tab) => { const next = new URLSearchParams(params); if (value === 'share') next.delete('tab'); else next.set('tab', value); setParams(next); };

  return <section className="dash-invitation-management" aria-labelledby="invitation-management-title">
    <Link className="dash-detail-back" to="/dashboard/invitations"><ArrowLeft size={17}/>Thiệp của tôi</Link>
    <div className="dash-detail-heading"><div><p className="dash-detail-eyebrow">Quản lý thiệp</p><h1 id="invitation-management-title">{item.title}<span>.</span></h1><p>Gửi lời mời, theo dõi phản hồi và chăm chút từng chi tiết.</p></div><div className="dash-detail-actions"><button type="button" className="dash-button dash-button-secondary" disabled={!publicUrl} onClick={() => publicUrl && window.open(publicUrl, '_blank', 'noopener,noreferrer')}><ExternalLink size={16}/>Xem thiệp</button><button type="button" className="dash-button dash-button-secondary" disabled={!publicUrl} onClick={() => void share()}><Send size={16}/>Chia sẻ</button><button type="button" className="dash-button" onClick={() => onEdit(item)}><Pencil size={16}/>Chỉnh sửa</button></div></div>
    <div className="dash-detail-meta"><span className={`dash-status dash-status-${item.status}`}>{statusLabel(item)}</span><span><FileHeart size={15}/>{server ? `${server.viewCount.toLocaleString('vi-VN')} lượt xem` : 'Chỉ lưu trên thiết bị'}</span><span><MessageCircle size={15}/>{responsesLoading ? '…' : `${wishes.length} lời chúc`}</span>{server?.updatedAt&&<time dateTime={server.updatedAt}>Cập nhật {new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short'}).format(new Date(server.updatedAt))}</time>}</div>
    <div className="dash-detail-tabs" role="tablist" aria-label="Quản lý thiệp">{tabs.map(value=>{const Icon=value.icon;return <button type="button" role="tab" id={`invitation-tab-${value.id}`} aria-selected={tab===value.id} aria-controls="invitation-tab-panel" key={value.id} tabIndex={value.id===tab?0:-1} onKeyDown={event=>{
      const index=tabs.indexOf(value);
      const next=({Home:0,End:tabs.length-1,ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length} as Record<string,number>)[event.key];
      if(typeof next!=='number')return;
      event.preventDefault();
      tabTo(tabs[next].id);
      document.getElementById('invitation-tab-'+tabs[next].id)?.focus();
    }} onClick={()=>tabTo(value.id)}><Icon size={17}/>{value.label}</button>})}</div>
    <div id="invitation-tab-panel" role="tabpanel" aria-labelledby={`invitation-tab-${tab}`} className="dash-detail-tab-panel">
      {notice&&<p className="dash-detail-notice" role="status">{notice}</p>}
      {tab==='share'&&<div className="dash-share-layout"><section className="dash-panel dash-share-preview"><div className="dash-panel-heading"><div><h2>Thông tin chia sẻ</h2><p className="dash-subtle">Xem cách thiệp hiển thị trước khi gửi cho khách mời.</p></div>{publicUrl&&<a className="dash-text-link" href={publicUrl} target="_blank" rel="noopener noreferrer">Mở thiệp<ExternalLink size={15}/></a>}</div><div className="dash-public-preview">{publicUrl?<iframe title={`Bản xem trước ${item.title}`} src={publicUrl} loading="lazy"/>:item.thumbnailUrl?<img src={item.thumbnailUrl} alt={`Ảnh bìa ${item.title}`}/>:<div className="dash-empty"><FileHeart size={30}/><p>Thiệp nháp chưa có bản xem công khai.</p></div>}</div><h3 className="dash-preview-title">{item.title}</h3><p className="dash-subtle">{item.couple||'Chưa điền tên hai bạn'}</p></section><section className="dash-panel dash-share-actions"><h2>Gửi thiệp đến người thương</h2><p className="dash-subtle">Sao chép đường dẫn hoặc gửi kèm lời nhắn riêng.</p>{publicUrl?<><div className="dash-share-url"><Link2 size={17}/><span>{publicUrl}</span><button type="button" aria-label="Sao chép đường dẫn thiệp" onClick={()=>void copy(publicUrl)}>{copied?<Check size={18}/>:<Copy size={18}/>}</button></div><label className="dash-field">Lời nhắn (không bắt buộc)<textarea rows={3} maxLength={1000} value={message} onChange={event=>setMessage(event.target.value)}/></label><div className="dash-share-buttons"><button type="button" className="dash-button" onClick={()=>void copy(publicUrl)}><Copy size={16}/>Sao chép đường dẫn</button><button type="button" className="dash-button dash-button-secondary" onClick={()=>void share(message.trim())}><Send size={16}/>Gửi kèm lời nhắn</button></div><div className="dash-qr-card"><div><QrCode size={21}/><div><strong>Mã QR của thiệp</strong><span>Tải về để in lên thiệp</span></div></div><button type="button" className="dash-button dash-button-secondary" disabled={!canGenerateQr} onClick={()=>setQrOpen(true)}>{canGenerateQr ? "Xem mã QR" : "Link quá dài để tạo mã QR"}<ArrowRight size={15}/></button></div><div className="dash-share-note"><UsersRound size={19}/><span>Muốn thiệp hiển thị đúng tên khách mời? Mở mục Khách mời để tạo link riêng.</span><button type="button" onClick={()=>tabTo('guests')}>Quản lý khách mời</button></div></>:<div className="dash-empty"><FileHeart size={28}/><h3>Thiệp chưa được xuất bản</h3><p>Chỉnh sửa và xuất bản thiệp để tạo đường dẫn chia sẻ, mã QR và bản xem công khai.</p><button type="button" className="dash-button" onClick={()=>onEdit(item)}><Pencil size={16}/>Mở trình chỉnh sửa</button></div>}</section></div>}
      {tab==='guests'&&<div className="dash-panel dash-guest-manager">
        {server ? <GuestManager id={server.id} slug={server.slug || ''} canShare={!!publicUrl} onSave={()=>onEdit(item)}/>
          : <div className="dash-empty"><p>Khách mời chỉ khả dụng sau khi lưu thiệp lên tài khoản.</p><button type="button" className="dash-button" onClick={()=>onEdit(item)}>Mở trình chỉnh sửa</button></div>}
      </div>}
      {tab==='responses'&&<section className="dash-panel" aria-busy={responsesLoading}><div className="dash-panel-heading"><div><h2>Thống kê tương tác</h2><p className="dash-subtle">Phản hồi và lời chúc của thiệp này.</p></div></div>{!server?<div className="dash-empty"><p>Phản hồi được đồng bộ khi thiệp đã lưu trong tài khoản.</p></div>:responsesLoading?<p role="status" className="dash-empty">Đang tải phản hồi…</p>:responsesError?<div className="dash-empty" role="alert"><p>{responsesError}</p><button className="dash-button dash-button-secondary" type="button" onClick={onRefresh}>Thử lại</button></div>:<><div className="dash-stats-grid dash-detail-stats"><div><dt>Lượt xem</dt><dd>{server.viewCount.toLocaleString('vi-VN')}</dd></div><div><dt>Lời chúc</dt><dd>{wishes.length.toLocaleString('vi-VN')}</dd></div><div><dt>Khách xác nhận</dt><dd>{people.toLocaleString('vi-VN')}</dd></div><div><dt>Phản hồi tham dự</dt><dd>{rsvps.length.toLocaleString('vi-VN')}</dd></div></div><div className="dash-response-columns"><section><h3>Lời chúc</h3>{wishes.length?wishes.map(value=><article key={value.id}><strong>{value.respondentName||'Khách mời'}</strong><time>{new Date(value.createdAt).toLocaleDateString('vi-VN')}</time><p>{value.wishMessage}</p></article>):<p className="dash-subtle">Chưa có lời chúc.</p>}</section><section><h3>Xác nhận tham dự</h3>{rsvps.length?rsvps.map(value=><article key={value.id}><strong>{value.respondentName||'Khách mời'}</strong><span>{value.attendanceStatus==='ATTENDING'?'Sẽ tham dự':'Không tham dự'} · {value.attendeeCount||0} người</span></article>):<p className="dash-subtle">Chưa có phản hồi tham dự.</p>}</section></div></>}</section>}
      {tab==='settings'&&<div className="dash-settings-layout"><section className="dash-panel"><h2>Quyền truy cập</h2><p className="dash-subtle">Chọn khi nào khách mời có thể xem thiệp.</p><div className="dash-setting-row"><div><strong>{server?.isPublished?'Công khai thiệp':'Bản nháp'}</strong><span>{server?.isPublished?'Khách có thể mở đường dẫn thiệp.':'Thiệp chưa có đường dẫn công khai.'}</span></div>{server?.isPublished?<button type="button" className="dash-button dash-button-secondary" disabled={busy} onClick={()=>void mutate(()=>invitationService.unpublishInvitation(server.id,server.draftRevision),'Đã chuyển thiệp về bản nháp.')}>Ngừng công khai</button>:<button type="button" className="dash-button" onClick={()=>onEdit(item)}><Pencil size={15}/>Mở trình chỉnh sửa để xuất bản</button>}</div>{!server&&<p className="dash-detail-note">Bản nháp này chỉ lưu trên thiết bị hiện tại.</p>}</section><AccountPackagePanel compact/><section className="dash-panel"><h2>Bản sao thiệp</h2><p className="dash-subtle">Tạo một bản nháp độc lập từ thiết kế hiện tại.</p><button type="button" className="dash-button dash-button-secondary" disabled={!item.localPage||busy} onClick={()=>{const copyPage=item.localPage&&cloneLoveaPage(item.localPage.pageId);if(copyPage){setNotice('Đã tạo bản sao nháp trên thiết bị.');onRefresh();}else setNotice('Hãy mở thiệp trong trình chỉnh sửa để lưu bản nháp trên thiết bị trước khi nhân bản.')}}><Copy size={16}/>Nhân bản thiệp</button></section>{server&&<section className="dash-panel dash-danger-zone"><h2>Xóa thiệp</h2><p className="dash-subtle">Thao tác này không thể hoàn tác.</p><button type="button" className="dash-button dash-button-danger" disabled={busy} onClick={()=>{if(window.confirm(`Xóa thiệp “${item.title}”? Thao tác này không thể hoàn tác.`))void mutate(async()=>{await invitationService.deleteInvitation(server.id);if(item.localPage)deleteLoveaPage(item.localPage.pageId);onDelete();},'Đã xóa thiệp.')}}>Xóa thiệp</button></section>}</div>}
    </div>
    {qrOpen&&publicUrl&&qr&&<dialog className="dash-qr-backdrop" aria-labelledby="dash-qr-title" ref={node=>{if(node&&!node.open)node.showModal()}} onCancel={()=>setQrOpen(false)} onClick={event=>{if(event.target===event.currentTarget)setQrOpen(false);}}><section className="dash-qr-dialog"><button type="button" className="dash-qr-close" onClick={()=>setQrOpen(false)} aria-label="Đóng mã QR">×</button><h2 id="dash-qr-title">Mã QR của thiệp</h2><p>{item.title}</p><img src={qr} alt={`Mã QR dẫn đến ${publicUrl}`}/><button type="button" className="dash-button" onClick={()=>{const a=document.createElement('a');a.href=qr;a.download='ma-qr-thiep.svg';a.click();}}>Tải mã QR SVG</button></section></dialog>}
  </section>;
}
