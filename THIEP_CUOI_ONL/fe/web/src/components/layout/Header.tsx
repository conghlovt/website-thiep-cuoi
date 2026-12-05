import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Menu, Sparkles, UserRound, X } from "lucide-react";
import { LoveaBrand } from "../../features/marketing/LoveaBrand";
import { useAccountSession } from "../../features/marketing/useAccountSession";
import { AccountMenu } from "../../features/account/AccountMenu";
import "../../styles/lovea-marketing.css";
import "../../styles/lovea-catalog-cinema.css";
import "../../styles/lovea-reference-header.css";
import "../../styles/lovea-account-header.css";

interface HeaderProps {
  onOpenQuickCreator: () => void;
  variant?: "default" | "about";
}
const nav = [
  { to: "/ve-lovea", label: "Về Lovea" },
  { to: "/mau-thiep", label: "Mẫu thiệp" },
  { to: "/bang-gia", label: "Bảng giá" },
  { to: "/ho-tro", label: "Hỗ trợ" },
];

export function Header({ onOpenQuickCreator, variant = "default" }: HeaderProps) {
  const { user, logout } = useAccountSession();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const isCatalog = location.pathname === "/mau-thiep";
  const isHome = location.pathname === "/";
  const isAccount = location.pathname === "/dang-nhap" || location.pathname === "/dang-ky";
  const hasDarkHero = ["/", "/mau-thiep", "/ve-lovea", "/bang-gia", "/ho-tro", "/huong-dan", "/phap-ly", "/pages"].includes(location.pathname) || location.pathname.startsWith("/mau-thiep/");
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!hasDarkHero || !header.current) return;
    const element = header.current;
    let armed = false;
    let touchY: number | undefined;
    const disarm = () => {
      if (!armed) return;
      armed = false;
      window.removeEventListener("wheel", wheel, true);
      window.removeEventListener("touchstart", touchStart, true);
      window.removeEventListener("touchmove", touchMove, true);
      window.removeEventListener("keydown", key);
    };
    const arm = () => {
      if (armed) return;
      armed = true;
      window.addEventListener("wheel", wheel, { passive: true, capture: true });
      window.addEventListener("touchstart", touchStart, { passive: true, capture: true });
      window.addEventListener("touchmove", touchMove, { passive: true, capture: true });
      window.addEventListener("keydown", key);
    };
    const apply = (scrolled: boolean) => {
      const value = String(scrolled);
      if (element.dataset.scrolled !== value) element.dataset.scrolled = value;
      if (scrolled) disarm(); else arm();
    };
    // Backing and lettering switch before the first downward gesture paints a
    // light section behind the transparent header. Native scrolling stays free.
    const wheel = (event: WheelEvent) => { if (event.deltaY > 0) apply(true); };
    const touchStart = (event: TouchEvent) => { touchY = event.touches[0]?.clientY; };
    const touchMove = (event: TouchEvent) => {
      const next = event.touches[0]?.clientY;
      if (next !== undefined && touchY !== undefined && next < touchY) apply(true);
      touchY = next;
    };
    const key = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (event.defaultPrevented || target?.closest('input,textarea,select,button,[contenteditable="true"],[role="dialog"]')) return;
      if (["PageDown", "ArrowDown", "End", " "].includes(event.key)) apply(true);
    };
    const scroll = () => apply(window.scrollY > 0);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { disarm(); window.removeEventListener("scroll", scroll); };
  }, [hasDarkHero]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", closeOutside, { passive: true });
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);
  const top = () => {
    setOpen(false);
    if (location.pathname === "/")
      window.scrollTo({
        top: 0,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };
  return (
    <header ref={header} className={`lovea-header lovea-reference-header${hasDarkHero ? " lovea-catalog-header" : ""}${variant === "about" ? " lovea-about-header" : ""}${isAccount ? " lovea-account-header" : ""}${isHome ? " lovea-home-header" : ""}`} data-lovea-region="R01">
      <a className="lovea-skip" href="#lovea-main">
        Đến nội dung chính
      </a>
      <div className="lovea-container lovea-header-inner">
        <Link
          className="lovea-brand-link"
          to="/"
          onClick={top}
          aria-label="Lovea — Trang chủ"
        >
          {hasDarkHero ? <><span className="catalog-header-live"><LoveaBrand /></span><span className="catalog-header-top" aria-hidden="true"><LoveaBrand inverted /></span></> : <LoveaBrand />}
        </Link>
        <nav className="lovea-desktop-nav" aria-label="Điều hướng chính">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={
                location.pathname.startsWith(item.to) ? "is-active" : undefined
              }
              aria-current={
                location.pathname.startsWith(item.to) ? "page" : undefined
              }
              onClick={() => setOpen(false)}
            >
              {hasDarkHero ? <><span className="catalog-header-live">{item.label}</span><span className="catalog-header-top" aria-hidden="true">{item.label}</span></> : item.label}
            </Link>
          ))}
        </nav>
        <div className="lovea-header-actions">
          {user ? (
            <AccountMenu user={user} onLogout={logout} onOpen={() => setOpen(false)} />
          ) : (
            <Link className="lovea-account" to="/dang-nhap" onClick={() => setOpen(false)}>
              <UserRound size={21} strokeWidth={1.5} aria-hidden="true" />
              Đăng nhập
            </Link>
          )}
          <Link className="lovea-button lovea-header-create" to="/mau-thiep" onClick={() => { setOpen(false); if (isCatalog) requestAnimationFrame(() => document.getElementById("lovea-catalog-results")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })); }}>
            <Sparkles size={21} strokeWidth={1.5} aria-hidden="true" />
            Tạo thiệp ngay <ArrowRight size={16} />
          </Link>
          <button
            className="lovea-menu-button"
            type="button"
            ref={menuButton}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="lovea-mobile-menu"
            aria-label={open ? "Đóng menu" : "Mở menu"}
          >
            {hasDarkHero ? <><span className="catalog-header-live" aria-hidden="true">{open ? <X size={23} /> : <Menu size={23} />}</span><span className="catalog-header-top" aria-hidden="true">{open ? <X size={23} /> : <Menu size={23} />}</span></> : open ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="lovea-mobile-menu"
          className="lovea-mobile-nav"
          aria-label="Điều hướng điện thoại"
        >
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={
                location.pathname.startsWith(item.to) ? "page" : undefined
              }
              onClick={() => {
                setOpen(false);
                if (item.to === "/") top();
              }}
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)}>Tài khoản của tôi <ArrowRight size={16} /></Link>
              <button
                onClick={() => {
                  setOpen(false);
                  onOpenQuickCreator();
                }}
              >
                Nháp trên thiết bị <ArrowRight size={16} />
              </button>
              <button
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <Link to="/dang-nhap" aria-current={location.pathname === "/dang-nhap" ? "page" : undefined} onClick={() => setOpen(false)}>
              Đăng nhập <ArrowRight size={16} />
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
