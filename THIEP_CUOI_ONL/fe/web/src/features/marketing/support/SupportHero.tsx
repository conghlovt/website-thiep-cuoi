import { Search, X } from 'lucide-react';
import type { FormEvent } from 'react';

interface Props { query: string; onQuery: (value: string) => void; onSearch: () => void; onQuick: (value: string) => void; onClear: () => void }

export function SupportHero({ query, onQuery, onSearch, onQuick, onClear }: Props) {
  const submit = (event: FormEvent) => { event.preventDefault(); onSearch(); };
  return <section className="support-hero" aria-labelledby="support-title" data-support-region="hero">
    <div className="support-hero-backdrop" aria-hidden="true" />
    <div className="support-wrap support-hero-inner">
      <div className="support-hero-copy">
        <h1 id="support-title">Trung tâm<br />hỗ trợ Lovea</h1>
        <p>Tìm hướng dẫn và giải đáp để tạo lời mời thật dễ dàng. Từ những bước đầu tiên đến khi tấm thiệp sẵn sàng gửi đi.</p>
        <form className="support-search" role="search" aria-label="Tìm kiếm hướng dẫn" onSubmit={submit}>
          <Search size={21} aria-hidden="true" />
          <label className="support-sr-only" htmlFor="support-query">Tìm kiếm bài viết hỗ trợ</label>
          <input id="support-query" name="q" maxLength={120} value={query} onChange={event => onQuery(event.target.value)} placeholder="Chỉnh sửa thiệp, RSVP, bản đồ…" enterKeyHint="search" autoComplete="off" />
          {query && <button type="button" className="support-search-clear" aria-label="Xóa từ khóa" onClick={() => { onClear(); requestAnimationFrame(() => document.getElementById('support-query')?.focus()); }}><X size={16} aria-hidden="true" /></button>}
          <button type="submit" className="support-search-submit">Tìm kiếm</button>
        </form>
        <div className="support-quick-search"><span>Tìm nhanh:</span>{['RSVP', 'ảnh', 'khách mời'].map(word => <button type="button" key={word} onClick={() => onQuick(word)}>{word}</button>)}</div>
      </div>
      <figure className="support-hero-scene" data-support-depth>
        <picture><source media="(max-width: 767px)" srcSet="/media/lovea/catalog-cinema/stationery-scene-mobile.webp" /><img src="/media/lovea/catalog-cinema/stationery-scene.webp" width="1586" height="992" alt="Ảnh cưới cặp đôi bên hoa trắng, phong thư đỏ, dấu sáp và ruy băng champagne" fetchPriority="high" decoding="async" /></picture>
        <span className="support-wedding-script" aria-hidden="true">Our<br />Wedding</span>
      </figure>
    </div>
    <img className="support-hero-silk" src="/media/lovea/about-reference/hero-silk.webp" width="1800" height="600" alt="" aria-hidden="true" />
  </section>;
}
