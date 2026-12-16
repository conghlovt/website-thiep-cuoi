import { useEffect, useState } from 'react';
import { usePublicSiteUrl } from '../../services/usePublicSiteUrl';
import { Link } from 'react-router-dom';
import { guestService, invitationGuestUrl, type GuestImportPreview, type GuestInput, type InvitationGuest } from '../../services/guestService';
import { canFeature, useAccountPackage } from '../../services/accountPackageService';
import { downloadGuestWorkbook, readGuestFile } from './guestExcel';
import type { LoveaPageRecord } from './loveaTypes';
import './editor-guests.css';

const focusConfirmation = (node: HTMLDivElement | null) => { node?.focus(); };
const empty:GuestInput={guestName:'',salutation:'Bạn',groupName:''};
export function EditorGuestsPanel({page,onSave}:{page:LoveaPageRecord;onSave:()=>void}) {
  return <GuestManager key={page.backendId} id={page.backendId ?? undefined}
    slug={page.publishedSettings?.customSlug || page.settings.customSlug}
    canShare={!!page.backendId && !!page.serverPublishedRevision && page.settings.status==='published'}
    onSave={onSave} />;
}

export function GuestManager({id,slug,canShare,onSave}:{id?:string;slug:string;canShare:boolean;onSave:()=>void}) {
  const publicSiteUrl = usePublicSiteUrl();
  const rights=useAccountPackage();const personal=canFeature(rights.package,'guest.link.personal');
  const canImport=canFeature(rights.package,'guest.import.excel'),canExport=canFeature(rights.package,'guest.export.excel');
  const [guests,setGuests]=useState<InvitationGuest[]>([]),[index,setIndex]=useState(0),[total,setTotal]=useState(0),[reload,setReload]=useState(0);
  const [input,setInput]=useState<GuestInput>(empty),[edit,setEdit]=useState<string|null>(null);
  const [error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  const [rows,setRows]=useState<GuestInput[]>([]),[preview,setPreview]=useState<GuestImportPreview|null>(null);
  const [confirm,setConfirm]=useState<{guest:InvitationGuest;action:'remove'|'revoke'|'regenerate'}|null>(null);
  const [completed,setCompleted]=useState<{id:string;index:number;reload:number;error:string}>();
  const loading=!!id && (completed?.id!==id || completed.index!==index || completed.reload!==reload);
  const loadError=loading ? '' : completed?.error;
  useEffect(()=>{
    if(!id)return;
    const abort=new AbortController();
    guestService.page(id,index,abort.signal).then(result=>{
      if(abort.signal.aborted)return;
      if(index>0 && !result.items.length){setIndex(Math.max(0,Math.ceil(result.total/100)-1));return}
      setGuests(result.items);
      setTotal(result.total);
      setCompleted({id,index,reload,error:''});
    }).catch(()=>{
      if(!abort.signal.aborted)setCompleted({id,index,reload,error:'Chưa tải được khách mời.'});
    });
    return ()=>abort.abort();
  },[id,index,reload]);
  const work=async(action:()=>Promise<void>)=>{if(busy)return;setBusy(true);setError('');setNotice('');try{await action();setReload(n=>n+1);rights.reload()}catch(e){setError(e instanceof Error?e.message:'Chưa thực hiện được thao tác.')}finally{setBusy(false)}};
  const url=(guest:InvitationGuest)=>personal&&guest.inviteToken?invitationGuestUrl(slug,guest.inviteToken,publicSiteUrl("/")):publicSiteUrl(`/thiep/${encodeURIComponent(slug)}`);
  const exportFile=async(withLinks:boolean)=>{
    if(!id||!canExport||withLinks&&!personal)return;
    await work(async()=>{
      const all:InvitationGuest[]=[];let pageIndex=0;
      let totalGuests: number;
      do {
        const result=await guestService.exportPage(id,pageIndex++);
        if(!result.items.length) break;
        all.push(...result.items);
        totalGuests=result.total;
      } while(all.length<totalGuests);
      let links=new Map<string,string>();
      if(withLinks){for(let start=0;start<all.length;start+=500){const active=all.slice(start,start+500).filter(g=>!g.linkRevokedAt);if(!active.length)continue;const response=await guestService.bulkLinks(id,active.map(g=>g.id));for(const g of response)if(g.inviteToken)links.set(g.id,invitationGuestUrl(slug,g.inviteToken,publicSiteUrl("/")));}}
      await downloadGuestWorkbook(['Tên khách mời','Xưng hô','Trạng thái gửi',...(withLinks?['Đường dẫn']:[])],all.map(g=>[g.guestName,g.salutation,g.isSent?'Đã gửi':'Chưa gửi',...(withLinks?[links.get(g.id)||'Đã thu hồi']:[])]),withLinks?'lovea-link-khach-moi.xlsx':'lovea-khach-moi.xlsx');setNotice(`Đã xuất ${all.length} khách mời. Tệp không tự gửi tin nhắn.`);
    });
  };
  return <section className="editor-guided-panel editor-guests-panel" aria-labelledby="editor-guests-heading">
    <h2 id="editor-guests-heading">Quản lý khách mời</h2><p>{personal?'Link riêng có thể cá nhân hóa lời mời theo tên khách.':'Chuẩn bị danh sách và chia sẻ đường dẫn chung của thiệp.'}</p>
    {rights.loading&&<p role="status">Đang tải quyền lợi…</p>}{rights.error&&<p role="alert">{rights.error}<button onClick={rights.reload}>Thử lại</button></p>}
    {!id?<div className="editor-guests-guidance"><p>Lưu thiệp vào tài khoản trước khi quản lý khách mời.</p><button onClick={onSave}>Lưu vào tài khoản</button></div>:<>
      <p>{total.toLocaleString('vi-VN')} khách mời{rights.package?.limits.maxGuests!=null?` / ${rights.package.limits.maxGuests}`:''}</p>
      <form onSubmit={e=>{e.preventDefault();void work(async()=>{if(edit)await guestService.update(id,edit,input);else await guestService.create(id,input);setInput(empty);setEdit(null);setNotice('Đã lưu khách mời.');})}}>
        <label>Tên khách mời<input id="guest-name-input" required maxLength={150} value={input.guestName} disabled={busy} onChange={e=>setInput({...input,guestName:e.target.value})}/></label>
        <label>Xưng hô<input maxLength={80} value={input.salutation} disabled={busy} onChange={e=>setInput({...input,salutation:e.target.value})}/></label>
        <button disabled={busy||!input.guestName.trim()}>{edit?'Lưu thay đổi':'Thêm khách mời'}</button>{edit&&<button type="button" onClick={()=>{setEdit(null);setInput(empty)}}>Hủy sửa</button>}
      </form>
      {canImport&&<div className="editor-guests-import"><h3>Nhập danh sách Excel</h3><p>Tệp .xlsx hoặc CSV UTF-8, tối đa 500 khách và 2 MB mỗi lần nhập.</p>
        <button disabled={busy} onClick={()=>void downloadGuestWorkbook(['guestName','salutation'],[['Nguyễn Văn An','Anh']],'lovea-mau-khach-moi.xlsx')}>Tải tệp mẫu</button>
        <label>Chọn tệp<input type="file" accept=".xlsx,.csv" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';setPreview(null);setRows([]);if(file)void work(async()=>{const values=await readGuestFile(file);const check=await guestService.previewImport(id,values);setRows(values);setPreview(check)})}}/></label>
        {preview&&<><p>{preview.validCount} dòng hợp lệ, {preview.duplicateCount} dòng trùng.</p><ul>{preview.rows.filter(r=>r.errors.length).map(r=><li key={r.rowNumber}>Dòng {r.rowNumber}: {r.errors.join(', ')}</li>)}</ul><button disabled={busy||!preview.validCount||preview.rows.some(r=>r.errors.length)} onClick={()=>void work(async()=>{const result=await guestService.importGuests(id,rows);setNotice(`Đã nhập ${result.created.length} khách mời.`);setPreview(null);setRows([])})}>Xác nhận nhập</button><button onClick={()=>setPreview(null)}>Hủy</button></>}
      </div>}
      {!personal&&<p>Link riêng theo từng khách mời dành cho VIP. Hiện tại bạn có thể gửi link chung của thiệp. <Link to="/bang-gia">Xem gói VIP</Link></p>}
      {!canImport&&<p>Nhập/xuất Excel có trong Basic và VIP. <Link to="/bang-gia">Xem quyền lợi</Link></p>}
      {canExport&&<div className="editor-native-actions"><button disabled={busy} onClick={()=>void exportFile(false)}>Xuất danh sách Excel</button>{personal&&canShare&&<button disabled={busy} onClick={()=>void exportFile(true)}>Xuất link hàng loạt</button>}</div>}
      {loading?<p role="status">Đang tải khách mời…</p>:loadError?<p role="alert">{loadError} <button onClick={()=>setReload(n=>n+1)}>Tải lại</button></p>:!guests.length?<p>Chưa có khách mời trên trang này.</p>:<ul className="editor-guest-list">{guests.map(g=><li key={g.id}><div><strong>{g.salutation} {g.guestName}</strong><span>{g.isSent?'Đã gửi':'Chưa gửi'}{personal&&g.openCount!=null?` · ${g.openCount} lượt mở`:''}</span></div>
        <div className="editor-guest-actions"><button disabled={busy} onClick={()=>{setEdit(g.id);setInput({guestName:g.guestName,salutation:g.salutation,groupName:g.groupName??''});document.getElementById('guest-name-input')?.focus()}}>Sửa</button><button disabled={busy} onClick={()=>void work(async()=>{await guestService.setSent(id,g.id,!g.isSent)})}>{g.isSent?'Đánh dấu chưa gửi':'Đánh dấu đã gửi'}</button>
          {canShare&&!!slug&&!rights.loading&&!rights.error&&(!personal||(!g.linkRevokedAt&&!!g.inviteToken))&&<button disabled={busy} onClick={()=>void work(async()=>{await navigator.clipboard.writeText(url(g));setNotice(personal?'Đã sao chép link riêng.':'Đã sao chép đường dẫn chung.');})}>Sao chép link</button>}
          {personal&&<button disabled={busy} onClick={()=>setConfirm({guest:g,action:g.linkRevokedAt?'regenerate':'revoke'})}>{g.linkRevokedAt?'Cấp link mới':'Thu hồi link'}</button>}
          <button disabled={busy} onClick={()=>setConfirm({guest:g,action:'remove'})}>Xóa</button></div></li>)}</ul>}
      <nav aria-label="Trang khách mời"><button disabled={busy||loading||index===0} onClick={()=>{setConfirm(null);setIndex(n=>n-1)}}>Trang trước</button><span>Trang {index+1}</span><button disabled={busy||loading||(index+1)*100>=total} onClick={()=>{setConfirm(null);setIndex(n=>n+1)}}>Trang sau</button></nav>
      {confirm&&<div className="editor-guest-confirm" role="group" tabIndex={-1} ref={focusConfirmation} key={confirm.guest.id+confirm.action} aria-label="Xác nhận thay đổi khách mời"><strong>{confirm.guest.guestName}</strong><p>{confirm.action==='remove'?'Xóa khách mời này? Thao tác không thể hoàn tác.':'Link cũ sẽ ngừng hoạt động. Phản hồi đã có vẫn được giữ nguyên.'}</p><button disabled={busy} onClick={()=>void work(async()=>{if(confirm.action==='remove')await guestService.remove(id,confirm.guest.id);else await guestService[confirm.action](id,confirm.guest.id);if(edit===confirm.guest.id){setEdit(null);setInput(empty)}setConfirm(null)})}>Xác nhận</button><button disabled={busy} onClick={()=>setConfirm(null)}>Giữ lại</button></div>}
    </>}{error&&<p role="alert" className="editor-media-error">{error}</p>}{notice&&<p role="status">{notice}</p>}
  </section>;
}
