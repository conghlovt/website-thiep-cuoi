import { useEffect, useState } from 'react';
import { adminRequest } from '../../features/auth/adminAuthApi';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatDateTime } from '../../utils/formatters';
interface Ticket { id:string; user_id:string; full_name:string; subject:string; body:string; status:string; created_at:string }
export function SupportTicketQueue() {
  const {updateSupportTicket,pending}=useAdminStore();
  const [tickets,setTickets]=useState<Ticket[]>([]),[error,setError]=useState(''),[revision,setRevision]=useState(0),[loading,setLoading]=useState(true);
  const [selected,setSelected]=useState(''),[status,setStatus]=useState('IN_PROGRESS'),[reason,setReason]=useState('');
  useEffect(()=>{const controller=new AbortController();setLoading(true);setError('');adminRequest<Ticket[]>('/api/v1/admin/packages/support-tickets',{signal:controller.signal}).then(value=>{if(!controller.signal.aborted)setTickets(value)}).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được yêu cầu.')}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});return()=>controller.abort();},[revision]);
  return <section className="glass-panel p-5 space-y-4"><h2 className="text-xl font-semibold">Yêu cầu hỗ trợ kỹ thuật VIP</h2><button className="glass-btn-secondary px-3 py-2" type="button" onClick={()=>setRevision(v=>v+1)}>Tải lại yêu cầu</button>
    {loading&&<p role="status">Đang tải…</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&!tickets.length&&<p>Chưa có yêu cầu hỗ trợ.</p>}
    <ul className="space-y-4">{tickets.map(ticket=><li key={ticket.id} className="glass-border-t pt-4"><h3 className="font-semibold">{ticket.subject}</h3><p className="text-sm">{ticket.full_name} · {ticket.status} · {formatDateTime(ticket.created_at)}</p><p className="whitespace-pre-wrap break-words mt-2">{ticket.body}</p><button type="button" className="glass-btn-secondary px-3 py-2 mt-2" onClick={()=>{setSelected(ticket.id);setReason('')}}>Cập nhật trạng thái</button>
      {selected===ticket.id&&<form className="space-y-3 mt-3" onSubmit={async event=>{event.preventDefault();if(await updateSupportTicket(ticket.id,{status,reason})){setSelected('');setRevision(v=>v+1)}}}><label className="block text-sm">Trạng thái<select value={status} onChange={e=>setStatus(e.target.value)} className="glass-input block w-full mt-2 px-3 py-2"><option value="OPEN">Mới nhận</option><option value="IN_PROGRESS">Đang xử lý</option><option value="RESOLVED">Đã giải quyết</option></select></label><label className="block text-sm">Lý do cập nhật<input required minLength={5} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} className="glass-input block w-full mt-2 px-3 py-2"/></label><button disabled={pending||reason.trim().length<5} className="glass-btn-primary px-3 py-2">Lưu trạng thái</button></form>}
    </li>)}</ul>{tickets.length===200&&<p>Đang hiển thị 200 yêu cầu gần nhất.</p>}
  </section>;
}
