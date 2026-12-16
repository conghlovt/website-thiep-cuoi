import { displayTemplateCode } from '../../../utils/displayTemplateCode';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Cake, Check, CheckCheck,
  ChevronRight, Crown, Diamond, Fingerprint, Heart, Images, Layers,
  MonitorSmartphone, MousePointer2, PencilLine, Share2, ShieldCheck,
  Sparkles, UsersRound,
} from 'lucide-react';
import { LoveaImage } from '../LoveaImage';
import {
  formatVnd, loveaFaqs,
} from '../loveaMarketingData';
import type { WeddingTemplate } from '../../../types/domain';
import '../../../styles/lovea-home-reference-sections.css';
import { usePublicPlans } from '../../../services/usePublicPlatform';

const media = '/media/lovea/about-reference/';
const couple = '/images/covers/v5/L122/photo.webp';
const benefits = [
  { icon: PencilLine, title: 'Thiết kế chuyên nghiệp', text: 'Chọn mẫu sẵn, thêm dấu ấn riêng.' },
  { icon: MousePointer2, title: 'Dễ sử dụng', text: 'Chỉnh sửa trực tiếp trên thiệp.' },
  { icon: MonitorSmartphone, title: 'Đa nền tảng', text: 'Xem trên điện thoại và máy tính.' },
  { icon: Sparkles, title: 'Hiệu ứng sống động', text: 'Mở lời mời bằng một khoảnh khắc.' },
  { icon: Share2, title: 'Chia sẻ dễ dàng', text: 'Gửi đường dẫn đến người thương.' },
  { icon: ShieldCheck, title: 'Bảo mật tài khoản', text: 'Quản lý thiệp trong tài khoản riêng.' },
];
const steps = [
  { title: 'Chọn mẫu thiệp', text: 'Khám phá và chọn thiết kế yêu thích.' },
  { title: 'Cá nhân hóa', text: 'Thay ảnh, tên, ngày cưới và lời mời.' },
  { title: 'Xem trước', text: 'Kiểm tra hiệu ứng, bố cục và nội dung.' },
  { title: 'Xuất bản & chia sẻ', text: 'Nhận liên kết thiệp và gửi đến khách mời.' },
];
const occasions = [
  { icon: Diamond, title: 'Lễ đính hôn', available: true },
  { icon: UsersRound, title: 'Tiệc cưới', available: true },
  { icon: Cake, title: 'Sinh nhật', available: false },
  { icon: Heart, title: 'Kỷ niệm', available: false },
  { icon: CalendarDays, title: 'Sự kiện khác', available: false },
];
const storyDescriptions = [
  'Vòm hoa trắng, sắc giấy kem và một lời mời mở ra thật dịu dàng.',
  'Một chút đỏ rượu vang, một khung hình riêng cho câu chuyện hai bạn.',
  'Nét lãng mạn nhẹ nhàng, để khoảnh khắc bên nhau trở thành tâm điểm.',
];

export function HomeReferenceIntro({ templateCount }: { templateCount?: number }) {
  return <section id="ve-lovea" className="lovea-home-ref-intro lovea-home-ref-wrap" aria-labelledby="home-ref-about-title" data-lovea-region="R03">
    <div className="lovea-home-ref-intro-story" data-home-ref-reveal>
      <LoveaImage src={couple} alt="Cặp đôi trong khu vườn hoa trắng của thiệp mẫu L122" width="1024" height="1536" loading="lazy" />
      <div><h2 id="home-ref-about-title">Lovea là gì?</h2><p>Lovea là nền tảng tạo thiệp cưới online giúp bạn thiết kế, chỉnh sửa và chia sẻ thiệp một cách đơn giản, nhanh chóng và mang dấu ấn riêng.</p><Link className="lovea-home-ref-text-link" to="/ve-lovea">Tìm hiểu về Lovea <ArrowRight size={15} aria-hidden="true" /></Link></div>
    </div>
    <div className="lovea-home-ref-facts" aria-label="Khám phá Lovea" data-home-ref-reveal>
      <div><Images size={25} strokeWidth={1.5} aria-hidden="true" /><strong>{templateCount ?? '—'}</strong><span>Mẫu thiệp cưới</span></div>
      <div><Fingerprint size={25} strokeWidth={1.5} aria-hidden="true" /><strong>Riêng bạn</strong><span>Tự do cá nhân hóa</span></div>
      <div><MonitorSmartphone size={25} strokeWidth={1.5} aria-hidden="true" /><strong>Kết nối</strong><span>Qua một đường link</span></div>
    </div>
  </section>;
}

export function HomeReferenceEditor({ template }: { template?: WeddingTemplate }) {
  return <section className="lovea-home-ref-editor" aria-labelledby="home-ref-editor-title" data-lovea-region="R05">
    <div className="lovea-home-ref-wrap lovea-home-ref-editor-grid">
      <div className="lovea-home-ref-editor-copy" data-home-ref-reveal><h2 id="home-ref-editor-title">Từ một mẫu thiệp,<br /><em>thành lời mời riêng.</em></h2><p>Biến ý tưởng thành thiệp cưới chỉ trong vài thao tác. Dễ dàng chỉnh sửa nội dung, hình ảnh, lịch trình và hiệu ứng.</p>
        <ul>{['Chỉnh sửa nhanh, không cần biết thiết kế', 'Thay ảnh, tên, lịch trình linh hoạt', 'Nhiều hiệu ứng chuyển động đẹp mắt', 'Xem trước trực tiếp trên mọi thiết bị'].map(text => <li key={text}><CheckCheck size={17} aria-hidden="true" />{text}</li>)}</ul>
        <div className="lovea-home-ref-actions"><Link className="lovea-home-ref-button lovea-home-ref-button-light" to="/mau-thiep">Tạo thiệp ngay <ArrowRight size={16} aria-hidden="true" /></Link><Link className="lovea-home-ref-button lovea-home-ref-button-outline" to="/huong-dan"><BookOpen size={16} aria-hidden="true" />Xem hướng dẫn</Link></div>
      </div>
      <div className="lovea-home-ref-devices" data-home-ref-reveal>
        <div className="lovea-home-ref-laptop"><div className="lovea-home-ref-laptop-screen"><LoveaImage src={media + 'editor-real.webp'} alt="Ảnh chụp thật trình chỉnh sửa Lovea: nội dung bên trái, thiệp ở giữa và công cụ bên phải" width="1600" height="1000" loading="lazy" /></div><div className="lovea-home-ref-laptop-base" aria-hidden="true" /></div>
        <div className="lovea-home-ref-phone"><span className="lovea-home-ref-phone-notch" aria-hidden="true" /><LoveaImage src="/images/covers/v5/L122/preview.jpg" alt="Bìa thiệp mẫu L122 trên màn hình điện thoại" width="390" height="844" loading="lazy" /></div>
        {template && <Link className="lovea-home-ref-device-link" to={`/template/${template.originalSlug}/preview`}>Xem thiệp thật <ArrowUpRight size={15} aria-hidden="true" /></Link>}
      </div>
    </div>
  </section>;
}

export function HomeReferenceBenefits() {
  return <section id="lovea-features-title" className="lovea-home-ref-benefits lovea-home-ref-wrap" aria-labelledby="home-ref-benefits-title" data-lovea-region="R06">
    <div className="lovea-home-ref-section-copy" data-home-ref-reveal><h2 id="home-ref-benefits-title">Vì sao<br />chọn Lovea?</h2><p>Nền tảng thiệp cưới hiện đại, được thiết kế cho trải nghiệm trọn vẹn.</p><Link className="lovea-home-ref-button" to="/ve-lovea">Khám phá chi tiết <ArrowRight size={15} aria-hidden="true" /></Link></div>
    <div className="lovea-home-ref-benefit-grid">{benefits.map(({ icon: Icon, title, text }) => <article key={title} data-home-ref-reveal><Icon size={25} strokeWidth={1.5} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
  </section>;
}

export function HomeReferenceProcess() {
  return <section id="cach-tao-thiep" className="lovea-home-ref-process lovea-home-ref-wrap" aria-labelledby="home-ref-process-title" data-lovea-region="R07">
    <div className="lovea-home-ref-section-copy" data-home-ref-reveal><h2 id="home-ref-process-title">Quy trình tạo thiệp<br />chỉ với 4 bước đơn giản.</h2><p>Không cần kỹ năng thiết kế, bạn vẫn có thể tạo thiệp cưới đẹp và chuyên nghiệp.</p><Link className="lovea-home-ref-button" to="/mau-thiep">Bắt đầu ngay <ArrowRight size={15} aria-hidden="true" /></Link></div>
    <ol className="lovea-home-ref-step-grid">{steps.map((step, index) => <li key={step.title} data-home-ref-reveal><span className="lovea-home-ref-step-number">{String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.text}</p>{index < steps.length - 1 && <ArrowRight className="lovea-home-ref-step-arrow" size={18} aria-hidden="true" />}</li>)}</ol>
  </section>;
}

export function HomeReferenceEvents() {
  return <section className="lovea-home-ref-events" aria-labelledby="home-ref-events-title" data-lovea-region="R08">
    <div className="lovea-home-ref-wrap lovea-home-ref-events-grid">
      <div className="lovea-home-ref-events-photo" data-home-ref-reveal><LoveaImage src={media + 'story-envelope.webp'} alt="Phong bì đỏ rượu vang với dấu sáp trái tim trên lụa kem bên hoa trắng" width="900" height="507" loading="lazy" /></div>
      <div data-home-ref-reveal><h2 id="home-ref-events-title">Không chỉ là thiệp cưới,<br />Lovea còn dành cho mọi sự kiện.</h2><ul className="lovea-home-ref-occasions">{occasions.map(({ icon: Icon, title, available }) => <li key={title}>{available ? <Link to="/mau-thiep" aria-label={`${title} — khám phá mẫu thiệp cưới`}><Icon size={27} strokeWidth={1.5} aria-hidden="true" /><span>{title}</span><small>Mẫu thiệp cưới</small></Link> : <div><Icon size={27} strokeWidth={1.5} aria-hidden="true" /><span>{title}</span><small>Sắp ra mắt</small></div>}</li>)}</ul></div>
    </div>
  </section>;
}

export function HomeReferencePricing() {
  const { plans, loading, error, reload } = usePublicPlans();
  return <section id="bang-gia-lovea" className="lovea-home-ref-pricing lovea-home-ref-wrap" aria-labelledby="home-ref-pricing-title" data-lovea-region="R09">
    <div className="lovea-home-ref-heading" data-home-ref-reveal><h2 id="home-ref-pricing-title">Một lựa chọn vừa vặn<br />cho ngày trọng đại.</h2><Link className="lovea-home-ref-text-link" to="/bang-gia">Xem đầy đủ quyền lợi <ArrowRight size={15} aria-hidden="true" /></Link></div>
    {loading && !plans.length && <p role="status">Đang tải bảng giá hiện tại…</p>}
    {error && <p role="alert">{error} <button type="button" onClick={reload}>Thử lại</button></p>}
    <div className="lovea-home-ref-price-grid">{plans.map(plan => {
      const Icon = plan.code === 'FREE' ? Heart : plan.code === 'BASIC' ? Sparkles : Crown;
      return <article className={`lovea-home-ref-price-card${plan.code === 'BASIC' ? ' lovea-home-ref-price-card-featured' : ''}`} key={plan.code} data-home-ref-reveal>
        <div className="lovea-home-ref-price-top"><h3><Icon size={22} aria-hidden="true" />{plan.name}</h3>{plan.recommended && <span className="lovea-home-ref-price-badge">Khuyên dùng</span>}</div>
        <p>{plan.subtitle}</p>
        <strong className="lovea-home-ref-price-amount">{formatVnd(plan.priceVnd)}</strong>
        <ul><li><Check size={16} aria-hidden="true" />{plan.maxInvitations} thiệp cưới được xuất bản</li><li><Check size={16} aria-hidden="true" />{plan.maxGuests==null?'Không giới hạn khách mời':`Tối đa ${plan.maxGuests} khách mời`}</li><li><Check size={16} aria-hidden="true" />{plan.storageDuration}</li></ul>
        <Link className={`lovea-home-ref-button${plan.code === 'BASIC' ? ' lovea-home-ref-button-light' : plan.code === 'FREE' ? ' lovea-home-ref-button-paper' : ''}`} to={plan.code === 'FREE' ? '/mau-thiep' : `/bang-gia?plan=${plan.code}`}>{plan.code === 'FREE' ? 'Tạo thiệp miễn phí' : `Chọn gói ${plan.name}`}<ArrowRight size={15} aria-hidden="true" /></Link>
      </article>;
    })}</div>
  </section>;
}

export function HomeReferenceStories({ templates }: { templates: WeddingTemplate[] }) {
  const stories = [templates[0], templates[1], templates[3]].filter(template => template !== undefined);
  return <section className="lovea-home-ref-stories lovea-home-ref-wrap" aria-labelledby="home-ref-stories-title" data-lovea-region="R10">
    <div className="lovea-home-ref-heading" data-home-ref-reveal><h2 id="home-ref-stories-title">Mỗi tấm thiệp,<br />một câu chuyện.</h2><Link className="lovea-home-ref-text-link" to="/mau-thiep">Tìm lời mời của bạn <ArrowRight size={15} aria-hidden="true" /></Link></div>
    <div className="lovea-home-ref-story-grid">{stories.map((template, index) => <Link className="lovea-home-ref-story" to={`/template/${template.originalSlug}/preview`} key={template.id} data-home-ref-reveal><LoveaImage src={template.thumbnailUrl} alt={template.name} width="390" height="600" loading="lazy" /><div><span>Thiệp mẫu · {displayTemplateCode(template.code)}</span><p>{storyDescriptions[index]}</p><strong>{template.name}</strong><span className="lovea-home-ref-story-action">Mở câu chuyện <ArrowUpRight size={15} aria-hidden="true" /></span></div></Link>)}</div>
  </section>;
}

export function HomeReferenceFaq({ template }: { template?: WeddingTemplate }) {
  return <section id="cau-hoi" className="lovea-home-ref-faq lovea-home-ref-wrap" aria-labelledby="home-ref-faq-title" data-lovea-region="R11">
    <div className="lovea-home-ref-section-copy" data-home-ref-reveal><h2 id="home-ref-faq-title">Bạn đang băn khoăn?</h2><p>Tìm câu trả lời cho những thắc mắc thường gặp về Lovea.</p><Link className="lovea-home-ref-button lovea-home-ref-button-paper" to="/ho-tro">Xem tất cả câu hỏi <ArrowRight size={15} aria-hidden="true" /></Link></div>
    <div className="lovea-home-ref-faq-list" data-home-ref-reveal>{loveaFaqs.map(faq => <details key={faq.question}><summary>{faq.question}<ChevronRight size={16} aria-hidden="true" /></summary><p>{faq.answer}</p></details>)}</div>
    {template && <Link className="lovea-home-ref-faq-poster" to={`/template/${template.originalSlug}/preview`} data-home-ref-reveal><LoveaImage src={couple} alt="Cặp đôi trong thiệp mẫu L122, dưới giàn hoa cưới" width="1024" height="1536" loading="lazy" /><span className="lovea-home-ref-faq-poster-copy"><span className="lovea-home-ref-faq-poster-icon"><ArrowUpRight size={25} aria-hidden="true" /></span><strong>Thử mở<br /><em>một lời yêu.</em></strong><span>Xem thiệp mẫu thật</span></span></Link>}
  </section>;
}

export function HomeReferenceFinalCta() {
  return <section className="lovea-home-ref-final" aria-labelledby="home-ref-final-title" data-lovea-region="R12"><div className="lovea-home-ref-wrap" data-home-ref-reveal><h2 id="home-ref-final-title">Tình yêu của bạn xứng đáng<br />với một lời mời thật đặc biệt.</h2><div className="lovea-home-ref-actions"><Link className="lovea-home-ref-button lovea-home-ref-button-light" to="/mau-thiep">Tạo thiệp ngay <ArrowRight size={16} aria-hidden="true" /></Link><Link className="lovea-home-ref-button lovea-home-ref-button-outline" to="/mau-thiep">Khám phá mẫu thiệp <Layers size={16} aria-hidden="true" /></Link></div></div></section>;
}
