import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Sparkles, X } from 'lucide-react';

interface HeaderProps {
  onOpenQuickCreator: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Trang chủ' },
  { to: '/mau-thiep', label: 'Mẫu thiệp' },
  { to: '/pages', label: 'Thiệp của tôi' },
  { to: '/bang-gia', label: 'Bảng giá' },
  { to: '/huong-dan', label: 'Cẩm nang' },
  { to: '/phap-ly', label: 'Chính sách' },
];

export function Header({ onOpenQuickCreator }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      aria-label="Thanh điều hướng chính"
      className="fixed left-0 right-0 top-2 z-50 px-2.5 sm:px-6 lg:px-8"
      role="banner"
    >
      <div className="mx-auto max-w-7xl transition-all duration-300">
        {/* Thanh Capsule thủy tinh mờ ZenLove style */}
        <div className="flex h-14 items-center justify-between rounded-full border border-black/[0.08] bg-white/[0.78] px-4 shadow-[0_12px_35px_rgba(16,24,40,0.08)] backdrop-blur-[20px] backdrop-saturate-[1.8] transition-all duration-300 md:px-6">
          {/* 1. Logo thương hiệu */}
          <div className="flex shrink-0 items-center">
            <Link
              to="/"
              className="group relative flex items-center gap-2 cursor-pointer focus:outline-none"
              title="ChungĐôi.com - Nền tảng tạo thiệp cưới online cao cấp"
            >
              <img
                src="/legacy/chungdoi/chungdoi.com/_next/image.url_2Ficon.png_w_64_q_75.webp"
                alt="ChungĐôi.com"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-xl font-bold tracking-tight">
                <span className="font-pattaya font-normal text-[#e54153]">ChungĐôi</span>
                <span className="text-sm font-bold text-[#161616]">.com</span>
              </span>
            </Link>
          </div>

          {/* 2. Menu Điều hướng Desktop */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center">
            <ul className="flex items-center space-x-5 xl:space-x-7">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `whitespace-nowrap text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'font-bold text-[#e54153] scale-105'
                          : 'text-[#161616]/80 hover:text-[#e54153]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* 3. Nút Đăng nhập & CTA Tạo thiệp ngay (Desktop) */}
          <div className="hidden lg:flex shrink-0 items-center space-x-3 xl:space-x-4">
            <button
              type="button"
              onClick={onOpenQuickCreator}
              className="whitespace-nowrap px-3 py-2 text-sm font-medium text-[#161616]/80 transition-all duration-300 hover:scale-105 hover:text-[#e54153]"
            >
              Đăng nhập
            </button>
            <Link
              to="/mau-thiep"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#e54153] px-5 py-2 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:scale-105 hover:bg-[#d9363e] hover:shadow-lg"
            >
              <Sparkles className="h-4 w-4" />
              Khám phá mẫu thiệp
            </Link>
          </div>

          {/* 4. Controls trên Mobile */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/mau-thiep"
              className="inline-flex items-center gap-1 rounded-full bg-[#e54153] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#d9363e]"
            >
              Xem mẫu
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#161616] hover:bg-black/5 focus:outline-none transition-colors"
              aria-expanded={mobileMenuOpen}
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* 5. Menu Mobile Popup Glassmorphism */}
        {mobileMenuOpen && (
          <div className="mt-2 overflow-hidden rounded-3xl border border-black/[0.08] bg-white/[0.94] p-4 shadow-[0_16px_40px_rgba(16,24,40,0.14)] backdrop-blur-[24px] lg:hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <nav aria-label="Điều hướng di động" className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#e54153]/10 font-bold text-[#e54153]'
                        : 'text-[#161616] hover:bg-black/5 hover:text-[#e54153]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuickCreator();
                }}
                className="flex items-center justify-center rounded-full border border-black/10 bg-white/70 py-2.5 text-xs font-semibold text-[#161616] transition hover:bg-white"
              >
                Đăng nhập
              </button>
              <Link
                to="/mau-thiep"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#e54153] py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#d9363e]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Tạo thiệp ngay
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
