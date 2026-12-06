import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Copy, Check, Heart, MapPin, Music2, Send, VolumeX, X } from 'lucide-react';
import { WEDDING_MUSIC_TRACKS, buildVietQrUrl, type InvitationEditorData } from '../editor/editorConstants';
import { rsvpService, type PublicWishItem } from '../../services/rsvpService';
import type { WeddingTemplate } from '../../types/domain';
import {
  CloudOrnament,
  CornerLattice,
  CraneIcon,
  DoubleHappinessSeal,
  FloralWreathSeal,
  Lantern,
  MinimalistMonogramSeal,
  ModernDiamondCrest,
  RoyalLuxuryCrest,
} from './Ornaments';
import './chinese-luxury.css';

export interface ChineseLuxuryInvitationProps {
  data: InvitationEditorData;
  template?: WeddingTemplate;
  invitationId?: string;
  lunarDateLabel?: string;
  musicUrl?: string;
  guestName?: string;
  skipCover?: boolean;
}

const TemplateStyleContext = createContext<{ styleCategory: string; initials: string }>({
  styleCategory: 'TRADITIONAL',
  initials: 'H & V',
});

function SectionDividerSymbol({ styleCategory }: { styleCategory?: string }) {
  if (styleCategory === 'FLORAL') return <span className="text-base select-none">🌸</span>;
  if (styleCategory === 'ROMANTIC') return <span className="text-base text-[#D6AD60] select-none">♥</span>;
  if (styleCategory === 'MINIMALIST') return <span className="text-sm font-semibold tracking-widest text-[#D6AD60] select-none">✦</span>;
  if (styleCategory === 'MODERN') return <span className="text-sm text-[#D6AD60] select-none">◈</span>;
  if (styleCategory === 'ARTISTIC') return <span className="text-sm text-[#D6AD60] select-none">✧</span>;
  if (styleCategory === 'LUXURY') return <span className="text-base text-[#D6AD60] select-none">♚</span>;
  return <span className="cl-han text-xl select-none">囍</span>;
}

function TemplateSeal({
  styleCategory,
  initials,
  size = 74,
  className,
}: {
  styleCategory?: string;
  initials: string;
  size?: number;
  className?: string;
}) {
  switch (styleCategory) {
    case 'FLORAL':
    case 'ROMANTIC':
      return <FloralWreathSeal initials="&" size={size} className={className} />;
    case 'MINIMALIST':
      return <MinimalistMonogramSeal initials={initials} size={size} className={className} />;
    case 'MODERN':
    case 'ARTISTIC':
      return <ModernDiamondCrest initials="&" size={size} className={className} />;
    case 'LUXURY':
      return <RoyalLuxuryCrest initials="&" size={size} className={className} />;
    case 'TRADITIONAL':
    default:
      return <DoubleHappinessSeal size={size} className={className} />;
  }
}

function FallingPetals() {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 16 }).map((_, i) => (
        <span
          key={i}
          className="cl-falling-petal"
          style={{
            left: `${(i * 6.2) % 100}%`,
            animationDelay: `${(i * 0.6) % 5}s`,
            animationDuration: `${5.5 + (i % 4)}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- helpers ---------- */
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function parseDate(date: string, time?: string): Date | null {
  if (!date) return null;
  const d = new Date(`${date}T${time || '00:00'}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
function pad(n: number) {
  return String(n).padStart(2, '0');
}
function shortName(full: string, short?: string) {
  if (short?.trim()) return short.trim();
  const parts = full.trim().split(/\s+/);
  return parts.length <= 2 ? parts.join(' ') : parts.slice(-2).join(' ');
}

/* ---------- reveal on scroll ---------- */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.cl-reveal:not(.cl-in)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('cl-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('cl-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

function Reveal({ children, delay = 0, zoom, className = '' }: { children: ReactNode; delay?: number; zoom?: boolean; className?: string }) {
  return (
    <div className={`cl-reveal ${zoom ? 'cl-reveal-zoom' : ''} ${className}`} style={{ '--cl-delay': `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

/* ---------- light parallax ---------- */
function useParallax(factor = 0.15) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * factor;
        el.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [factor]);
  return ref;
}

function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  const { styleCategory } = useContext(TemplateStyleContext);
  return (
    <Reveal className="mb-8 text-center">
      <div className="cl-divider mx-auto mb-4 max-w-[220px]">
        <SectionDividerSymbol styleCategory={styleCategory} />
      </div>
      <h2 className="cl-pill text-[17px] sm:text-lg">{children}</h2>
      {sub && <p className="cl-serif mt-3 text-sm italic text-[#F3D9A4]/80">{sub}</p>}
    </Reveal>
  );
}

/* =================================================================== */
export function ChineseLuxuryInvitation({
  data,
  template,
  invitationId,
  lunarDateLabel,
  musicUrl,
  guestName,
  skipCover = false,
}: ChineseLuxuryInvitationProps) {
  const [coverPhase, setCoverPhase] = useState<'closed' | 'opening' | 'open'>(skipCover ? 'open' : 'closed');
  // Once bypassed, keep the cover open even if the prop is later removed.
  if (skipCover && coverPhase !== 'open') setCoverPhase('open');
  const opened = coverPhase !== 'closed';
  const coverGone = coverPhase === 'open';
  useReveal();

  useEffect(() => {
    if (coverPhase !== 'opening') return;
    const timer = window.setTimeout(() => setCoverPhase('open'), 1000);
    return () => window.clearTimeout(timer);
  }, [coverPhase]);

  /* --- Dynamic theme palette based on selected template --- */
  const themeStyles: CSSProperties = useMemo(() => {
    const primary = template?.colorCode || '#800018';
    const accent = template?.accentColor || '#d6ad60';

    if (template?.styleCategory === 'MODERN') {
      return {
        '--cl-wine': '#0c1420',
        '--cl-red': primary,
        '--cl-trad': '#1a293f',
        '--cl-gold': accent,
        '--cl-champ': '#f5f0eb',
        '--cl-cream': '#ffffff',
      } as CSSProperties;
    }
    if (template?.styleCategory === 'FLORAL') {
      return {
        '--cl-wine': '#3d1620',
        '--cl-red': primary,
        '--cl-trad': '#692636',
        '--cl-gold': accent,
        '--cl-champ': '#faece8',
        '--cl-cream': '#fffbf7',
      } as CSSProperties;
    }
    if (template?.styleCategory === 'MINIMALIST') {
      return {
        '--cl-wine': '#1f2024',
        '--cl-red': primary,
        '--cl-trad': '#343840',
        '--cl-gold': accent,
        '--cl-champ': '#f7f6f2',
        '--cl-cream': '#ffffff',
      } as CSSProperties;
    }
    if (template?.styleCategory === 'LUXURY') {
      return {
        '--cl-wine': '#2e0a12',
        '--cl-red': primary,
        '--cl-trad': '#591624',
        '--cl-gold': accent,
        '--cl-champ': '#fbf4ea',
        '--cl-cream': '#fffdfa',
      } as CSSProperties;
    }
    if (template?.styleCategory === 'ROMANTIC') {
      return {
        '--cl-wine': '#521828',
        '--cl-red': primary,
        '--cl-trad': '#8b263d',
        '--cl-gold': accent,
        '--cl-champ': '#fdf0ef',
        '--cl-cream': '#fffafa',
      } as CSSProperties;
    }
    if (template?.styleCategory === 'ARTISTIC') {
      return {
        '--cl-wine': '#2d2420',
        '--cl-red': primary,
        '--cl-trad': '#5a4236',
        '--cl-gold': accent,
        '--cl-champ': '#f7f1e8',
        '--cl-cream': '#fffdf9',
      } as CSSProperties;
    }
    // Default TRADITIONAL
    return {
      '--cl-wine': '#65000f',
      '--cl-red': primary,
      '--cl-trad': '#a10e20',
      '--cl-gold': accent,
      '--cl-champ': '#f3d9a4',
      '--cl-cream': '#fff8ed',
    } as CSSProperties;
  }, [template]);

  /* --- derived data --- */
  const groomShort = shortName(data.groomFullName, data.groomShortName);
  const brideShort = shortName(data.brideFullName, data.brideShortName);
  const left = data.brideFirst
    ? { order: data.brideBirthOrder, name: brideShort, full: data.brideFullName }
    : { order: data.groomBirthOrder, name: groomShort, full: data.groomFullName };
  const right = data.brideFirst
    ? { order: data.groomBirthOrder, name: groomShort, full: data.groomFullName }
    : { order: data.brideBirthOrder, name: brideShort, full: data.brideFullName };

  const partyDate = parseDate(data.date, data.time);
  const dateDots = partyDate ? `${pad(partyDate.getDate())} · ${pad(partyDate.getMonth() + 1)} · ${partyDate.getFullYear()}` : '';

  const photos = useMemo(() => {
    const list = data.showGallery ? data.galleryImages.filter(Boolean) : [];
    return list.length ? list : [data.heroPhoto, data.groomPhoto, data.bridePhoto].filter(Boolean);
  }, [data.showGallery, data.galleryImages, data.heroPhoto, data.groomPhoto, data.bridePhoto]);
  const heroPhoto = data.heroPhoto || photos[0] || '';

  /* --- music --- */
  const trackUrl = musicUrl || WEDDING_MUSIC_TRACKS.find((t) => t.id === data.musicTrackId)?.url;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const toggleMusic = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else {
      a.pause();
      setPlaying(false);
    }
  }, []);

  const handleOpen = () => {
    if (coverPhase !== 'closed') return;
    setCoverPhase('opening');
    const a = audioRef.current;
    if (a) a.play().then(() => setPlaying(true)).catch(() => undefined);
  };

  const isTraditional = !template?.styleCategory || template.styleCategory === 'TRADITIONAL';
  const initials = `${data.groomShortName?.[0] || 'H'} · ${data.brideShortName?.[0] || 'V'}`;

  return (
    <TemplateStyleContext.Provider value={{ styleCategory: template?.styleCategory || 'TRADITIONAL', initials }}>
      <div
        className="cl-root relative"
        data-style={template?.styleCategory || 'TRADITIONAL'}
        data-source={template?.source || 'CINELOVE'}
        style={themeStyles}
      >
        {trackUrl && <audio ref={audioRef} src={trackUrl} loop preload="none" />}
        {template?.styleCategory === 'FLORAL' && <FallingPetals />}

        {/* ===== Cover (tap to open) ===== */}
        {!coverGone && (
          <div className={`absolute inset-0 z-50 flex items-center justify-center ${opened ? 'cl-cover-exit' : ''}`} style={{ backgroundColor: 'var(--cl-wine)' }}>
            <div className="cl-phone flex w-full flex-col items-center justify-center px-8 text-center">
              {isTraditional && (
                <>
                  <Lantern className="cl-float absolute top-0 left-6 h-24 w-12" />
                  <Lantern className="cl-float-rev absolute top-0 right-6 h-20 w-10" />
                </>
              )}
              <p className="cl-serif cl-tracking text-[11px] text-[#F3D9A4]/80">{data.envelopeGreeting?.toUpperCase() || 'KÍNH MỜI'}</p>
              {guestName && <p className="cl-script mt-3 text-4xl text-[#F3D9A4]">{guestName}</p>}
              <div className="my-10">
                <TemplateSeal
                  styleCategory={template?.styleCategory}
                  initials={initials}
                  size={140}
                  className="cl-glow"
                />
              </div>
              <p className="cl-serif cl-tracking text-xs text-[#D6AD60]">THE WEDDING OF</p>
              <p className="cl-script mt-3 text-[44px] leading-tight cl-gold-text">
                {left.name} <span className="text-3xl">&</span> {right.name}
              </p>
              <p className="cl-serif mt-2 tracking-[0.25em] text-[#F3D9A4]/90">{dateDots}</p>
              <button type="button" onClick={handleOpen} className="cl-btn mt-12 cursor-pointer shadow-lg hover:scale-105 active:scale-95 transition">
                <Heart className="h-4 w-4" /> Mở thiệp
              </button>
            </div>
          </div>
        )}

        <div className="cl-phone">
          {/* ===== Music button ===== */}
          {trackUrl && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'}
              className="fixed right-4 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#D6AD60] bg-[#65000F]/90 text-[#F3D9A4] shadow-lg backdrop-blur sm:right-[calc(50%-224px)] cursor-pointer"
            >
              {playing ? <Music2 className="cl-music-spin h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>
          )}

          <Hero data={data} left={left} right={right} heroPhoto={heroPhoto} dateDots={dateDots} partyDate={partyDate} lunar={lunarDateLabel} />

          {/* Chân dung cá nhân Cô dâu & Chú rể */}
          <BrideAndGroomProfiles data={data} left={left} right={right} />

          <WeddingInfo data={data} partyDate={partyDate} lunar={lunarDateLabel} />
          {photos.length > 0 && <Gallery photos={photos} />}
          <Letter data={data} left={left} right={right} partyDate={partyDate} />
          {data.showCountdown && partyDate && <Countdown target={partyDate} />}

          {/* Hộp mừng cưới & Mã VietQR */}
          {data.showBank && data.bankAccounts && data.bankAccounts.length > 0 && (
            <BankGiftSection data={data} />
          )}

          {data.showRsvp && <Rsvp data={data} invitationId={invitationId} defaultName={guestName} />}
          <ThankYou data={data} left={left} right={right} photo={photos[photos.length - 1] || heroPhoto} />
        </div>
      </div>
    </TemplateStyleContext.Provider>
  );
}

/* =================================================================== */
type Person = { order: string; name: string; full: string };

function Hero({ data, left, right, heroPhoto, dateDots, partyDate, lunar }: { data: InvitationEditorData; left: Person; right: Person; heroPhoto: string; dateDots: string; partyDate: Date | null; lunar?: string }) {
  const photoRef = useParallax(0.06);
  const { styleCategory, initials } = useContext(TemplateStyleContext);
  const isTraditional = !styleCategory || styleCategory === 'TRADITIONAL';

  return (
    <section className="relative px-6 pt-8 pb-14 text-center">
      {isTraditional && (
        <>
          <CornerLattice className="absolute top-3 left-3 h-10 w-10 text-[#D6AD60]/60" />
          <CornerLattice className="absolute top-3 right-3 h-10 w-10 -scale-x-100 text-[#D6AD60]/60" />
        </>
      )}

      <Reveal>
        <p className="cl-serif cl-tracking text-[10px] text-[#F3D9A4]/80">WELCOME TO OUR WEDDING</p>
      </Reveal>

      {/* names + Seal */}
      <div className="relative mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Reveal delay={150}>
          <p className="cl-serif text-[10px] tracking-[0.2em] text-[#F3D9A4]/70 uppercase">{left.order}</p>
          <p className="cl-serif mt-1 text-[19px] font-bold tracking-wider text-[#F3D9A4] uppercase">{left.name}</p>
        </Reveal>
        <Reveal delay={300} zoom>
          <TemplateSeal styleCategory={styleCategory} initials={initials} size={74} className="cl-glow" />
        </Reveal>
        <Reveal delay={450}>
          <p className="cl-serif text-[10px] tracking-[0.2em] text-[#F3D9A4]/70 uppercase">{right.order}</p>
          <p className="cl-serif mt-1 text-[19px] font-bold tracking-wider text-[#F3D9A4] uppercase">{right.name}</p>
        </Reveal>
      </div>

      {/* cranes */}
      {isTraditional && (
        <>
          <CraneIcon className="cl-float pointer-events-none absolute top-[150px] left-1 h-14 w-20 text-[#D6AD60]" />
          <CraneIcon flip className="cl-float-rev pointer-events-none absolute top-[132px] right-1 h-12 w-[72px] text-[#D6AD60]" />
        </>
      )}

      <Reveal delay={550}>
        <p className="cl-serif mt-6 text-[11px] italic tracking-[0.35em] text-[#D6AD60]">— THE WEDDING OF —</p>
      </Reveal>

      {/* arch photo */}
      <Reveal delay={650} zoom className="relative mx-auto mt-5 w-[86%] max-w-[360px]">
        <div className="cl-arch">
          <div className="cl-arch-inner">
            <div ref={photoRef} className="absolute -inset-y-6 inset-x-0">
              {heroPhoto && <img src={heroPhoto} alt={`${left.full} & ${right.full}`} className="cl-fade-img" loading="eager" />}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#65000F]/70 to-transparent" />
          </div>
        </div>
        {isTraditional && (
          <>
            <CloudOrnament className="absolute -bottom-3 -left-6 h-10 w-20 text-[#D6AD60]" />
            <CloudOrnament className="absolute -bottom-3 -right-6 h-10 w-20 -scale-x-100 text-[#D6AD60]" />
          </>
        )}
      </Reveal>

      <Reveal delay={200}>
        <h1 className="cl-script mt-10 text-[46px] leading-[1.1] cl-gold-text">{left.full}</h1>
        <p className="cl-serif my-1 text-2xl italic text-[#D6AD60]">&</p>
        <h1 className="cl-script text-[46px] leading-[1.1] cl-gold-text">{right.full}</h1>
      </Reveal>

      {partyDate && (
        <Reveal delay={300} className="mt-8">
          <div className="mx-auto flex max-w-[300px] items-center justify-center gap-4 text-[#F3D9A4]">
            <span className="cl-serif flex-1 border-y border-[#D6AD60]/60 py-2 text-xs tracking-[0.2em] uppercase">{WEEKDAYS[partyDate.getDay()]}</span>
            <span className="cl-serif text-5xl font-semibold leading-none cl-gold-text">{pad(partyDate.getDate())}</span>
            <span className="cl-serif flex-1 border-y border-[#D6AD60]/60 py-2 text-xs tracking-[0.2em]">THÁNG {pad(partyDate.getMonth() + 1)}</span>
          </div>
          <p className="cl-serif mt-3 text-lg tracking-[0.3em] text-[#F3D9A4]">{partyDate.getFullYear()}</p>
          {lunar && <p className="cl-serif mt-1 text-sm italic text-[#F3D9A4]/70">({lunar})</p>}
          {!lunar && dateDots && <p className="sr-only">{dateDots}</p>}
        </Reveal>
      )}
      {data.customEventHeadingEnabled && data.eventHeading && (
        <Reveal className="mt-6">
          <p className="cl-serif whitespace-pre-line text-sm tracking-[0.15em] text-[#F3D9A4]/85">{data.eventHeading}</p>
        </Reveal>
      )}
    </section>
  );
}

/* =================================================================== */
function BrideAndGroomProfiles({ data, left, right }: { data: InvitationEditorData; left: Person; right: Person }) {
  const groomImg = data.groomPhoto;
  const brideImg = data.bridePhoto;

  const first = data.brideFirst
    ? { role: 'CÔ DÂU', order: data.brideBirthOrder, name: data.brideFullName, short: left.name, photo: brideImg, address: data.brideAddress }
    : { role: 'CHÚ RỂ', order: data.groomBirthOrder, name: data.groomFullName, short: left.name, photo: groomImg, address: data.groomAddress };

  const second = data.brideFirst
    ? { role: 'CHÚ RỂ', order: data.groomBirthOrder, name: data.groomFullName, short: right.name, photo: groomImg, address: data.groomAddress }
    : { role: 'CÔ DÂU', order: data.brideBirthOrder, name: data.brideFullName, short: right.name, photo: brideImg, address: data.brideAddress };

  return (
    <section className="relative px-5 py-12">
      <SectionTitle sub="Hai mảnh ghép hoàn hảo của cuộc đời">CHÚ RỂ & CÔ DÂU</SectionTitle>

      <div className="grid grid-cols-2 gap-3.5">
        {/* Nhân vật thứ nhất */}
        <Reveal delay={150} className="cl-card flex flex-col items-center p-4 text-center">
          <div className="relative mb-3 h-28 w-28 overflow-hidden rounded-full border-2 border-[#D6AD60] shadow-md sm:h-32 sm:w-32 bg-[#4a000b]">
            <img
              src={first.photo}
              alt={first.name}
              className="h-full w-full object-cover transition duration-500 hover:scale-105"
            />
          </div>
          <span className="cl-serif text-[10px] font-bold tracking-[0.2em] text-[#D6AD60] uppercase">
            {first.role}
          </span>
          <p className="cl-serif mt-0.5 text-[11px] italic text-[#F3D9A4]/75">{first.order}</p>
          <h3 className="cl-serif mt-1 text-sm sm:text-base font-bold text-[#F3D9A4] leading-snug">
            {first.name}
          </h3>
          {first.address && (
            <p className="mt-2 text-[10.5px] leading-tight text-[#F3D9A4]/60 line-clamp-2">
              {first.address}
            </p>
          )}
        </Reveal>

        {/* Nhân vật thứ hai */}
        <Reveal delay={300} className="cl-card flex flex-col items-center p-4 text-center">
          <div className="relative mb-3 h-28 w-28 overflow-hidden rounded-full border-2 border-[#D6AD60] shadow-md sm:h-32 sm:w-32 bg-[#4a000b]">
            <img
              src={second.photo}
              alt={second.name}
              className="h-full w-full object-cover transition duration-500 hover:scale-105"
            />
          </div>
          <span className="cl-serif text-[10px] font-bold tracking-[0.2em] text-[#D6AD60] uppercase">
            {second.role}
          </span>
          <p className="cl-serif mt-0.5 text-[11px] italic text-[#F3D9A4]/75">{second.order}</p>
          <h3 className="cl-serif mt-1 text-sm sm:text-base font-bold text-[#F3D9A4] leading-snug">
            {second.name}
          </h3>
          {second.address && (
            <p className="mt-2 text-[10.5px] leading-tight text-[#F3D9A4]/60 line-clamp-2">
              {second.address}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* =================================================================== */
function WeddingInfo({ data, partyDate, lunar }: { data: InvitationEditorData; partyDate: Date | null; lunar?: string }) {
  const mapQuery = data.mapAddress || data.address;
  const mapLink = /^https?:\/\//.test(mapQuery) ? mapQuery : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const embed = /^https?:\/\//.test(mapQuery) ? '' : `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;

  const family = (title: string, father: string, mother: string, address: string, side: string) => (
    <div className="px-2 text-center">
      <p className="cl-serif text-[11px] tracking-[0.25em] text-[#D6AD60] uppercase">{side}</p>
      <p className="cl-serif mt-2 text-sm italic text-[#F3D9A4]/80">{title}</p>
      <p className="cl-serif mt-1 text-[17px] font-bold text-[#F3D9A4]">{father}</p>
      <p className="cl-serif text-[17px] font-bold text-[#F3D9A4]">{mother}</p>
      {address && <p className="mt-2 text-[11.5px] leading-relaxed text-[#F3D9A4]/65">{address}</p>}
    </div>
  );

  return (
    <section className="relative px-5 py-14">
      <SectionTitle>{data.ceremonyInfoTitle || 'THÔNG TIN LỄ CƯỚI'}</SectionTitle>

      {data.showFamilyInfo && (
        <Reveal className="cl-card mb-8 px-3 py-7">
          <div className="grid grid-cols-[1fr_1px_1fr] gap-2">
            {data.brideFirst
              ? family(data.brideParentTitle, data.brideFather, data.brideMother, data.brideAddress, 'Nhà gái')
              : family(data.groomParentTitle, data.groomFather, data.groomMother, data.groomAddress, 'Nhà trai')}
            <div className="bg-gradient-to-b from-transparent via-[#D6AD60]/60 to-transparent" />
            {data.brideFirst
              ? family(data.groomParentTitle, data.groomFather, data.groomMother, data.groomAddress, 'Nhà trai')
              : family(data.brideParentTitle, data.brideFather, data.brideMother, data.brideAddress, 'Nhà gái')}
          </div>
        </Reveal>
      )}

      {!data.hideAnnouncement && data.customAnnouncementText && (
        <Reveal className="mb-8 px-4 text-center">
          <p className="cl-serif text-[15px] italic leading-relaxed text-[#F3D9A4]/85">“{data.customAnnouncementText}”</p>
        </Reveal>
      )}

      {/* Ceremonies */}
      <div className="space-y-4">
        {data.ceremonies.map((c, i) => {
          const d = parseDate(c.date, c.time);
          return (
            <Reveal key={c.id} delay={i * 120} className="cl-card px-5 py-6 text-center">
              <p className="cl-serif whitespace-pre-line text-[13px] font-semibold tracking-[0.12em] text-[#D6AD60]">{c.header}</p>
              {d && (
                <p className="cl-serif mt-3 text-[#F3D9A4]">
                  <span className="text-2xl font-semibold">{c.time}</span>
                  <span className="mx-3 text-[#D6AD60]">|</span>
                  <span className="text-base">{WEEKDAYS[d.getDay()]}, {pad(d.getDate())}.{pad(d.getMonth() + 1)}.{d.getFullYear()}</span>
                </p>
              )}
            </Reveal>
          );
        })}

        {data.showParty && (
          <Reveal className="cl-card overflow-hidden px-5 pt-7 pb-6 text-center">
            <p className="cl-serif text-[13px] font-semibold tracking-[0.12em] text-[#D6AD60]">{data.receptionInfoTitle}</p>
            {partyDate && (
              <div className="mt-4 flex items-center justify-center gap-3 text-[#F3D9A4]">
                <Clock className="h-4 w-4 text-[#D6AD60]" />
                <span className="cl-serif text-3xl font-semibold cl-gold-text">{data.time}</span>
                <span className="text-[#D6AD60]">·</span>
                <CalendarDays className="h-4 w-4 text-[#D6AD60]" />
                <span className="cl-serif text-lg">{pad(partyDate.getDate())}.{pad(partyDate.getMonth() + 1)}.{partyDate.getFullYear()}</span>
              </div>
            )}
            {lunar && <p className="cl-serif mt-1 text-sm italic text-[#F3D9A4]/70">Nhằm ngày {lunar}</p>}

            {data.showReceptionTimes && (
              <div className="mx-auto mt-5 grid max-w-[280px] grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-xl border border-[#D6AD60]/40 py-2">
                  <p className="text-[#F3D9A4]/60">Đón khách</p>
                  <p className="cl-serif text-lg font-semibold text-[#F3D9A4]">{data.guestReceptionTime}</p>
                </div>
                <div className="rounded-xl border border-[#D6AD60]/40 py-2">
                  <p className="text-[#F3D9A4]/60">Khai tiệc</p>
                  <p className="cl-serif text-lg font-semibold text-[#F3D9A4]">{data.banquetTime}</p>
                </div>
              </div>
            )}

            <div className="cl-divider mx-auto my-6 max-w-[200px]">
              <MapPin className="h-4 w-4" />
            </div>
            <p className="cl-serif text-xl font-bold text-[#F3D9A4]">{data.partyVenueTitle}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-[#F3D9A4]/70">{data.address}</p>

            {data.showMap && embed && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#D6AD60]/50">
                <iframe title="Bản đồ địa điểm" src={embed} className="h-48 w-full border-0 grayscale-[30%] sepia-[25%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            )}
            {data.showMap && (
              <a href={mapLink} target="_blank" rel="noopener noreferrer" className="cl-btn mt-5 inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Xem bản đồ chỉ đường
              </a>
            )}
          </Reveal>
        )}
      </div>

      {data.showTimeline && data.timelineEvents.length > 0 && (
        <Reveal className="mt-10">
          <p className="cl-serif mb-5 text-center text-sm font-semibold tracking-[0.25em] text-[#D6AD60]">{data.timelineTitle}</p>
          <ol className="relative mx-auto max-w-[340px] border-l border-[#D6AD60]/50 pl-6">
            {data.timelineEvents.map((ev) => (
              <li key={ev.id} className="relative mb-5 last:mb-0">
                <span className="absolute top-1.5 -left-[29px] h-2.5 w-2.5 rotate-45 border border-[#D6AD60] bg-[#800018]" />
                <p className="cl-serif text-lg font-semibold text-[#F3D9A4]">{ev.time}</p>
                <p className="text-[13px] text-[#F3D9A4]/75">{ev.label}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      )}
    </section>
  );
}

/* =================================================================== */
function Gallery({ photos }: { photos: string[] }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    if (photos.length < 2 || lightbox !== null) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % photos.length), 4500);
    return () => window.clearInterval(t);
  }, [photos.length, lightbox]);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === 'ArrowLeft') setLightbox((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, photos.length]);

  const touchX = useRef<number | null>(null);
  const rest = photos.slice(0, 7);

  return (
    <section className="relative px-5 py-14">
      <SectionTitle sub="Những khoảnh khắc yêu thương">ALBUM ẢNH CƯỚI</SectionTitle>

      {/* featured crossfade */}
      <Reveal zoom>
        <button type="button" onClick={() => setLightbox(active)} className="cl-frame-scallop relative block w-full cursor-pointer">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#65000F]">
            {photos.map((src, i) => (
              <img
                key={src + i}
                src={src}
                alt={`Ảnh cưới ${i + 1}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                className="absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ease-out"
                style={{ opacity: i === active ? 1 : 0, transform: i === active ? 'scale(1)' : 'scale(1.05)' }}
              />
            ))}
          </div>
        </button>
        <div className="mt-3 flex justify-center gap-1.5">
          {photos.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ảnh ${i + 1}`}
              onClick={() => setActive(i)}
              className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${i === active ? 'w-6 bg-[#F3D9A4]' : 'w-1.5 bg-[#D6AD60]/40'}`}
            />
          ))}
        </div>
      </Reveal>

      {/* editorial grid */}
      <div className="mt-6 grid grid-cols-6 gap-2.5">
        {rest.map((src, i) => {
          const layout = ['col-span-3 row-span-2 aspect-[3/4.3]', 'col-span-3 aspect-[4/3]', 'col-span-3 aspect-[4/3]', 'col-span-2 aspect-square', 'col-span-2 aspect-square', 'col-span-2 aspect-square', 'col-span-6 aspect-[16/9]'][i % 7];
          return (
            <Reveal key={src + i} delay={(i % 3) * 120} className={`${layout} ${i === 0 ? 'row-span-2' : ''}`}>
              <button type="button" onClick={() => setLightbox(i)} className="cl-gallery-item block h-full w-full overflow-hidden rounded-2xl border border-[#D6AD60]/40 cursor-pointer">
                <img src={src} alt={`Ảnh cưới ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
              </button>
            </Reveal>
          );
        })}
      </div>

      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2a0006]/95 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) setLightbox((i) => (i === null ? i : (i + (dx < 0 ? 1 : -1) + photos.length) % photos.length));
            touchX.current = null;
          }}
          role="dialog"
          aria-modal="true"
        >
          <img key={lightbox} src={photos[lightbox]} alt="" className="cl-fade-img max-h-[86vh] max-w-[94vw] rounded-xl border border-[#D6AD60]/50 object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label="Đóng" className="absolute top-4 right-4 rounded-full border border-[#D6AD60]/60 p-2 text-[#F3D9A4] cursor-pointer" onClick={() => setLightbox(null)}>
            <X className="h-5 w-5" />
          </button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label="Ảnh trước" className="absolute left-3 rounded-full border border-[#D6AD60]/60 bg-black/30 p-2 text-[#F3D9A4] cursor-pointer" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + photos.length) % photos.length); }}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Ảnh sau" className="absolute right-3 rounded-full border border-[#D6AD60]/60 bg-black/30 p-2 text-[#F3D9A4] cursor-pointer" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % photos.length); }}>
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <p className="cl-serif absolute bottom-5 text-sm tracking-[0.3em] text-[#F3D9A4]/80">{lightbox + 1} / {photos.length}</p>
        </div>
      )}
    </section>
  );
}

/* =================================================================== */
function Letter({ data, left, right, partyDate }: { data: InvitationEditorData; left: Person; right: Person; partyDate: Date | null }) {
  const { styleCategory } = useContext(TemplateStyleContext);
  const isTraditional = !styleCategory || styleCategory === 'TRADITIONAL';

  return (
    <section className="relative px-5 py-14">
      <Reveal zoom className="cl-letter px-7 py-12 text-center">
        {isTraditional && (
          <>
            <CornerLattice className="absolute top-5 left-5 h-8 w-8 text-[#800018]/70" />
            <CornerLattice className="absolute top-5 right-5 h-8 w-8 -scale-x-100 text-[#800018]/70" />
            <CornerLattice className="absolute bottom-5 left-5 h-8 w-8 -scale-y-100 text-[#800018]/70" />
            <CornerLattice className="absolute right-5 bottom-5 h-8 w-8 -scale-100 text-[#800018]/70" />
          </>
        )}

        <div className="flex justify-center mb-1">
          <SectionDividerSymbol styleCategory={styleCategory} />
        </div>
        <p className="cl-serif cl-tracking mt-4 text-[11px] text-[#800018]/80">THƯ MỜI</p>
        <h3 className="cl-serif mt-3 text-[22px] font-bold leading-snug text-[#800018]">Trân trọng kính mời</h3>
        <p className="cl-script mt-1 text-3xl text-[#A10E20]">Quý khách cùng gia đình</p>

        <div className="mx-auto my-6 h-px w-24 bg-gradient-to-r from-transparent via-[#800018]/60 to-transparent" />

        <p className="cl-serif text-[15.5px] leading-[1.8] text-[#65000F]/90">
          Đến dự bữa tiệc thân mật chung vui cùng gia đình chúng tôi, mừng ngày hai con
        </p>
        <p className="cl-script mt-4 text-[38px] leading-tight text-[#800018]">{left.name}</p>
        <p className="cl-serif text-lg italic text-[#A10E20]">&</p>
        <p className="cl-script text-[38px] leading-tight text-[#800018]">{right.name}</p>
        <p className="cl-serif mt-4 text-[15.5px] leading-[1.8] text-[#65000F]/90">
          chính thức nên duyên vợ chồng. Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao của gia đình chúng tôi.
        </p>
        {partyDate && (
          <p className="cl-serif mt-6 text-sm font-semibold tracking-[0.2em] text-[#800018]">
            {data.time} · {WEEKDAYS[partyDate.getDay()].toUpperCase()} · {pad(partyDate.getDate())}.{pad(partyDate.getMonth() + 1)}.{partyDate.getFullYear()}
          </p>
        )}
        <p className="mt-1 text-[12.5px] text-[#65000F]/70">{data.partyVenueTitle}</p>
      </Reveal>
    </section>
  );
}

/* =================================================================== */
function Countdown({ target }: { target: Date }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  const units = [
    { label: 'Ngày', value: Math.floor(diff / 86400000) },
    { label: 'Giờ', value: Math.floor((diff / 3600000) % 24) },
    { label: 'Phút', value: Math.floor((diff / 60000) % 60) },
    { label: 'Giây', value: Math.floor((diff / 1000) % 60) },
  ];
  return (
    <section className="relative px-5 py-14 text-center">
      <SectionTitle sub={diff === 0 ? 'Hôm nay là ngày trọng đại!' : 'Hạnh phúc đang đến thật gần'}>ĐẾM NGƯỢC NGÀY CƯỚI</SectionTitle>
      <Reveal className="grid grid-cols-4 gap-2.5">
        {units.map((u) => (
          <div key={u.label} className="cl-count py-4">
            <span key={u.value} className="cl-tick cl-serif block text-[32px] font-semibold leading-none cl-gold-text">{pad(u.value)}</span>
            <span className="mt-2 block text-[10.5px] tracking-[0.2em] text-[#F3D9A4]/70 uppercase">{u.label}</span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* =================================================================== */
function BankGiftSection({ data }: { data: InvitationEditorData }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="relative px-5 py-14 text-center">
      <SectionTitle sub="Gửi gắm lời chúc phúc & món quà mừng">
        {data.giftBoxTitle || 'HỘP MỪNG CƯỚI'}
      </SectionTitle>

      <div className="space-y-4">
        {data.bankAccounts.map((acc, i) => {
          const qrUrl = buildVietQrUrl(acc.bankBin, acc.accountNumber, acc.accountName);
          const isCopied = copiedId === acc.id;
          return (
            <Reveal key={acc.id} delay={i * 120} className="cl-card p-5 text-center">
              <span className="cl-serif text-xs font-bold tracking-[0.15em] text-[#D6AD60] uppercase">
                {acc.label || 'Mừng cưới'}
              </span>

              {qrUrl && (
                <div className="mx-auto my-3 flex justify-center">
                  <div className="rounded-xl border border-[#D6AD60]/40 bg-white p-2 shadow-inner">
                    <img
                      src={qrUrl}
                      alt={`VietQR ${acc.bankName}`}
                      className="h-44 w-44 object-contain"
                    />
                  </div>
                </div>
              )}

              <p className="cl-serif text-sm font-semibold text-[#F3D9A4]">
                {acc.bankName}
              </p>
              <div className="mt-1 flex items-center justify-center gap-2">
                <span className="font-mono text-base font-bold tracking-wider text-[#FFF8ED]">
                  {acc.accountNumber}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(acc.id, acc.accountNumber)}
                  className="rounded-md border border-[#D6AD60]/50 bg-[#D6AD60]/20 px-2 py-0.5 text-[11px] font-medium text-[#F3D9A4] hover:bg-[#D6AD60]/30 transition cursor-pointer flex items-center gap-1"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              </div>
              <p className="cl-serif mt-1 text-xs uppercase tracking-wide text-[#F3D9A4]/80">
                Chủ TK: {acc.accountName}
              </p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* =================================================================== */
function Rsvp({ data, invitationId, defaultName }: { data: InvitationEditorData; invitationId?: string; defaultName?: string }) {
  const { styleCategory, initials } = useContext(TemplateStyleContext);
  const isTraditional = !styleCategory || styleCategory === 'TRADITIONAL';
  const [name, setName] = useState(defaultName ?? '');
  const [status, setStatus] = useState<'ATTENDING' | 'DECLINED'>('ATTENDING');
  const [count, setCount] = useState(1);
  const [wish, setWish] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [wishes, setWishes] = useState<PublicWishItem[]>([]);
  const max = data.rsvpMaxGuestCount || 10;

  useEffect(() => {
    if (!invitationId || !data.showGuestbook) return;
    rsvpService.getPublicWishes(invitationId).then(setWishes).catch(() => undefined);
  }, [invitationId, data.showGuestbook]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng nhập tên của bạn');
      return;
    }
    setError('');
    setState('sending');
    try {
      if (invitationId) {
        const res = await rsvpService.submitRsvp({
          invitationId,
          respondentName: name.trim(),
          attendanceStatus: status,
          attendeeCount: status === 'ATTENDING' ? count : 0,
          wishMessage: wish.trim() || undefined,
        });
        if (res && 'id' in res && res.wishMessage) setWishes((w) => [res, ...w]);
      } else {
        await new Promise((r) => setTimeout(r, 600));
        if (wish.trim())
          setWishes((w) => [{ id: String(Date.now()), invitationId: '', respondentName: name.trim(), attendanceStatus: status, attendeeCount: count, wishMessage: wish.trim(), isWishPublic: true, createdAt: new Date().toISOString() }, ...w]);
      }
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gửi xác nhận thất bại, vui lòng thử lại');
      setState('error');
    }
  };

  return (
    <section className="relative px-5 py-14">
      <SectionTitle sub="Vui lòng phản hồi để gia đình chuẩn bị chu đáo">XÁC NHẬN THAM DỰ</SectionTitle>
      <Reveal className="cl-card px-5 py-7">
        {state === 'done' ? (
          <div className="py-6 text-center">
            {isTraditional ? (
              <DoubleHappinessSeal size={70} />
            ) : (
              <div className="mx-auto flex justify-center text-[#D6AD60]">
                <TemplateSeal styleCategory={styleCategory} initials={initials} size={70} />
              </div>
            )}
            <p className="cl-script mt-4 text-4xl text-[#F3D9A4]">Cảm ơn bạn!</p>
            <p className="mt-2 text-sm text-[#F3D9A4]/75">
              {status === 'ATTENDING' ? 'Gia đình rất mong được đón tiếp bạn trong ngày vui.' : 'Cảm ơn lời chúc phúc của bạn dành cho chúng tôi.'}
            </p>
            <button type="button" className="cl-btn cl-btn-ghost mt-6 cursor-pointer" onClick={() => setState('idle')}>Gửi phản hồi khác</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs tracking-[0.15em] text-[#D6AD60] uppercase">Tên khách mời</label>
              <input className="cl-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nhập họ và tên" maxLength={80} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['ATTENDING', 'DECLINED'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`rounded-xl border px-3 py-2.5 text-[13px] transition cursor-pointer ${status === s ? 'border-[#F3D9A4] bg-[#D6AD60]/20 text-[#FFF8ED]' : 'border-[#D6AD60]/35 text-[#F3D9A4]/70 hover:border-[#D6AD60]/70'}`}
                >
                  {s === 'ATTENDING' ? 'Sẽ tham dự' : 'Rất tiếc không thể'}
                </button>
              ))}
            </div>
            {status === 'ATTENDING' && (
              <div>
                <label className="mb-1.5 block text-xs tracking-[0.15em] text-[#D6AD60] uppercase">Số người tham dự</label>
                <select className="cl-input" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                  {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n} người</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs tracking-[0.15em] text-[#D6AD60] uppercase">Lời chúc</label>
              <textarea className="cl-input min-h-[96px] resize-none" value={wish} onChange={(e) => setWish(e.target.value)} placeholder="Gửi lời chúc đến cô dâu & chú rể..." maxLength={500} />
            </div>
            {error && <p className="text-center text-[13px] text-[#FFD1C2]">{error}</p>}
            <div className="pt-1 text-center">
              <button type="submit" className="cl-btn w-full cursor-pointer" disabled={state === 'sending'}>
                <Send className="h-4 w-4" /> {state === 'sending' ? 'Đang gửi...' : 'Gửi xác nhận'}
              </button>
            </div>
          </form>
        )}
      </Reveal>

      {data.showGuestbook && wishes.length > 0 && (
        <Reveal className="mt-8">
          <p className="cl-serif mb-3 text-center text-sm tracking-[0.25em] text-[#D6AD60]">SỔ LỜI CHÚC</p>
          <div className="cl-scroll-none max-h-72 space-y-3 overflow-y-auto">
            {wishes.filter((w) => w.wishMessage).map((w) => (
              <div key={w.id} className="rounded-2xl border border-[#D6AD60]/30 bg-[#65000F]/40 px-4 py-3">
                <p className="cl-serif font-bold text-[#F3D9A4]">{w.respondentName}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#F3D9A4]/80">{w.wishMessage}</p>
              </div>
            ))}
          </div>
        </Reveal>
      )}
    </section>
  );
}

/* =================================================================== */
function ThankYou({ data, left, right, photo }: { data: InvitationEditorData; left: Person; right: Person; photo: string }) {
  const bgRef = useParallax(0.12);
  const { styleCategory, initials } = useContext(TemplateStyleContext);
  const isTraditional = !styleCategory || styleCategory === 'TRADITIONAL';

  return (
    <section className="relative overflow-hidden px-6 pt-16 pb-24 text-center">
      {photo && (
        <div className="absolute inset-0">
          <div ref={bgRef} className="absolute -inset-y-16 inset-x-0">
            <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover opacity-25" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#800018] via-[#800018]/70 to-[#65000F]" />
        </div>
      )}
      <div className="relative">
        {isTraditional ? (
          <CraneIcon className="cl-float mx-auto h-14 w-20 text-[#D6AD60]" />
        ) : (
          <div className="mx-auto mb-2 flex justify-center text-[#D6AD60]">
            <TemplateSeal styleCategory={styleCategory} initials={initials} size={54} />
          </div>
        )}
        <Reveal>
          <p className="cl-script mt-4 text-5xl cl-gold-text">Thank you</p>
        </Reveal>
        {data.showThankYou && data.thankYouNote && (
          <Reveal delay={150}>
            <p className="cl-serif mx-auto mt-4 max-w-[340px] text-[15px] italic leading-relaxed text-[#F3D9A4]/85">{data.thankYouNote}</p>
          </Reveal>
        )}
        <Reveal delay={300}>
          <div className="cl-divider mx-auto my-8 max-w-[240px]">
            <SectionDividerSymbol styleCategory={styleCategory} />
          </div>
          <p className="cl-script text-[40px] leading-tight text-[#F3D9A4]">{left.name} & {right.name}</p>
        </Reveal>
      </div>
    </section>
  );
}

export { ChineseLuxuryInvitation as UniversalWeddingInvitation };
