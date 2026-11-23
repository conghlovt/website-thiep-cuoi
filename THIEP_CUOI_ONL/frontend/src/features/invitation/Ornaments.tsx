import type { CSSProperties } from 'react';

/** Hạc bay — nét vàng mảnh, phong cách Trung Hoa cổ điển */
export function CraneIcon({ className, style, flip }: { className?: string; style?: CSSProperties; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 80"
      className={className}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* thân & cổ */}
      <path d="M18 44c10-2 22-1 32 3c6 2 12 3 18 1" />
      <path d="M68 48c6-3 10-9 13-16c2-5 6-8 11-8" />
      <path d="M92 24c3 0 5 1 6 3l8 1l-7 2" />
      <circle cx="94" cy="25.5" r="0.9" fill="currentColor" />
      {/* cánh trên */}
      <path d="M40 44c-2-12 4-26 18-36c-2 9-1 17 3 24" />
      <path d="M46 42c2-10 9-19 20-25c-3 7-3 13 0 19" />
      <path d="M52 44c4-7 10-12 18-14" />
      {/* cánh dưới */}
      <path d="M36 46c-8 6-18 9-28 9c8-4 13-8 16-12" />
      {/* đuôi & chân */}
      <path d="M18 44l-12-3l8 6" />
      <path d="M50 48l-14 22M54 48l-10 24" />
    </svg>
  );
}

/** Mây tường vân dùng trang trí góc */
export function CloudOrnament({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 50" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M10 40c-6 0-8-8-2-10c-1-7 8-10 12-5c2-8 14-9 16-1c6-4 14 0 12 7" />
      <path d="M20 30c0-4 5-5 7-2c1 3-2 5-4 4" />
      <path d="M48 31c8 0 10 9 2 9H10" />
      <path d="M58 40c-4-1-4-7 1-7c0-6 8-8 11-3c4-5 13-2 11 4c6 0 7 6 2 6z" />
      <path d="M68 33c1-3 5-3 6 0" />
    </svg>
  );
}

/** Hoa văn góc khung (lattice) */
export function CornerLattice({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
      <path d="M2 58V2h56" />
      <path d="M8 58V8h50" opacity="0.6" />
      <path d="M14 30V14h16v8h-8v8z" />
      <path d="M2 40h6M40 2v6" />
      <circle cx="14" cy="14" r="2" fill="currentColor" />
    </svg>
  );
}

/** Con dấu tròn Song Hỷ */
export function DoubleHappinessSeal({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="cl-spin-slow absolute inset-0 h-full w-full text-[#D6AD60]" aria-hidden="true">
        <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="41" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 4" />
      </svg>
      <span className="cl-han" style={{ fontSize: size * 0.52 }}>囍</span>
    </div>
  );
}

/** Đèn lồng nhỏ */
export function Lantern({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 30 60" className={className} style={style} aria-hidden="true">
      <line x1="15" y1="0" x2="15" y2="10" stroke="#D6AD60" strokeWidth="1" />
      <rect x="10" y="9" width="10" height="3" rx="1" fill="#D6AD60" />
      <ellipse cx="15" cy="26" rx="12" ry="14" fill="#A10E20" stroke="#D6AD60" strokeWidth="1" />
      <path d="M15 12v28M8 15c-3 7-3 15 0 22M22 15c3 7 3 15 0 22" stroke="#D6AD60" strokeWidth="0.6" fill="none" opacity="0.7" />
      <rect x="10" y="39" width="10" height="3" rx="1" fill="#D6AD60" />
      <path d="M12 42v14M15 42v16M18 42v14" stroke="#D6AD60" strokeWidth="0.8" />
    </svg>
  );
}

/** Con dấu Vòng hoa phong cách Floral / Romantic */
export function FloralWreathSeal({ initials = '&', size = 64, className }: { initials?: string; size?: number; className?: string }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="50" cy="50" r="46" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.75" />
        <circle cx="50" cy="50" r="40" strokeWidth="0.8" opacity="0.45" />
        <path d="M50 4 C48 10 52 14 50 18" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        <path d="M50 96 C48 90 52 86 50 82" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        <path d="M4 50 C10 48 14 52 18 50" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        <path d="M96 50 C90 48 86 52 82 50" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        <path d="M17 17 C22 20 23 25 25 28" strokeWidth="1" strokeLinecap="round" />
        <path d="M83 17 C78 20 77 25 75 28" strokeWidth="1" strokeLinecap="round" />
        <path d="M17 83 C22 80 23 75 25 72" strokeWidth="1" strokeLinecap="round" />
        <path d="M83 83 C78 80 77 75 75 72" strokeWidth="1" strokeLinecap="round" />
      </svg>
      <span className="cl-script font-bold text-center select-none text-[#F3D9A4]" style={{ fontSize: size * 0.38 }}>
        {initials}
      </span>
    </div>
  );
}

/** Con dấu Tối giản Monogram (Minimalist) */
export function MinimalistMonogramSeal({ initials = 'H · V', size = 64, className }: { initials?: string; size?: number; className?: string }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="8" y="8" width="84" height="84" rx="10" strokeWidth="1.2" />
        <rect x="14" y="14" width="72" height="72" rx="6" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.6" />
      </svg>
      <span className="cl-serif font-semibold tracking-widest uppercase select-none text-[#F3D9A4]" style={{ fontSize: size * 0.28 }}>
        {initials}
      </span>
    </div>
  );
}

/** Biểu tượng Kim cương hiện đại (Modern) */
export function ModernDiamondCrest({ initials = '&', size = 64, className }: { initials?: string; size?: number; className?: string }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" aria-hidden="true">
        <polygon points="50,4 96,50 50,96 4,50" strokeWidth="1.3" />
        <polygon points="50,12 88,50 50,88 12,50" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.6" />
        <circle cx="50" cy="50" r="28" strokeWidth="0.8" opacity="0.4" />
      </svg>
      <span className="cl-serif font-bold tracking-wider select-none text-[#F3D9A4]" style={{ fontSize: size * 0.32 }}>
        {initials}
      </span>
    </div>
  );
}

/** Huy hiệu Hoàng gia Sang trọng (Luxury) */
export function RoyalLuxuryCrest({ initials = '&', size = 64, className }: { initials?: string; size?: number; className?: string }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="50" cy="50" r="47" strokeWidth="1.4" />
        <circle cx="50" cy="50" r="42" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.7" />
        <path d="M38 22 L50 14 L62 22 L58 28 L42 28 Z" fill="currentColor" opacity="0.8" />
        <circle cx="50" cy="12" r="2.5" fill="currentColor" />
        <circle cx="36" cy="20" r="1.8" fill="currentColor" />
        <circle cx="64" cy="20" r="1.8" fill="currentColor" />
      </svg>
      <span className="cl-script font-bold select-none text-[#F3D9A4]" style={{ fontSize: size * 0.36, marginTop: size * 0.1 }}>
        {initials}
      </span>
    </div>
  );
}

