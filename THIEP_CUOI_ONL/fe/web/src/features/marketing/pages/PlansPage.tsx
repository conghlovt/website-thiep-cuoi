import { useEffect, useState } from 'react';
import { ArrowRight, Check, Crown, Heart, Sparkles } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { billingService, clearSelectedPlan, rememberPlan, type UpgradeQuote } from '../../../services/billingService';
import { useAccountPackage } from '../../../services/accountPackageService';
import { currentPlanComparison, usePublicPlans, type PublicPlan } from '../../../services/usePublicPlatform';
import { useAccountSession } from '../useAccountSession';
import { formatVnd } from '../loveaMarketingData';
import { PublicClosing, PublicFaq, PublicHero } from './PublicPageParts';
import { usePublicMetadata } from '../usePublicMetadata';
import '../../../styles/lovea-billing.css';

function PlanAction({ plan, currentCode, expired, authenticated }: {plan:PublicPlan;currentCode?:string;expired:boolean;authenticated:boolean}) {
  const navigate=useNavigate();
  const [quote,setQuote]=useState<UpgradeQuote|null>(null),[error,setError]=useState('');
  const current=currentCode===plan.code&&!expired;
  const downgrade=(currentCode==='VIP'&&plan.code!=='VIP')||(currentCode==='BASIC'&&plan.code==='FREE');
  useEffect(()=>{let active=true;if(!authenticated||current||downgrade||plan.code==='FREE'||!plan.active)return;
    billingService.quote(plan.code).then(value=>{if(active)setQuote(value)}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:'Chưa có báo giá.');});return()=>{active=false};
  },[authenticated,current,downgrade,plan.code,plan.active]);
  const choose=()=>{rememberPlan(plan.code);if(!authenticated){navigate('/dang-nhap');return;}if(plan.code==='FREE'){clearSelectedPlan();navigate('/mau-thiep');return;}navigate(`/thanh-toan?plan=${plan.code}`);};
  return <div className="billing-plan-action"><button className="lovea-button" type="button" disabled={!plan.active||current||downgrade||(authenticated&&plan.code!=='FREE'&&!quote)} onClick={choose}>
    {!plan.active?'Tạm ngừng bán':current?'Gói hiện tại':downgrade?'Đã có quyền lợi cao hơn':quote?`Nâng cấp ${formatVnd(quote.amountVnd)}`:plan.code==='FREE'?'Tạo thiệp miễn phí':`Chọn gói ${plan.name}`}<ArrowRight size={16} aria-hidden="true" />
  </button>{error&&<p className="billing-message" role="status">{error} <Link to="/ho-tro">Liên hệ hỗ trợ</Link></p>}</div>;
}

export function PlansPage() {
  usePublicMetadata('Bảng giá thiệp cưới online Lovea','/bang-gia','So sánh Free, Basic và VIP. Thanh toán một lần, không tự động gia hạn.');
  const {plans,loading,error,reload}=usePublicPlans();
  const {user,status}=useAccountSession();
  const account=useAccountPackage(!!user);
  const [params]=useSearchParams();
  useEffect(()=>{const value=params.get('plan');if(value)rememberPlan(value);},[params]);
  const expired=account.package?.status==='EXPIRED';
  return <div className="lovea-marketing lovea-public-page lovea-billing">
    <PublicHero title="Lựa chọn gói thiệp dành riêng cho bạn" description="Tạo thiệp cưới online mang dấu ấn riêng, dễ dàng chia sẻ niềm hạnh phúc với những người thân yêu.">
      <p className="billing-once">Thanh toán một lần — Không tự động gia hạn.</p>
    </PublicHero>
    <section className="lovea-container lovea-page-section" aria-labelledby="lovea-plan-heading">
      <h2 id="lovea-plan-heading" className="lovea-page-center">Một lời mời, nhiều cách yêu thương</h2>
      {loading&&!plans.length&&<p role="status">Đang tải bảng giá hiện tại…</p>}
      {error&&<p role="alert">{error} <button type="button" onClick={reload}>Thử lại</button></p>}
      {account.error&&<p role="alert">{account.error} <button type="button" onClick={account.reload}>Tải lại quyền lợi</button></p>}
      {expired&&<p className="billing-notice">Gói của bạn đã hết hạn. Nội dung vẫn được giữ nguyên. Liên hệ hỗ trợ để được hướng dẫn gia hạn phù hợp.</p>}
      <div className="lovea-full-plan-grid">{plans.map(plan=>{const Icon=plan.code==='VIP'?Crown:plan.code==='BASIC'?Heart:Sparkles;return <article key={plan.code} className={`lovea-full-plan${plan.recommended?' is-featured':''}`}>
        <div className="billing-plan-title"><Icon size={26} aria-hidden="true"/><h3>{plan.name}</h3>{plan.recommended&&<span className="billing-recommended">Khuyên dùng</span>}</div>
        <strong>{formatVnd(plan.priceVnd)}</strong><p>{plan.subtitle}</p><p className="billing-frequency">{plan.priceVnd>0?'Thanh toán một lần':'Không cần thanh toán'}</p>
        <ul>{plan.publicFeatures.map(feature=><li key={feature}><Check size={16} aria-hidden="true"/>{feature.replace(/(\d+)\s+thiệp cưới online\b/i,'$1 thiệp cưới được xuất bản')}</li>)}</ul>
        <PlanAction key={JSON.stringify([user?.id,status,account.package?.planCode,expired,plan.code,plan.active])} plan={plan} currentCode={account.package?.planCode} expired={expired} authenticated={!!user&&status==='ready'}/>
      </article>})}</div>
      <p className="lovea-plan-note">Thời hạn không giới hạn của VIP áp dụng trong thời gian Lovea duy trì dịch vụ. Gói đã mua được giữ quyền lợi theo điều kiện tại thời điểm kích hoạt.</p>
    </section>
    <section className="lovea-container lovea-page-section"><h2>So sánh quyền lợi</h2><div className="lovea-comparison-scroll" role="region" aria-label="Bảng so sánh các gói, cuộn ngang trên điện thoại" tabIndex={0}>
      <table className="lovea-comparison"><caption className="lovea-visually-hidden">Giá và quyền lợi Free, Basic, VIP</caption><thead><tr><th scope="col">Tính năng</th>{plans.map(plan=><th scope="col" key={plan.code}>{plan.name}</th>)}</tr></thead><tbody>
        <tr><th scope="row">Giá bán</th>{plans.map(plan=><td key={plan.code}>{formatVnd(plan.priceVnd)}</td>)}</tr>
        {currentPlanComparison(plans).map(row=><tr key={row.label}><th scope="row">{row.label}</th>{row.values.map((value,index)=><td key={index}>{typeof value==='boolean'?value?'Có':'Không':value}</td>)}</tr>)}
      </tbody></table>
    </div></section>
    <section className="lovea-container lovea-page-section billing-explainer"><div><h2>Thanh toán một lần, yên tâm chuẩn bị ngày vui</h2><p>Chọn gói phù hợp, xác nhận báo giá và chuyển khoản theo mã thanh toán được cấp. Quyền lợi chỉ được kích hoạt sau khi giao dịch được xác minh.</p></div><div><h2>Nâng cấp, giữ trọn những điều đã lưu</h2><p>Ảnh, nội dung thiệp, khách mời và đường dẫn đã gửi được giữ nguyên. Báo giá nâng cấp được tính theo gói hiện tại của bạn trước khi tạo đơn.</p><Link className="lovea-button lovea-button--outline" to="/dashboard/plans">Xem dịch vụ của tôi<ArrowRight size={16}/></Link></div></section>
    <section className="lovea-container lovea-page-section lovea-faq-layout"><div><h2>Những điều bạn muốn biết</h2><p>Thông tin rõ ràng trước khi lựa chọn.</p></div><PublicFaq items={[
      {question:'Có phải thanh toán lại hằng tháng không?',answer:'Không. Basic và VIP thanh toán một lần, không tự động gia hạn. Basic sử dụng 2 năm từ khi kích hoạt; VIP không có hạn tự động trong thời gian Lovea duy trì dịch vụ.'},
      {question:'Ba ngày của Free bắt đầu khi nào?',answer:'Từ lần xuất bản đầu tiên, trong 72 giờ. Bạn có thể chuẩn bị bản nháp trước đó. Đổi mẫu, xuất bản lại hoặc xóa rồi tạo thiệp khác không bắt đầu lại thời gian dùng thử.'},
      {question:'Nâng cấp có làm mất thiệp và link đã gửi không?',answer:'Không. Dữ liệu và đường dẫn được giữ nguyên. Bạn được xem báo giá theo quyền lợi hiện tại trước khi thanh toán.'},
      {question:'Đã chuyển khoản nhưng chưa được kích hoạt thì sao?',answer:'Mở lại đơn trong lịch sử thanh toán để xem trạng thái. Giao dịch khác số tiền, nội dung hoặc đến sau hạn cần được đối soát. Không cần chuyển khoản lại khi chưa có kết quả kiểm tra.'},
    ]}/></section>
    <PublicClosing title="Bắt đầu câu chuyện của hai bạn."/>
  </div>;
}
