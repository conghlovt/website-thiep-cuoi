import type { PublicSettings } from '../../../services/usePublicPlatform';
import { ContactLinks } from '../../../components/common/ContactLinks';
import { Globe2, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { LoveaBrand } from "../LoveaBrand";
import "../../../styles/lovea-about-footer.css";

const copyrightYear = new Date().getFullYear();

const footerGroups = [
  {
    title: "Về Lovea",
    links: [
      { label: "Giới thiệu", to: "/ve-lovea" },
      { label: "Tính năng", to: "/#lovea-features-title" },
      { label: "Bảng giá", to: "/bang-gia" },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { label: "Hướng dẫn sử dụng", to: "/huong-dan" },
      { label: "Câu hỏi thường gặp", to: "/ho-tro" },
      { label: "Liên hệ", to: "/phap-ly?tab=contact" },
    ],
  },
  {
    title: "Chính sách",
    links: [
      { label: "Điều khoản sử dụng", to: "/phap-ly?tab=terms" },
      { label: "Chính sách bảo mật", to: "/phap-ly?tab=privacy" },
      { label: "Chính sách thanh toán", to: "/phap-ly?tab=refund" },
    ],
  },
];

export function AboutFooter({ settings }: { settings?: PublicSettings | null }) {
  return (
    <footer className="lovea-footer lovea-about-footer" data-lovea-region="R13">
      <div className="lovea-about-footer-inner">
        <div className="lovea-about-footer-brand">
          <Link to="/" aria-label="Lovea — Trang chủ">
            <LoveaBrand />
          </Link>
          <p>
            {settings?.tagline || 'Nền tảng tạo thiệp cưới online hiện đại, đơn giản và đầy cảm xúc.'}
          </p>
          <small>© {copyrightYear} Lovea. All rights reserved.</small>
        </div>

        {footerGroups.map((group, index) => (
          <nav
            className="lovea-about-footer-nav"
            aria-labelledby={`lovea-about-footer-heading-${index}`}
            key={group.title}
          >
            <h2 id={`lovea-about-footer-heading-${index}`}>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="lovea-about-footer-connect">
          <h2>Kết nối với Lovea</h2>
          <Link
            className="lovea-about-footer-contact"
            to="/phap-ly?tab=contact"
          >
            <MessageCircle size={17} strokeWidth={1.65} aria-hidden="true" />
            Liên hệ Lovea
          </Link>
          <div className="flex flex-col gap-2"><ContactLinks settings={settings} /></div>
          <p className="lovea-about-footer-language" lang="vi">
            <Globe2 size={15} strokeWidth={1.65} aria-hidden="true" />
            Tiếng Việt
          </p>
        </div>
      </div>
    </footer>
  );
}
