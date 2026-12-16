import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { AdminPlan } from '../../types/admin';
import { PLAN_FEATURES } from '../../data/planFeatures';

export function PlanDetailPage() {
  const {id}=useParams<{id:string}>();const {state,updatePlan}=useAdminStore();
  const plan=state.plans.find(value=>value.code===id?.toUpperCase());
  const [draft,setDraft]=useState<AdminPlan|undefined>(plan?structuredClone(plan):undefined),[reason,setReason]=useState(''),[confirm,setConfirm]=useState(false),[error,setError]=useState('');
  useEffect(()=>{setDraft(plan?structuredClone(plan):undefined);setConfirm(false)},[plan]);
  if(!plan||!draft)return <div className="glass-panel p-8"><h1>Không tìm thấy gói dịch vụ</h1><Link to="/admin/plans">Quay lại</Link></div>;
  if(plan.code==='PREMIUM')return <div className="glass-panel p-8"><h1>Điều kiện giao dịch cũ</h1><p>Premium không còn mở bán. Không sửa hoặc chuyển đổi quyền lợi đã mua qua biểu mẫu gói mới.</p><Link to="/admin/plans">Quay lại</Link></div>;
  const patch=(value:Partial<AdminPlan>)=>{setDraft(previous=>previous?{...previous,...value}:previous);setConfirm(false)};
  const features:Record<string,boolean>={ 'media.music.external':draft.code==='VIP', ...(Array.isArray(draft.features)?{}:draft.features) };
  const storage=draft.durationUnit==='UNLIMITED'?'Không giới hạn':`${draft.durationValue??0} ${draft.durationUnit==='HOURS'?'giờ':'năm'}`;
  const save=async()=>{setError('');if(!reason.trim()){setError('Nhập lý do thay đổi.');return;}if(!Number.isSafeInteger(draft.priceVnd)||draft.priceVnd<0){setError('Giá phải là số nguyên không âm.');return;}if(await updatePlan(draft.code,{...draft,storageDuration:storage,features:Object.fromEntries(Object.keys(PLAN_FEATURES).map(key=>[key,features[key]===true])),reason})){setReason('');setConfirm(false)}};
  return <div className="space-y-6"><div className="flex items-center gap-3"><Link to="/admin/plans" className="glass-btn-secondary p-2" aria-label="Quay lại danh sách gói"><ArrowLeft size={18}/></Link><h1 className="text-2xl font-bold">Gói {draft.name}</h1></div><p className="text-sm">Thay đổi tạo phiên bản thương mại mới cho giao dịch tương lai. Quyền lợi đã mua được giữ theo snapshot.</p>
    <section className="glass-panel p-5 space-y-5"><h2 className="text-lg font-semibold">Nội dung công khai</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <label className="text-sm">Tên hiển thị<input required maxLength={80} value={draft.name} onChange={event=>patch({name:event.target.value})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm">Giá bán (VND)<input type="number" min={0} step={1} value={draft.priceVnd} onChange={event=>patch({priceVnd:Number(event.target.value)})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm md:col-span-2">Mô tả<input maxLength={400} value={draft.subtitle} onChange={event=>patch({subtitle:event.target.value})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm">Thứ tự hiển thị<input type="number" min={0} value={draft.displayOrder??0} onChange={event=>patch({displayOrder:Number(event.target.value)})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm">Nhãn nút lựa chọn<input maxLength={100} value={draft.cta||''} onChange={event=>patch({cta:event.target.value})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm"><input type="checkbox" checked={draft.active!==false} onChange={event=>patch({active:event.target.checked})}/> Đang mở bán</label>
      <label className="text-sm"><input type="checkbox" checked={draft.recommended===true} onChange={event=>patch({recommended:event.target.checked})}/> Khuyên dùng</label>
      <label className="text-sm md:col-span-2">Quyền lợi chính (mỗi dòng một mục)<textarea rows={7} value={(draft.publicFeatures||(Array.isArray(draft.features)?draft.features:[])).join('\n')} onChange={event=>patch({publicFeatures:event.target.value.split('\n').filter(value=>value.trim())})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
    </div></section>
    <section className="glass-panel p-5 space-y-5"><h2 className="text-lg font-semibold">Hạn mức và thời hạn</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <label className="text-sm">Số thiệp được xuất bản tối đa<input type="number" min={1} max={1000} value={draft.maxInvitations} onChange={event=>patch({maxInvitations:Number(event.target.value)})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm">Khách mời mỗi thiệp (trống = không giới hạn)<input type="number" min={1} value={draft.maxGuests??''} onChange={event=>patch({maxGuests:event.target.value===''?null:Number(event.target.value)})} className="glass-input block w-full mt-2 px-3 py-2"/></label>
      <label className="text-sm">Đơn vị thời hạn<select value={draft.durationUnit||'HOURS'} onChange={event=>patch({durationUnit:event.target.value as AdminPlan['durationUnit'],durationValue:event.target.value==='UNLIMITED'?null:draft.durationValue||1})} className="glass-input block w-full mt-2 px-3 py-2"><option value="HOURS">Giờ từ lần xuất bản đầu tiên (Free)</option><option value="CALENDAR_YEARS">Năm lịch từ khi kích hoạt</option><option value="UNLIMITED">Không có hạn tự động</option></select></label>
      {draft.durationUnit!=='UNLIMITED'&&<label className="text-sm">Số đơn vị<input type="number" min={1} max={10000} value={draft.durationValue??1} onChange={event=>patch({durationValue:Number(event.target.value)})} className="glass-input block w-full mt-2 px-3 py-2"/></label>}
      <label className="text-sm"><input type="checkbox" checked={draft.removeWatermark===true} onChange={event=>patch({removeWatermark:event.target.checked})}/> Không hiển thị logo Lovea</label>
    </div></section>
    <section className="glass-panel p-5 space-y-4"><h2 className="text-lg font-semibold">Quyền tính năng đã được hỗ trợ</h2><p className="text-sm">Chỉ bật các quyền có sẵn dưới đây. Nội dung quảng bá không tự tạo thêm quyền hoặc tính năng.</p><div className="grid grid-cols-1 md:grid-cols-2 gap-3">{Object.entries(PLAN_FEATURES).map(([key,label])=><label key={key} className="text-sm"><input type="checkbox" disabled={key==='media.music.external'&&draft.code!=='VIP'} checked={features[key]===true} onChange={event=>patch({features:{...features,[key]:event.target.checked}})}/> {label}</label>)}</div></section>
    <section className="glass-panel p-5 space-y-4"><label className="block text-sm">Lý do thay đổi<input required maxLength={500} value={reason} onChange={event=>{setReason(event.target.value);setConfirm(false)}} className="glass-input block w-full mt-2 px-3 py-2"/></label>{error&&<p role="alert">{error}</p>}{confirm?<div className="space-y-3"><p>Xác nhận áp dụng cấu hình mới cho giao dịch tương lai? Các giao dịch trước đây không bị sửa.</p><button type="button" className="glass-btn-primary px-4 py-2" onClick={()=>void save()}>Xác nhận & lưu phiên bản mới</button><button type="button" className="glass-btn-secondary ml-3 px-4 py-2" onClick={()=>setConfirm(false)}>Kiểm tra lại</button></div>:<button type="button" className="glass-btn-primary inline-flex gap-2 px-4 py-2" disabled={!reason.trim()} onClick={()=>setConfirm(true)}><Save size={17}/>Lưu thay đổi</button>}</section>
  </div>;
}
