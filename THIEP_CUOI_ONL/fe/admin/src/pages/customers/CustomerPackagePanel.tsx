import { useEffect, useState } from 'react';
import { adminRequest } from '../../features/auth/adminAuthApi';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatDateTime } from '../../utils/formatters';

interface PackageDetails {
  name: string; status: string; expiresAt?: string | null;
  usage: { invitations: number; maxInvitations: number };
  history: { id: string; plan_code: string; status: string; activated_at?: string; expires_at?: string; legacy_terms: boolean }[];
}
export function CustomerPackagePanel({ userId }: { userId: string }) {
  const { adjustPackage, pending } = useAdminStore();
  const [data,setData]=useState<PackageDetails|null>(null),[error,setError]=useState(''),[revision,setRevision]=useState(0);
  const [action,setAction]=useState('EXTEND'),[value,setValue]=useState(1),[reason,setReason]=useState(''),[confirmed,setConfirmed]=useState(false);
  useEffect(()=>{const controller=new AbortController();setData(null);setError('');adminRequest<PackageDetails>(`/api/v1/admin/packages/${encodeURIComponent(userId)}`,{signal:controller.signal}).then(result=>{if(!controller.signal.aborted)setData(result)}).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được gói.');});return()=>controller.abort();},[userId,revision]);
  return <section className="glass-panel p-5 sm:p-6 space-y-4">
    <h2 className="text-lg font-semibold">Thời hạn và lịch sử quyền sử dụng</h2>
    {error&&<p role="alert">{error} <button type="button" onClick={()=>setRevision(v=>v+1)}>Thử lại</button></p>}
    {!data&&!error&&<p role="status">Đang tải quyền lợi đã cấp…</p>}
    {data&&<><p>{data.name} · {data.status} · {data.usage.invitations}/{data.usage.maxInvitations} thiệp xuất bản</p><p>{data.expiresAt?`Hết hạn: ${formatDateTime(data.expiresAt)}`:'Không có ngày hết hạn đã ghi nhận'}</p>
      <form className="space-y-3" onSubmit={async event=>{event.preventDefault();if(!confirmed)return;const ok=await adjustPackage(userId,{action,reason,confirmed:true,...(action==='EXTEND'?{years:value}:action==='QUOTA'?{maxInvitations:value}:{})});if(ok){setConfirmed(false);setReason('');setRevision(v=>v+1)}}}>
        <label className="block text-sm">Thao tác<select className="glass-input block w-full mt-2 px-3 py-2" value={action} onChange={e=>{setAction(e.target.value);setConfirmed(false)}}><option value="EXTEND">Gia hạn Basic theo năm</option><option value="QUOTA">Điều chỉnh số thiệp</option><option value="SUSPEND">Tạm ngừng quyền sử dụng</option><option value="RESUME">Khôi phục quyền sử dụng</option><option value="REVOKE">Thu hồi quyền sử dụng</option></select></label>
        {['EXTEND','QUOTA'].includes(action)&&<label className="block text-sm">{action==='EXTEND'?'Số năm gia hạn':'Số thiệp tối đa'}<input type="number" min={1} max={action==='EXTEND'?20:10000} step={1} required value={value} onChange={e=>setValue(Number(e.target.value))} className="glass-input block w-full mt-2 px-3 py-2"/></label>}
        <label className="block text-sm">Lý do<input required minLength={5} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} className="glass-input block w-full mt-2 px-3 py-2"/></label>
        <label className="block text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Tôi xác nhận thao tác {action} cho khách hàng này. Không tạo chứng từ thanh toán.</label>
        <button disabled={!confirmed||reason.trim().length<5||pending} className="glass-btn-primary px-3 py-2">Lưu điều chỉnh</button>
      </form>
      <ul className="space-y-3">{data.history.map(item=><li key={item.id} className="glass-border-t pt-3 text-sm">{item.plan_code} · {item.status}{item.legacy_terms?' · Điều khoản lịch sử':''}<p>{item.activated_at?formatDateTime(item.activated_at):'Chưa ghi nhận kích hoạt'} → {item.expires_at?formatDateTime(item.expires_at):'Không có ngày kết thúc'}</p></li>)}</ul>
    </>}
  </section>;
}
