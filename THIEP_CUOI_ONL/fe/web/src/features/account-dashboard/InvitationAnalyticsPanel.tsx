import { useEffect, useState } from 'react';
import { requestApi } from '../../services/apiClient';
import { canFeature, useAccountPackage } from '../../services/accountPackageService';
import type { DashboardInvitation } from './dashboardData';
interface Analytics {
  viewCount:number;responses:{total:number;attending:number;declined:number;attendees:number};
  guestViews?:{guests:number;opened:number;opens:number};responsesByDay?:{day:string;responses:number}[];
}
export function InvitationAnalyticsPanel({invitations}:{invitations:DashboardInvitation[]}) {
  const account=useAccountPackage(),allowed=canFeature(account.package,'analytics.view.basic'),advanced=canFeature(account.package,'analytics.view.advanced');
  const saved=invitations.filter(item=>item.server?.id),[selected,setSelected]=useState(''),[revision,setRevision]=useState(0);
  const id=saved.find(item=>item.server!.id===selected)?.server?.id||saved[0]?.server?.id;
  const [result,setResult]=useState<{id:string;advanced:boolean;data:Analytics}|null>(null),[error,setError]=useState('');
  useEffect(()=>{if(!allowed||!id)return;const controller=new AbortController();requestApi<Analytics>(`/api/v1/invitations/${encodeURIComponent(id)}/analytics?advanced=${advanced}`,{signal:controller.signal}).then(data=>{if(!controller.signal.aborted){setError('');setResult({id,advanced,data});}}).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được thống kê.')});return()=>controller.abort();},[allowed,advanced,id,revision]);
  if(!allowed||!saved.length)return null;
  const data=result&&result.id===id&&result.advanced===advanced?result.data:null;
  return <section className="dash-panel"><h2>Thống kê thiệp</h2><label className="block mt-3">Chọn thiệp<select className="dash-input block w-full" value={id} onChange={event=>{setError('');setSelected(event.target.value)}}>{saved.map(item=><option key={item.server!.id} value={item.server!.id}>{item.title}</option>)}</select></label>
    {error?<p role="alert">{error} <button type="button" onClick={()=>{setError('');setRevision(v=>v+1)}}>Thử lại</button></p>:!data?<p role="status">Đang tải thống kê…</p>:<>
      <dl className="dash-summary-rows">{[['Lượt xem thiệp',data.viewCount],['Phản hồi tham dự',data.responses.total],['Xác nhận tham dự',data.responses.attending],['Số người tham dự',data.responses.attendees],['Không tham dự',data.responses.declined],...(data.guestViews?[['Khách đã mở link riêng',data.guestViews.opened],['Lượt mở link riêng',data.guestViews.opens]]:[])].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{Number(value).toLocaleString('vi-VN')}</dd></div>)}</dl>
      {advanced&&data.responsesByDay&&<details className="mt-3"><summary>Phản hồi theo ngày</summary>{data.responsesByDay.length?<table className="w-full"><thead><tr><th scope="col">Ngày</th><th scope="col">Phản hồi</th></tr></thead><tbody>{data.responsesByDay.map(row=><tr key={row.day}><td>{row.day}</td><td>{row.responses}</td></tr>)}</tbody></table>:<p>Chưa có phản hồi.</p>}</details>}
    </>}
  </section>;
}
