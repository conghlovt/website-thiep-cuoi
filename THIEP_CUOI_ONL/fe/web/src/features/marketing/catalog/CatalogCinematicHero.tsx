import { useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Flower2, Heart, Layers, Search, X } from 'lucide-react';
import { useCatalogCinema } from './useCatalogCinema';
import '../../../styles/lovea-catalog-cinema.css';

const asset = '/media/lovea/catalog-cinema/';
const quick = [
  { value: 'ROMANTIC', label: 'Lãng mạn', Icon: Heart },
  { value: 'FLORAL', label: 'Hoa', Icon: Flower2 },
  { value: 'MINIMALIST', label: 'Tối giản', Icon: Layers },
];

export function CatalogCinematicHero({ query, style, onQuery, onStyle, children }: {
  query: string; style: string; onQuery: (value: string) => void; onStyle: (value: string) => void; children?: ReactNode;
}) {
  const root = useCatalogCinema();
  const input = useRef<HTMLInputElement>(null);
  // Reconcile a changed URL before commit, retaining the input node and focus.
  // Remember the new source too, so returning to an earlier query cannot revive
  // its previously submitted draft (e.g. Reset after an empty result).
  const [draft, setDraft] = useState({ source: query, value: query });
  if (draft.source !== query) setDraft({ source: query, value: query });
  const value = draft.source === query ? draft.value : query;
  const submit = () => {
    onQuery(value);
    requestAnimationFrame(() => document.getElementById('lovea-catalog-results')?.scrollIntoView({
      block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    }));
  };
  return <div ref={root} className="catalog-cinema-intro" data-cinema-motion="paused">
    <picture className="catalog-cinema-backdrop" aria-hidden="true">
      <source media="(max-width: 767px)" srcSet={asset + 'velvet-backdrop-mobile.webp'} />
      <img src={asset + 'velvet-backdrop.webp'} width="1774" height="887" alt="" fetchPriority="high" />
    </picture>
    <section id="lovea-catalog-hero" className="catalog-cinema-hero" aria-labelledby="catalog-cinema-title">
      <div className="catalog-cinema-light" aria-hidden="true" />
      <div className="catalog-cinema-container catalog-cinema-copy">
        <p className="catalog-cinema-library">Thư viện thiệp cưới Lovea</p>
        <h1 id="catalog-cinema-title"><span className="catalog-title-line">Khám phá mẫu</span>{' '}<span className="catalog-title-line">thiệp cưới online</span></h1>
        <svg className="catalog-heart-flourish" viewBox="0 0 480 40" fill="none" aria-hidden="true">
          <path className="catalog-heart-line" pathLength="1" strokeDasharray="1" d="M4 31C109-4 205 28 291 26c54-1 88-12 102-30 9-12 2-19-5-15-9 5-8 18-4 26 4-12 16-30 23-22 8 11-8 32-27 37-31 9-62 9-99 4" transform="translate(20 13) scale(1 .7)" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <p className="catalog-cinema-description">Từ lãng mạn đến tối giản, tìm một thiết kế kể đúng câu chuyện tình yêu của hai bạn. Xem thiệp thật trước khi bắt đầu.</p>
        <form className="catalog-cinema-search" role="search" onSubmit={event => { event.preventDefault(); submit(); }}>
          <Search size={20} strokeWidth={1.7} aria-hidden="true" />
          <label htmlFor="lovea-template-query" className="lovea-visually-hidden">Tìm mẫu thiệp</label>
          <input ref={input} id="lovea-template-query" name="q" value={value} onChange={event => setDraft({ source: query, value: event.target.value })}
            maxLength={120} autoComplete="off" placeholder="Tìm mẫu hoặc mã thiệp..." />
          {value && <button className="catalog-search-clear" type="button" aria-label="Xóa từ khóa" onClick={() => { setDraft({ source: query, value: '' }); onQuery(''); input.current?.focus(); }}><X size={17} aria-hidden="true" /></button>}
          <button className="catalog-search-submit" type="submit">Tìm kiếm <ArrowRight size={16} aria-hidden="true" /></button>
        </form>
        <div className="catalog-cinema-quick" role="group" aria-label="Tìm nhanh theo phong cách">
          <span>Tìm nhanh:</span>
          {quick.map(({ value: option, label, Icon }) => <button type="button" key={option} aria-pressed={style === option} onClick={() => onStyle(style === option ? '' : option)}><Icon size={16} strokeWidth={1.6} aria-hidden="true" />{label}</button>)}
        </div>
      </div>
      <figure className="catalog-cinema-scene" data-cinema-depth="1">
        <div className="catalog-scene-arrival">
          <picture>
            <source media="(max-width: 767px)" srcSet={asset + 'stationery-scene-mobile.webp'} />
            <img src={asset + 'stationery-scene.webp'} width="1586" height="992" fetchPriority="high" alt="Minh họa ảnh cưới bên vòm hoa trắng, phong thư đỏ rượu vang, dấu sáp vàng và ruy băng Champagne" />
          </picture>
          <span className="catalog-scene-script" aria-hidden="true">Our<br />Wedding</span>
        </div>
      </figure>
      <img className="catalog-cinema-petal" data-cinema-depth="1.6" src={asset + 'rose-petal.webp'} width="130" height="130" alt="" aria-hidden="true" />
    </section>
    <div className="catalog-cinema-film" data-cinema-depth="0.5" aria-hidden="true"><img src={asset + 'cinematic-filmstrip.webp'} srcSet={`${asset}cinematic-filmstrip-mobile.webp 520w, ${asset}cinematic-filmstrip.webp 1100w`} sizes="(max-width: 767px) 240px, (max-width: 900px) 450px, 36vw" alt="" width="1100" height="367" /></div>
    {children && <div className="catalog-cinema-container catalog-cinema-discovery">{children}</div>}
  </div>;
}
