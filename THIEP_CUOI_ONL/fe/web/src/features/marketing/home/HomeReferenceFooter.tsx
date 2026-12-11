import { ArrowRight, ArrowUp, BookOpen, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoveaBrand } from '../LoveaBrand';
import type { PublicSettings } from '../../../services/usePublicPlatform';
import '../../../styles/lovea-home-reference.css';

const copyrightYear = new Date().getFullYear();

const groups = [
  { title: 'Về Lovea', links: [['Giới thiệu', '/ve-lovea'], ['Điều khoản', '/phap-ly?tab=terms'], ['Chính sách bảo mật', '/phap-ly?tab=privacy'], ['Liên hệ', '/phap-ly?tab=contact']] },
  { title: 'Dịch vụ', links: [['Mẫu thiệp', '/mau-thiep'], ['Bảng giá', '/bang-gia'], ['Thiệp của tôi', '/dashboard/invitations'], ['Cẩm nang cưới', '/huong-dan']] },
  { title: 'Hỗ trợ', links: [['Câu hỏi thường gặp', '/ho-tro'], ['Hướng dẫn sử dụng', '/huong-dan'], ['Gửi ý kiến', '/phap-ly?tab=contact'], ['Báo lỗi', '/phap-ly?tab=contact']] },
];

export function HomeReferenceFooter({ settings }: { settings?: PublicSettings | null }) {
  const top = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <footer className="lovea-home-ref-footer" data-lovea-region="R13">
    <div className="lovea-home-ref-footer-wrap"><div className="lovea-home-ref-footer-grid">
      <div className="lovea-home-ref-footer-brand">
        <Link to="/" onClick={top} aria-label="Lovea — Trang chủ"><LoveaBrand inverted /></Link>
        <p>{settings?.tagline || 'Nền tảng tạo thiệp cưới online hiện đại, đơn giản và đầy cảm xúc.'}</p>
        <div className="flex flex-col items-start gap-2">
          <Link className="lovea-home-ref-footer-contact" to="/phap-ly?tab=contact"><MessageCircle size={16} aria-hidden="true" />Kết nối với Lovea</Link>
          {settings?.supportPhone && <a className="lovea-home-ref-footer-contact" href={`tel:${settings.supportPhone.replace(/[^\d+]/g, '')}`}>{settings.supportPhone}</a>}
          {settings?.supportEmail && <a className="lovea-home-ref-footer-contact break-all" href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>}
          {settings?.zaloOaUrl && <a className="lovea-home-ref-footer-contact" href={settings.zaloOaUrl} target="_blank" rel="noopener noreferrer">Zalo hỗ trợ</a>}
        </div>
      </div>
      {groups.map((group, index) => <nav key={group.title} aria-labelledby={`home-footer-${index}`}><h2 id={`home-footer-${index}`}>{group.title}</h2><ul>{group.links.map(([label, to]) => <li key={label}><Link to={to}>{label}</Link></li>)}</ul></nav>)}
      <div className="lovea-home-ref-footer-updates"><h2>Cùng chuẩn bị ngày vui</h2><p>Khám phá hướng dẫn và ý tưởng cho một lời mời thật riêng.</p><Link to="/huong-dan"><BookOpen size={16} aria-hidden="true" />Đọc cẩm nang <ArrowRight size={16} aria-hidden="true" /></Link></div>
    </div><div className="lovea-home-ref-footer-bottom"><small>© {copyrightYear} Lovea. Gửi lời yêu, giữ kỷ niệm.</small><button type="button" onClick={top} aria-label="Về đầu trang"><ArrowUp size={18} aria-hidden="true" /></button></div></div>
  </footer>;
}
