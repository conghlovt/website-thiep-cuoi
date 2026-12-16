import { usePublicSettings } from '../../../services/usePublicPlatform';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Copy, RefreshCw } from 'lucide-react';
import { billingService, clearSelectedPlan, orderStatusLabel, rememberPlan, type CustomerOrder, type UpgradeQuote } from '../../../services/billingService';
import { refreshAccountPackage } from '../../../services/accountPackageService';
import { useAccountSession } from '../useAccountSession';
import { formatVnd } from '../loveaMarketingData';
import { usePublicMetadata } from '../usePublicMetadata';
import '../../../styles/lovea-billing.css';

function PaymentQr({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="billing-notice" role="status">
    <p>Chưa tải được mã QR. Bạn có thể nhập thông tin chuyển khoản trên trang này vào ứng dụng ngân hàng.</p>
    <button type="button" className="underline py-2" onClick={() => setFailed(false)}>Tải lại mã QR</button>
  </div>;
  return <img className="billing-payment-qr" src={url} onError={() => setFailed(true)} width="280" height="320" alt="Mã QR thanh toán cho đơn dịch vụ Lovea"/>;
}

export function CheckoutPage() {
  usePublicMetadata('Thanh toán dịch vụ Lovea','/thanh-toan','Xác nhận gói và thanh toán chuyển khoản an toàn.');
  const {user,status}=useAccountSession();
  const activated=useRef<string|null>(null);
  const onPaid=useCallback((id:string)=>{
    if(activated.current===id)return;
    activated.current=id;
    clearSelectedPlan();
    refreshAccountPackage();

  },[]);
  const [params]=useSearchParams();
  const plan=params.get('plan')||'',orderId=params.get('order')||'';
  const validPlan=['BASIC','VIP'].includes(plan),validOrder=/^[0-9a-f-]{36}$/i.test(orderId);
  useEffect(()=>{if(validPlan)rememberPlan(plan);},[plan,validPlan]);
  if(status==='loading')return <div className="lovea-container billing-checkout" role="status">Đang kiểm tra tài khoản…</div>;
  if(!user)return <section className="lovea-container billing-checkout"><h1>Đăng nhập để tiếp tục thanh toán</h1><p>Gói bạn đã chọn được giữ lại. Chỉ tài khoản sở hữu đơn mới xem được thông tin thanh toán.</p><Link className="lovea-button" to="/dang-nhap">Đăng nhập<ArrowRight size={16}/></Link></section>;
  return <CheckoutDetails key={JSON.stringify([user.id,plan,orderId])} plan={plan} orderId={orderId} validPlan={validPlan} validOrder={validOrder} onPaid={onPaid} />;
}

function CheckoutDetails({plan,orderId,validPlan,validOrder,onPaid}: {
  onPaid: (id:string) => void;
  plan:string; orderId:string; validPlan:boolean; validOrder:boolean;
}) {
  const { data: settings } = usePublicSettings();
  const [,setParams]=useSearchParams();
  const navigate=useNavigate();
  const [quote,setQuote]=useState<UpgradeQuote|null>(null),[order,setOrder]=useState<CustomerOrder|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(true),[notice,setNotice]=useState('');
  const [retry,setRetry]=useState(0),[pollStopped,setPollStopped]=useState(false);
  const creating=useRef(false);
  const cancelDialog = useRef<HTMLDialogElement>(null);
  const cancelling = useRef(false);
  const [submittingCancel, setSubmittingCancel] = useState(false);
  const cancelOrder = async () => {
    if (!order || order.paymentStatus !== 'PENDING' || cancelling.current) return;
    cancelling.current = true;
    setSubmittingCancel(true);
    setNotice('');
    setError('');
    try {
      const result = await billingService.cancel(order.id);
      setOrder(result);
      if (result.paymentStatus === 'CANCELLED') clearSelectedPlan();
    } catch {
      // Payment may have settled while the confirmation was open.
      try {
        const latest = await billingService.order(order.id);
        setOrder(latest);
        if (latest.paymentStatus === 'PENDING') setError('Chưa hủy được đơn. Bạn có thể thử hủy lại.');
      } catch {
        setOrder(null);
        setError('Chưa xác định được trạng thái đơn. Hãy kiểm tra lại trước khi chuyển khoản.');
      }
    } finally {
      cancelDialog.current?.close();
      cancelling.current = false;
      setSubmittingCancel(false);
    }
  };
  const [now,setNow]=useState(() => Date.now());
  const retryPayment=()=>{
    setError('');
    setBusy(true);
    setQuote(null);
    setOrder(null);
    setPollStopped(false);
    setRetry(value=>value+1);
  };
  useEffect(()=>{
    let active=true;
    const controller=new AbortController();
    const operation=validOrder?billingService.order(orderId,controller.signal):validPlan?billingService.quote(plan):Promise.reject(new Error('Chọn một gói dịch vụ hoặc mở đơn trong lịch sử thanh toán.'));
    operation.then(value=>{if(!active)return;if('paymentStatus'in value){setNow(Date.now());setOrder(value);}else setQuote(value);}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:'Chưa tải được thông tin thanh toán.');}).finally(()=>{if(active)setBusy(false)});
    return()=>{active=false;controller.abort()};
  },[orderId,plan,validOrder,validPlan,retry]);
  const pendingId=!submittingCancel && order?.paymentStatus==='PENDING' ? order.id : undefined;
  const expiresAt=order?.expiresAt;
  useEffect(()=>{
    if(!pendingId)return;
    let alive=true,count=0;
    const controller=new AbortController();
    let timer:ReturnType<typeof setTimeout>;
    const stop=()=>{if(alive)setPollStopped(true)};
    const poll=async()=>{
      if(!alive)return;if(count>=60||(expiresAt&&Date.parse(expiresAt)<=Date.now())){stop();return;}
      if(!document.hidden){count++;try{const value=await billingService.order(pendingId,controller.signal);if(!alive || cancelling.current)return;setNow(Date.now());setOrder(value);if(value.paymentStatus!=='PENDING')return;}catch(reason){if(alive)setError(reason instanceof Error?reason.message:'Chưa kiểm tra được thanh toán.');}}
      if(alive)timer=setTimeout(poll,10_000);
    };
    const remaining=expiresAt ? Date.parse(expiresAt)-Date.now() : NaN;
    const expiryTimer=Number.isFinite(remaining) && remaining<=2147483647
      ? setTimeout(()=>setNow(Date.now()),remaining) : undefined;
    timer=setTimeout(poll,5_000);
    return()=>{alive=false;clearTimeout(timer);clearTimeout(expiryTimer);controller.abort()};
  },[pendingId,expiresAt]);
  const paidId=order?.paymentStatus==='PAID' ? order.id : undefined;
  useEffect(()=>{if(paidId)onPaid(paidId);},[onPaid,paidId]);
  useEffect(() => {
    if (!paidId) return;
    const timer = window.setTimeout(() => navigate('/dashboard/plans', { replace: true }), 3000);
    return () => window.clearTimeout(timer);
  }, [paidId, navigate]);
  const create=async()=>{
    if(!quote||busy||creating.current)return;creating.current=true;setBusy(true);setError('');
    try{const value=await billingService.checkout(quote.planCode);setOrder(value);setQuote(null);setParams({order:value.id},{replace:true});}
    catch(reason){setError(reason instanceof Error?reason.message:'Chưa tạo được đơn. Vui lòng thử lại.');}finally{creating.current=false;setBusy(false);}
  };
  if (order?.paymentStatus === 'PAID') {
    return <section className="lovea-container billing-checkout" aria-labelledby="billing-success-title">
      <div className="billing-checkout-paper billing-paid">
        <CheckCircle2 size={34} aria-hidden="true"/>
        <div role="status" aria-atomic="true">
          <h1 id="billing-success-title">Thanh toán thành công</h1>
          <p>Gói <strong>{order.planCode}</strong> đã được kích hoạt.</p>
          <p>Bạn sẽ được chuyển đến trang quản lý gói sau 3 giây.</p>
        </div>
        <Link className="lovea-button" to="/dashboard/plans" replace>Quản lý gói<ArrowRight size={16} aria-hidden="true"/></Link>
      </div>
    </section>;
  }
  const refundDays = order ? order.refundWindowDays : quote ? settings?.refundWindowDays : null;
  return <section className="lovea-container billing-checkout" aria-labelledby="billing-checkout-title"><Link to="/bang-gia">Bảng giá Lovea</Link><h1 id="billing-checkout-title">{order?'Thông tin thanh toán':'Xác nhận lựa chọn của bạn'}</h1>
    {busy&&!order&&!quote&&<p role="status">Đang tải thông tin từ máy chủ…</p>}
    {error&&<p role="alert" className="billing-notice">{error} <button type="button" onClick={retryPayment}>Thử lại</button></p>}
    {quote&&<div className="billing-checkout-paper"><h2>Gói {quote.planCode==='VIP'?'VIP':'Basic'}</h2><p>{quote.orderType==='UPGRADE'?'Nâng cấp quyền lợi, giữ nguyên thiệp và đường dẫn.':'Thanh toán một lần, không tự động gia hạn.'}</p><dl className="billing-payment-details"><div><dt>Số tiền thanh toán</dt><dd>{formatVnd(quote.amountVnd)}</dd></div></dl><p>Số tiền do máy chủ tính theo gói hiện tại. Quyền lợi chỉ thay đổi sau khi giao dịch được xác minh.</p><button type="button" className="lovea-button" disabled={busy} onClick={()=>void create()}>{busy?'Đang tạo đơn…':'Xác nhận & tạo mã thanh toán'}<ArrowRight size={16}/></button></div>}
    {order&&<div className="billing-checkout-paper"><h2>{orderStatusLabel(order.paymentStatus)}</h2><p>Gói {order.planCode==='VIP'?'VIP':order.planCode==='BASIC'?'Basic':order.planCode==='FREE'?'Free':'đã mua'}</p>
        {order.paymentStatus==='CANCELLED'?null:order.paymentStatus==='PENDING'&&order.vietQrUrl&&(!order.expiresAt||Date.parse(order.expiresAt)>now)?<div className="billing-payment-layout"><PaymentQr key={order.vietQrUrl} url={order.vietQrUrl}/><dl className="billing-payment-details">
          {[["Số tiền",formatVnd(order.amountVnd)],["Ngân hàng",order.bankName],["Số tài khoản",order.accountNumber],["Chủ tài khoản",order.accountHolder],["Nội dung chuyển khoản",order.transferContent]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'Chưa được cấu hình'}</dd></div>)}
          {order.expiresAt&&<div><dt>Thanh toán trước</dt><dd>{new Date(order.expiresAt).toLocaleString('vi-VN')}</dd></div>}
        </dl></div>:<p className="billing-notice">{order.paymentStatus==='REVIEW_REQUIRED'?'Giao dịch đang được đối soát. Không chuyển khoản thêm khi chưa có kết quả.':order.paymentStatus==='PENDING'?'Thông tin nhận thanh toán chưa sẵn sàng hoặc đơn đã hết hạn. Vui lòng liên hệ hỗ trợ.':'Đơn này không còn nhận thanh toán. Nội dung thiệp của bạn vẫn được giữ nguyên.'}</p>}
        {order.manualReview && order.paymentStatus==='PENDING' && <p className="billing-notice">Lovea sẽ kiểm tra chứng từ và xác nhận thủ công sau khi nhận chuyển khoản.</p>}
        {order.paymentStatus==='PENDING'&&<><p>Chuyển đúng số tiền và giữ nguyên nội dung chuyển khoản. Không bấm nút xác nhận bên ngoài ngân hàng để kích hoạt gói.</p><div className="lovea-actions">{order.transferContent&&<button className="lovea-button lovea-button--outline" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(order.transferContent!);setNotice('Đã sao chép nội dung chuyển khoản.')}catch{setNotice('Chọn nội dung chuyển khoản ở trên để sao chép thủ công.')}}}><Copy size={16}/>Sao chép nội dung</button>}<button className="lovea-button lovea-button--outline" type="button" onClick={()=>{retryPayment();setNotice('Đang kiểm tra với máy chủ…')}}><RefreshCw size={16}/>Kiểm tra thanh toán</button>
          {(!order.expiresAt || Date.parse(order.expiresAt) > now) && <>
            <button type="button" className="billing-cancel" onClick={() => cancelDialog.current?.showModal()}>Hủy thanh toán</button>
            <dialog ref={cancelDialog} className="billing-cancel-dialog" aria-labelledby="cancel-title" aria-describedby="cancel-description"
              onCancel={event => { if (cancelling.current) event.preventDefault(); }}>
              <h3 id="cancel-title">Hủy thanh toán?</h3>
              <p id="cancel-description">Sau khi hủy, bạn cần tạo đơn mới để thanh toán. Nếu đã chuyển khoản, hãy giữ đơn và kiểm tra thanh toán.</p>
              <div className="lovea-actions">
                <button className="lovea-button lovea-button--outline" type="button" disabled={submittingCancel} onClick={() => cancelDialog.current?.close()}>Giữ đơn</button>
                <button className="lovea-button" type="button" disabled={submittingCancel} onClick={() => void cancelOrder()}>
                  {submittingCancel ? 'Đang hủy…' : 'Xác nhận hủy'}
                </button>
              </div>
            </dialog>
          </>}
        </div>{pollStopped&&<p role="status">Đã tạm dừng kiểm tra tự động. Bạn có thể kiểm tra lại hoặc mở đơn từ lịch sử thanh toán.</p>}</>}
        {order.paymentStatus === 'CANCELLED' && <div role="status">
          <p>Đã hủy thanh toán. Vui lòng không chuyển tiền theo mã QR cũ.</p>
          <Link className="lovea-button" to="/bang-gia">Tạo đơn mới<ArrowRight size={16} aria-hidden="true"/></Link>
        </div>}
    </div>}
    {refundDays && <p className="billing-notice">
      Thời hạn hỗ trợ hoàn tiền là {refundDays} ngày. <Link to="/phap-ly?tab=refund">Xem điều kiện hoàn tiền</Link>
    </p>}
    {notice&&<p role="status">{notice}</p>}<p className="billing-checkout-links"><button type="button" onClick={()=>navigate('/dashboard/plans')}>Lịch sử thanh toán</button><Link to="/ho-tro">Liên hệ hỗ trợ</Link></p>
  </section>;
}
