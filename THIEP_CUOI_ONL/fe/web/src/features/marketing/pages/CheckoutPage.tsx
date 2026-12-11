import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Copy, RefreshCw } from 'lucide-react';
import { billingService, clearSelectedPlan, orderStatusLabel, rememberPlan, type CustomerOrder, type UpgradeQuote } from '../../../services/billingService';
import { refreshAccountPackage } from '../../../services/accountPackageService';
import { useAccountSession, notifyAccountSession } from '../useAccountSession';
import { formatVnd } from '../loveaMarketingData';
import { usePublicMetadata } from '../usePublicMetadata';
import '../../../styles/lovea-billing.css';

export function CheckoutPage() {
  usePublicMetadata('Thanh toán dịch vụ Lovea','/thanh-toan','Xác nhận gói và thanh toán chuyển khoản an toàn.');
  const {user,status}=useAccountSession();
  const [params,setParams]=useSearchParams();const navigate=useNavigate();
  const plan=params.get('plan')||'',orderId=params.get('order')||'';
  const [quote,setQuote]=useState<UpgradeQuote|null>(null),[order,setOrder]=useState<CustomerOrder|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const [retry,setRetry]=useState(0),[pollStopped,setPollStopped]=useState(false);
  const activated=useRef<string|null>(null),creating=useRef(false);
  const validPlan=['BASIC','VIP'].includes(plan),validOrder=/^[0-9a-f-]{36}$/i.test(orderId);
  useEffect(()=>{if(validPlan)rememberPlan(plan);},[plan,validPlan]);
  useEffect(()=>{
    if(!user)return;let active=true;const controller=new AbortController();setError('');setBusy(true);setOrder(null);setQuote(null);
    const operation=validOrder?billingService.order(orderId,controller.signal):validPlan?billingService.quote(plan):Promise.reject(new Error('Chọn một gói dịch vụ hoặc mở đơn trong lịch sử thanh toán.'));
    operation.then(value=>{if(!active)return;if('paymentStatus'in value)setOrder(value);else setQuote(value);}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:'Chưa tải được thông tin thanh toán.');}).finally(()=>{if(active)setBusy(false)});
    return()=>{active=false;controller.abort()};
  },[user?.id,orderId,plan,validOrder,validPlan,retry]);
  useEffect(()=>{
    if(!order||order.paymentStatus!=='PENDING')return;let alive=true,count=0;const controller=new AbortController();let timer:ReturnType<typeof setTimeout>;
    const stop=()=>{if(alive)setPollStopped(true)};
    const poll=async()=>{
      if(!alive)return;if(count>=60||(order.expiresAt&&Date.parse(order.expiresAt)<=Date.now())){stop();return;}
      if(!document.hidden){count++;try{const value=await billingService.order(order.id,controller.signal);if(!alive)return;setOrder(value);if(value.paymentStatus!=='PENDING')return;}catch(reason){if(alive)setError(reason instanceof Error?reason.message:'Chưa kiểm tra được thanh toán.');}}
      if(alive)timer=setTimeout(poll,10_000);
    };
    setPollStopped(false);timer=setTimeout(poll,5_000);
    return()=>{alive=false;clearTimeout(timer);controller.abort()};
  },[order?.id,order?.paymentStatus,order?.expiresAt]);
  useEffect(()=>{if(order?.paymentStatus==='PAID'&&activated.current!==order.id){activated.current=order.id;clearSelectedPlan();refreshAccountPackage();notifyAccountSession();}},[order?.id,order?.paymentStatus]);
  const create=async()=>{
    if(!quote||busy||creating.current)return;creating.current=true;setBusy(true);setError('');
    try{const value=await billingService.checkout(quote.planCode);setOrder(value);setQuote(null);setParams({order:value.id},{replace:true});}
    catch(reason){setError(reason instanceof Error?reason.message:'Chưa tạo được đơn. Vui lòng thử lại.');}finally{creating.current=false;setBusy(false);}
  };
  if(status==='loading')return <div className="lovea-container billing-checkout" role="status">Đang kiểm tra tài khoản…</div>;
  if(!user)return <section className="lovea-container billing-checkout"><h1>Đăng nhập để tiếp tục thanh toán</h1><p>Gói bạn đã chọn được giữ lại. Chỉ tài khoản sở hữu đơn mới xem được thông tin thanh toán.</p><Link className="lovea-button" to="/dang-nhap">Đăng nhập<ArrowRight size={16}/></Link></section>;
  return <section className="lovea-container billing-checkout" aria-labelledby="billing-checkout-title"><Link to="/bang-gia">Bảng giá Lovea</Link><h1 id="billing-checkout-title">{order?'Thông tin thanh toán':'Xác nhận lựa chọn của bạn'}</h1>
    {busy&&!order&&!quote&&<p role="status">Đang tải thông tin từ máy chủ…</p>}
    {error&&<p role="alert" className="billing-notice">{error} <button type="button" onClick={()=>setRetry(value=>value+1)}>Thử lại</button></p>}
    {quote&&<div className="billing-checkout-paper"><h2>Gói {quote.planCode==='VIP'?'VIP':'Basic'}</h2><p>{quote.orderType==='UPGRADE'?'Nâng cấp quyền lợi, giữ nguyên thiệp và đường dẫn.':'Thanh toán một lần, không tự động gia hạn.'}</p><dl className="billing-payment-details"><div><dt>Số tiền thanh toán</dt><dd>{formatVnd(quote.amountVnd)}</dd></div></dl><p>Số tiền do máy chủ tính theo gói hiện tại. Quyền lợi chỉ thay đổi sau khi giao dịch được xác minh.</p><button type="button" className="lovea-button" disabled={busy} onClick={()=>void create()}>{busy?'Đang tạo đơn…':'Xác nhận & tạo mã thanh toán'}<ArrowRight size={16}/></button></div>}
    {order&&<div className="billing-checkout-paper"><h2>{orderStatusLabel(order.paymentStatus)}</h2><p>Gói {order.planCode==='VIP'?'VIP':order.planCode==='BASIC'?'Basic':order.planCode==='FREE'?'Free':'đã mua'}</p>
      {order.paymentStatus==='PAID'?<div className="billing-paid" role="status"><CheckCircle2 size={34} aria-hidden="true"/><p>Thanh toán đã được xác minh. Quyền lợi của bạn đã được cập nhật.</p><Link className="lovea-button" to="/dashboard/plans">Xem quyền lợi<ArrowRight size={16}/></Link></div>:<>
        {order.paymentStatus==='PENDING'&&order.vietQrUrl&&(!order.expiresAt||Date.parse(order.expiresAt)>Date.now())?<div className="billing-payment-layout"><img className="billing-payment-qr" src={order.vietQrUrl} width="280" height="320" alt="Mã QR thanh toán cho đơn dịch vụ Lovea"/><dl className="billing-payment-details">
          {[["Số tiền",formatVnd(order.amountVnd)],["Ngân hàng",order.bankName],["Số tài khoản",order.accountNumber],["Chủ tài khoản",order.accountHolder],["Nội dung chuyển khoản",order.transferContent]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'Chưa được cấu hình'}</dd></div>)}
          {order.expiresAt&&<div><dt>Thanh toán trước</dt><dd>{new Date(order.expiresAt).toLocaleString('vi-VN')}</dd></div>}
        </dl></div>:<p className="billing-notice">{order.paymentStatus==='REVIEW_REQUIRED'?'Giao dịch đang được đối soát. Không chuyển khoản thêm khi chưa có kết quả.':order.paymentStatus==='PENDING'?'Thông tin nhận thanh toán chưa sẵn sàng hoặc đơn đã hết hạn. Vui lòng liên hệ hỗ trợ.':'Đơn này không còn nhận thanh toán. Nội dung thiệp của bạn vẫn được giữ nguyên.'}</p>}
        {order.paymentStatus==='PENDING'&&<><p>Chuyển đúng số tiền và giữ nguyên nội dung chuyển khoản. Không bấm nút xác nhận bên ngoài ngân hàng để kích hoạt gói.</p><div className="lovea-actions">{order.transferContent&&<button className="lovea-button lovea-button--outline" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(order.transferContent!);setNotice('Đã sao chép nội dung chuyển khoản.')}catch{setNotice('Chọn nội dung chuyển khoản ở trên để sao chép thủ công.')}}}><Copy size={16}/>Sao chép nội dung</button>}<button className="lovea-button lovea-button--outline" type="button" onClick={()=>{setRetry(value=>value+1);setNotice('Đang kiểm tra với máy chủ…')}}><RefreshCw size={16}/>Kiểm tra thanh toán</button></div>{pollStopped&&<p role="status">Đã tạm dừng kiểm tra tự động. Bạn có thể kiểm tra lại hoặc mở đơn từ lịch sử thanh toán.</p>}</>}
      </>}
    </div>}
    {notice&&<p role="status">{notice}</p>}<p className="billing-checkout-links"><button type="button" onClick={()=>navigate('/dashboard/plans')}>Lịch sử thanh toán</button><Link to="/ho-tro">Liên hệ hỗ trợ</Link></p>
  </section>;
}
