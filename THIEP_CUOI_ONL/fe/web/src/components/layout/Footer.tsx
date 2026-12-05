import { Link, useLocation } from "react-router-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { LoveaBrand } from "../../features/marketing/LoveaBrand";
import { AboutFooter } from "../../features/marketing/about/AboutFooter";
import { AccountFooter } from "../../features/marketing/account/AccountFooter";
import { HomeReferenceFooter } from "../../features/marketing/home/HomeReferenceFooter";
const copyrightYear = new Date().getFullYear();

export function Footer({ variant = "default" }: { variant?: "default" | "about" | "account" }) {
  const location = useLocation();
  if (location.pathname === "/") return <HomeReferenceFooter />;
  if (variant === "account") return <AccountFooter />;
  if (variant === "about") return <AboutFooter />;
  const top = () =>
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  return (
    <footer className="lovea-footer" data-lovea-region="R13">
      <div className="lovea-container">
        <div className="lovea-footer-grid">
          <div className="lovea-footer-intro">
            <Link to="/" onClick={top} aria-label="Lovea — Trang chủ">
              <LoveaBrand inverted />
            </Link>
            <p>
              Lời mời chân thành,
              <br />
              cho những khoảnh khắc đáng nhớ.
            </p>
          </div>
          <div>
            <h2>Sản phẩm</h2>
            <Link to="/mau-thiep">Mẫu thiệp cưới</Link>
            <Link to="/bang-gia">Bảng giá</Link>
            <Link to="/pages">Thiệp của tôi</Link>
          </div>
          <div>
            <h2>Về Lovea</h2>
            <Link to="/ve-lovea">Giới thiệu Lovea</Link>
            <Link to="/ho-tro">Cách tạo thiệp</Link>
            <Link to="/ho-tro">Câu hỏi thường gặp</Link>
          </div>
          <div>
            <h2>Tài nguyên</h2>
            <Link to="/huong-dan">Cẩm nang cưới</Link>
            <Link to="/huong-dan">Hướng dẫn sử dụng</Link>
            <Link to="/ho-tro">Trung tâm hỗ trợ</Link>
            <Link to="/phap-ly">Điều khoản & chính sách</Link>
          </div>
          <div className="lovea-footer-start">
            <h2>Bắt đầu cùng Lovea</h2>
            <p>
              Tìm tấm thiệp dành riêng
              <br />
              cho câu chuyện của hai bạn.
            </p>
            <Link to="/mau-thiep" className="lovea-footer-explore">
              Khám phá mẫu <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="lovea-footer-bottom">
          <span>© {copyrightYear} Lovea. Gửi lời yêu, giữ kỷ niệm.</span>
          <button onClick={top} aria-label="Về đầu trang">
            <ArrowUp size={19} />
          </button>
        </div>
      </div>
    </footer>
  );
}
