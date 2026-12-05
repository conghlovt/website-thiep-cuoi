import { useEffect, useState } from 'react';
import { Check, ChevronDown, Crown, Flower2, Grid2X2, Heart, Layers, Moon, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const order = ['ROMANTIC', 'FLORAL', 'ARTISTIC', 'MODERN', 'LUXURY', 'TRADITIONAL', 'MINIMALIST'];
const icons: Record<string, LucideIcon> = { ROMANTIC: Heart, FLORAL: Flower2, ARTISTIC: Sparkles, MODERN: Layers, LUXURY: Crown, MINIMALIST: Moon };
function FanIcon() {
  return <svg width="18" height="18" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17a13 13 0 0 1 26 0l-13 9Z M16 4v22 M7 8l9 18 M25 8l-9 18 M11 28h10" /></svg>;
}

/** One set of controls: a desktop sidebar, a native disclosure on smaller screens. */
export function CatalogDiscoveryControls({ styles, colors, effects, style, color, effect, query, update, reset }: {
  styles: [string, string][]; colors: [string, string][]; effects: [string, string][];
  style: string; color: string; effect: string; query: string;
  update: (key: string, value: string) => void; reset: () => void;
}) {
  const [expanded, setExpanded] = useState(() => matchMedia('(min-width: 1100px)').matches);
  useEffect(() => {
    const media = matchMedia('(min-width: 1100px)');
    const resize = () => setExpanded(media.matches);
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, []);
  const labels = new Map(styles);
  const categories = [['', 'Tất cả phong cách'], ...order.filter(key => labels.has(key)).map(key => [key, labels.get(key)!])];
  const active = [style, color, effect, query].filter(Boolean).length;
  return <aside className="catalog-filter-sidebar" aria-label="Bộ lọc mẫu thiệp">
    <details className="catalog-filter-disclosure" open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary><SlidersHorizontal size={18} aria-hidden="true" /><span>Bộ lọc mẫu thiệp</span>{active > 0 && <span className="catalog-filter-total">{active}</span>}<ChevronDown className="catalog-filter-caret" size={17} aria-hidden="true" /></summary>
      <div className="catalog-filter-content">
        <div className="catalog-sidebar-heading"><span>Phong cách</span>{active > 0 && <button type="button" className="catalog-filter-reset" onClick={reset}>Xóa bộ lọc</button>}</div>
        <nav className="catalog-sidebar-styles" aria-label="Lọc phong cách">
          {categories.map(([value, label]) => {
            const Icon = value ? icons[value] : Grid2X2;
            return <button type="button" key={value} aria-pressed={style === value} onClick={() => update('style', value)}>
              {value === 'TRADITIONAL' ? <FanIcon /> : <Icon size={18} strokeWidth={1.5} aria-hidden="true" />}
              <span>{label}</span>{style === value && <Check size={15} className="catalog-style-check" aria-hidden="true" />}
            </button>;
          })}
        </nav>
        <div className="catalog-sidebar-fields">
          {[{ key: 'color', title: 'Màu sắc', choices: colors, value: color }, { key: 'effect', title: 'Hiệu ứng', choices: effects, value: effect }].map(filter =>
            <label key={filter.key}><span>{filter.title}</span><span className="catalog-select-shell"><select aria-label={filter.title} value={filter.value} onChange={event => update(filter.key, event.target.value)}><option value="">Tất cả</option>{filter.choices.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span></label>)}
        </div>
      </div>
    </details>
  </aside>;
}

export function CatalogResultsToolbar({ sort, count, update }: {
  sort: string; count: number; update: (key: string, value: string) => void;
}) {
  return <div className="catalog-results-toolbar">
    <p className="catalog-cinema-count" aria-live="polite" aria-atomic="true"><Layers size={19} strokeWidth={1.5} aria-hidden="true" /><span>Có <strong>{count}</strong> mẫu thiệp</span></p>
    <label className="catalog-results-sort"><span>Sắp xếp</span><span className="catalog-select-shell"><select aria-label="Sắp xếp" value={sort} onChange={event => update('sort', event.target.value)}><option value="popular">Phổ biến nhất</option><option value="new">Mới trước</option><option value="name">Tên A–Z</option></select><ChevronDown size={16} aria-hidden="true" /></span></label>
  </div>;
}
