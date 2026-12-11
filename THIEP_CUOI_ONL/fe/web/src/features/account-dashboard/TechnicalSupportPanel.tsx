import { useEffect, useState } from 'react';
import { requestApi } from '../../services/apiClient';
interface Ticket {id:string;subject:string;status:string;created_at:string}
export function TechnicalSupportPanel() {
  const [subject,setSubject]=useState(''),[message,setMessage]=useState(''),[tickets,setTickets]=useState<Ticket[]>([]),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0);
  useEffect(()=>{const controller=new AbortController();requestApi<Ticket[]>('/api/v1/account/support-tickets',{signal:controller.signal}).then(value=>{if(!controller.signal.aborted)setTickets(value)}).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được yêu cầu hỗ trợ.')});return()=>controller.abort();},[revision]);
  return <section className="mt-6" aria-labelledby="technical-support-heading"><h3 id="technical-support-heading">Hỗ trợ kỹ thuật</h3><p className="dash-subtle">Mô tả vấn đề và thiệp cần hỗ trợ để Lovea kiểm tra.</p>
    <form className="space-y-3 mt-3" onSubmit={async event=>{event.preventDefault();if(busy)return;setBusy(true);setError('');setNotice('');try{await requestApi('/api/v1/account/support-tickets',{method:'POST',body:JSON.stringify({subject,message})});setSubject('');setMessage('');setNotice('Đã gửi yêu cầu hỗ trợ.');setRevision(v=>v+1)}catch(failure){setError(failure instanceof Error?failure.message:'Chưa gửi được yêu cầu.')}finally{setBusy(false)}}}>
      <label className="block">Tiêu đề<input className="dash-input block w-full" required maxLength={180} value={subject} onChange={e=>setSubject(e.target.value)} disabled={busy}/></label>
      <label className="block">Nội dung<textarea className="dash-input block w-full" required maxLength={6000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} disabled={busy}/></label>
      <button className="dash-button" disabled={busy||!subject.trim()||!message.trim()}>{busy?'Đang gửi…':'Gửi yêu cầu hỗ trợ'}</button>
    </form>{error&&<p role="alert">{error} <button type="button" onClick={()=>{setError('');setRevision(v=>v+1)}}>Thử lại</button></p>}{notice&&<p role="status">{notice}</p>}
    <ul className="billing-order-list">{tickets.map(ticket=><li key={ticket.id}><strong>{ticket.subject}</strong><p>{({OPEN:'Đã nhận',IN_PROGRESS:'Đang xử lý',RESOLVED:'Đã giải quyết'} as Record<string,string>)[ticket.status]||'Đang kiểm tra'} · {new Date(ticket.created_at).toLocaleString('vi-VN')}</p></li>)}</ul>
  </section>;
}
