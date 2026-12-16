import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getStoredToken } from '../../services/apiClient';
import { canFeature, useAccountPackage } from '../../services/accountPackageService';
import { TechnicalSupportPanel } from './TechnicalSupportPanel';
import { billingService, orderStatusLabel, type CustomerOrder } from '../../services/billingService';
import { formatVnd } from '../marketing/loveaMarketingData';
import '../../styles/lovea-billing.css';

const date=(value?:string|null)=>value?new Date(value).toLocaleString('vi-VN'):'Chưa bắt đầu';
export function AccountPackagePanel({compact=false}:{compact?:boolean}) {
  const account=useAccountPackage();
  const [orders,setOrders]=useState<CustomerOrder[]>([]),[historyError,setHistoryError]=useState(''),[revision,setRevision]=useState(0);
  const requestKey=JSON.stringify([compact,revision,account.package?.planCode]);
  const [completed,setCompleted]=useState('');
  const loading=!compact && completed!==requestKey;
  useEffect(()=>{if(compact)return;let active=true;const token=getStoredToken(),controller=new AbortController();billingService.history(controller.signal).then(value=>{if(active&&token===getStoredToken()){setHistoryError('');setOrders(value)}}).catch(error=>{if(active)setHistoryError(error instanceof Error?error.message:'Chưa tải được lịch sử thanh toán.');}).finally(()=>{if(active)setCompleted(requestKey)});return()=>{active=false;controller.abort()};},[compact,requestKey]);
  const value=account.package;
  const expired=value?.status==='EXPIRED';
  const blocked=value&&['SUSPENDED','REVOKED','LEGACY_REVIEW_REQUIRED'].includes(value.status);
  return <section className="dash-panel" aria-labelledby={compact?'dash-usage-title':'dash-plan-title'}>
    <div className="dash-panel-heading"><div><h2 id={compact?'dash-usage-title':'dash-plan-title'}>{compact?'Hạn mức & gói':'Gói dịch vụ của bạn'}</h2><p className="dash-subtle">Quyền lợi và thời hạn hiện tại trong tài khoản.</p></div><Link className="dash-button dash-button-secondary" to={compact?'/dashboard/plans':'/bang-gia'}>{compact?'Quản lý dịch vụ':'So sánh các gói'}<ArrowRight size={16}/></Link></div>
    {account.loading&&!value?<p role="status">Đang tải quyền lợi…</p>:account.error?<p role="alert">{account.error} <button type="button" className="dash-button dash-button-secondary" onClick={account.reload}>Thử lại</button></p>:value?<>
      <div className="dash-panel-heading"><h3>{value.legacyTerms?'Quyền lợi đã mua':`Gói ${value.name}`}</h3><span className="billing-package-status">{expired?'Đã hết hạn':blocked?'Cần kiểm tra':value.firstPublishedAt||value.planCode!=='FREE'?'Đang hoạt động':'Sẵn sàng xuất bản'}</span></div>
      <dl className="dash-stats-grid"><div><dt className="dash-subtle">Thiệp đang xuất bản</dt><dd><strong>{value.usage.invitations}</strong> / {value.usage.maxInvitations}</dd><progress style={{accentColor:'#790c24'}} max={Math.max(1,value.usage.maxInvitations)} value={Math.min(value.usage.invitations,value.usage.maxInvitations)} aria-label="Số thiệp đang xuất bản so với hạn mức"/></div><div><dt className="dash-subtle">Lượt xuất bản còn lại</dt><dd><strong>{value.usage.remainingInvitations}</strong></dd></div><div><dt className="dash-subtle">Khách mời mỗi thiệp</dt><dd><strong>{value.limits.maxGuests==null?'Không giới hạn':value.limits.maxGuests}</strong></dd></div></dl>
      <p className="dash-subtle">Bạn có thể tạo và chỉnh sửa bản nháp mà không trừ hạn mức. Gói chỉ tính thiệp đang xuất bản.</p>
      <dl className="dash-rows"><div><dt className="dash-subtle">Thời hạn sử dụng</dt><dd>{value.expiresAt?`Đến ${date(value.expiresAt)}`:value.planCode==='VIP'?'Không có hạn tự động trong thời gian Lovea duy trì dịch vụ':value.planCode==='FREE'&&!value.firstPublishedAt?'Bắt đầu 72 giờ từ lần xuất bản đầu tiên':'Theo quyền lợi đã mua'}</dd></div>{!compact&&<div><dt className="dash-subtle">Ngày kích hoạt</dt><dd>{date(value.activatedAt)}</dd></div>}</dl>
      {expired?<div className="billing-notice"><p>Đường dẫn công khai đang tạm ngừng. Nội dung thiệp và khách mời được giữ nguyên. Liên hệ hỗ trợ để xem phương án gia hạn phù hợp.</p><Link to="/ho-tro">Liên hệ Lovea</Link></div>:blocked?<p className="billing-notice">Quyền lợi cần được kiểm tra. Dữ liệu của bạn vẫn được giữ nguyên. <Link to="/ho-tro">Liên hệ hỗ trợ</Link></p>:value.usage.remainingInvitations===0?<p className="billing-notice">Bạn đã dùng hết lượt xuất bản của gói. Bản nháp vẫn tạo và chỉnh sửa được. Ngừng xuất bản thiệp không dùng hoặc <Link to={`/bang-gia?plan=${value.planCode==='BASIC'?'VIP':'BASIC'}`}>nâng cấp gói</Link> để xuất bản thêm.</p>:value.planCode!=='VIP'&&!value.legacyTerms?<Link className="dash-button" to={`/bang-gia?plan=${value.planCode==='BASIC'?'VIP':'BASIC'}`}>{value.planCode==='BASIC'?'Nâng cấp VIP':'Xem lựa chọn nâng cấp'}<ArrowRight size={16}/></Link>:null}
      {value.legacyTerms&&<p className="dash-subtle">Điều kiện của giao dịch đã mua được giữ nguyên. Không tự chuyển đổi hoặc giảm quyền lợi của bạn.</p>}
    </>:<p>Chưa có thông tin quyền lợi. Vui lòng thử lại.</p>}
    {!compact&&<><h3 className="mt-6">Lịch sử thanh toán</h3>{loading?<p role="status">Đang tải lịch sử thanh toán…</p>:historyError?<p role="alert">{historyError} <button type="button" className="dash-button dash-button-secondary" onClick={()=>setRevision(value=>value+1)}>Thử lại</button></p>:!orders.length?<p className="dash-subtle">Chưa có giao dịch thanh toán.</p>:<ul className="billing-order-list">{orders.map(order=><li key={order.id}><div className="dash-panel-heading"><strong>{order.planCode==='VIP'?'VIP':order.planCode==='BASIC'?'Basic':order.planCode==='FREE'?'Free':'Gói đã mua'} · {formatVnd(order.amountVnd)}</strong><span className="billing-package-status">{orderStatusLabel(order.paymentStatus)}</span></div><p className="dash-subtle">{date(order.createdAt)}</p><Link to={`/thanh-toan?order=${encodeURIComponent(order.id)}`}>{order.paymentStatus==='PENDING'?'Mở thông tin thanh toán':'Xem chi tiết giao dịch'}<ArrowRight size={14}/></Link></li>)}</ul>}</>}
    {!compact&&canFeature(value,'support.ticket.create')&&<TechnicalSupportPanel/>}
  </section>;
}
