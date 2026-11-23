import { Link } from 'react-router-dom';
import { Globe, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#ddd6d6] bg-[#f7f5f5] pt-12 pb-24 text-[#161616] lg:pb-8">
      <div className="container mx-auto px-4">
        <div className="mb-10 grid grid-cols-2 gap-8 md:grid-cols-6">
          {/* Cột 1-2: Thương hiệu Chung Doi.com + Mạng xã hội + Bộ Công Thương */}
          <div className="col-span-2">
            <h2 className="mb-3 text-3xl font-bold">
              <span className="font-pattaya font-normal text-[#e11d48]">Chung Doi</span>
              <span className="text-[#161616]">.com</span>
            </h2>
            <p className="mb-5 max-w-xs text-sm leading-relaxed text-[#161616]/70">
              Làm thiệp cưới online sang trọng, không cần kỹ năng thiết kế. Đổi mẫu vẫn giữ thông tin, ghi tên riêng từng khách mời và theo dõi phản hồi dễ dàng.
            </p>

            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-4 text-[#161616]/60">
              <a
                href="https://www.facebook.com/chungdoithiepcuoi/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="transition-colors hover:text-[#e11d48]"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@chungdoithiepcuoi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="transition-colors hover:text-[#e11d48]"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42a2.51 2.51 0 0 0-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81a2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3-5.2 3z" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@chungdoithiepcuoi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="transition-colors hover:text-[#e11d48]"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/thiepcuoichungdoi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="transition-colors hover:text-[#e11d48]"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                </svg>
              </a>
              <a
                href="mailto:hello@chungdoi.com"
                aria-label="Email"
                className="transition-colors hover:text-[#e11d48]"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>

            {/* Đã xác nhận Bộ Công Thương */}
            <a
              href="https://online.gov.vn/nen-tang/b594e6d2-6f0e-4491-8979-85f17d481b54"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Đã xác nhận với Bộ Công Thương"
              title="Đã xác nhận với Bộ Công Thương"
              className="mt-5 inline-block"
            >
              <img
                alt="Đã xác nhận với Bộ Công Thương"
                loading="lazy"
                width={230}
                height={86}
                className="h-10 w-auto sm:h-11 lg:h-12"
                src="/legacy/chungdoi/chungdoi.com/_next/image.url_2Fimages_2Fda-xac-nhan-bo-cong-thuong.webp_w_640_q_75.webp"
              />
            </a>
          </div>

          {/* Cột 3: Sản phẩm */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#161616]">
              Sản phẩm
            </h3>
            <ul className="space-y-2 text-sm text-[#161616]/70">
              <li>
                <Link to="/mau-thiep" className="transition-colors hover:text-[#e11d48]">
                  Mẫu thiệp cưới
                </Link>
              </li>
              <li>
                <Link to="/bang-gia" className="transition-colors hover:text-[#e11d48]">
                  Bảng giá
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Hướng dẫn tạo thiệp
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 4: Công cụ */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#161616]">
              Công cụ
            </h3>
            <ul className="space-y-2 text-sm text-[#161616]/70">
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Tất cả công cụ
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Kế hoạch cưới 12 tháng
                </Link>
              </li>
              <li>
                <Link to="/mau-thiep" className="transition-colors hover:text-[#e11d48]">
                  Tạo ảnh báo hỷ
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Soạn tin nhắn mời cưới
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Lời chúc đám cưới
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 5: Tài nguyên */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#161616]">
              Tài nguyên
            </h3>
            <ul className="space-y-2 text-sm text-[#161616]/70">
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Cẩm nang cưới
                </Link>
              </li>
              <li>
                <a href="#customer-review-heading" className="transition-colors hover:text-[#e11d48]">
                  Đánh giá khách hàng
                </a>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Nhà hàng tiệc cưới
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Đối tác
                </Link>
              </li>
              <li>
                <Link to="/huong-dan" className="transition-colors hover:text-[#e11d48]">
                  Trung tâm trợ giúp
                </Link>
              </li>
              <li>
                <Link to="/bang-gia" className="transition-colors hover:text-[#e11d48]">
                  Hỗ trợ thanh toán
                </Link>
              </li>
              <li>
                <Link to="/bang-gia" className="transition-colors hover:text-[#e11d48]">
                  Đại lý
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 6: Pháp lý */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#161616]">
              Pháp lý
            </h3>
            <ul className="space-y-2 text-sm text-[#161616]/70">
              <li>
                <Link to="/phap-ly?tab=contact" className="transition-colors hover:text-[#e11d48]">
                  Thông tin doanh nghiệp
                </Link>
              </li>
              <li>
                <Link to="/phap-ly?tab=privacy" className="transition-colors hover:text-[#e11d48]">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link to="/phap-ly?tab=terms" className="transition-colors hover:text-[#e11d48]">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link to="/phap-ly?tab=refund" className="transition-colors hover:text-[#e11d48]">
                  Chính sách hoàn tiền
                </Link>
              </li>
              <li>
                <Link to="/phap-ly?tab=refund" className="transition-colors hover:text-[#e11d48]">
                  Chính sách thanh toán
                </Link>
              </li>
              <li>
                <Link to="/phap-ly?tab=contact" className="transition-colors hover:text-[#e11d48]">
                  Hỗ trợ trực tuyến
                </Link>
              </li>
              <li>
                <Link to="/phap-ly?tab=ip" className="transition-colors hover:text-[#e11d48]">
                  Giải quyết tranh chấp
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Dòng bản quyền dưới cùng */}
        <div className="flex flex-col gap-3 border-t border-[#ddd6d6] pt-6 text-sm text-[#161616]/60 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span>© 2026 Chung Đôi - Thiệp Cưới Online</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link
              to="/phap-ly?tab=cookie"
              className="py-1 whitespace-nowrap transition-colors hover:text-[#e11d48]"
            >
              Cài đặt cookie
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-[#161616]/60">
              <Globe className="h-4 w-4" />
              <span>Tiếng Việt</span>
            </span>
            <a
              href="mailto:hello@chungdoi.com"
              className="py-1 whitespace-nowrap transition-colors hover:text-[#e11d48]"
            >
              hello@chungdoi.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
