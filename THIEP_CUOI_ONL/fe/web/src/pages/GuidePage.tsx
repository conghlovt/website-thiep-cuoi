import { PublicDocumentHero } from "../features/marketing/pages/PublicPageParts";
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, Lightbulb, Sparkles } from 'lucide-react';
import { usePageMetadata } from '../hooks/usePageMetadata';
import { getGuideArticles } from '../services/catalogService';
import type { WeddingTemplate } from '../types/domain';

interface GuidePageProps {
  onSelectTemplate?: (template: WeddingTemplate) => void;
}

const CATEGORIES = [
  'Tất cả',
  'Bắt đầu nhanh',
  'Chỉnh sửa & Đa phương tiện',
  'Quản lý khách & RSVP',
  'Cẩm nang cưới',
] as const;

export function GuidePage({ onSelectTemplate: _onSelectTemplate }: GuidePageProps) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const articles = getGuideArticles();
  const state = location.state as { articleId?: unknown } | null;
  const requestedArticle = articles.find(article => article.id === searchParams.get('article'))
    ?? articles.find(article => article.id === state?.articleId);
  const requestedCategory = searchParams.get('category');
  const selectedCategory = CATEGORIES.find(category => category === requestedCategory
    && (!requestedArticle || category === 'Tất cả' || category === requestedArticle.category)) ?? 'Tất cả';
  const filteredArticles =
    selectedCategory === 'Tất cả'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const currentArticle =
    filteredArticles.find(article => article.id === requestedArticle?.id) ?? filteredArticles[0] ?? articles[0];

  usePageMetadata({
    title: currentArticle.title,
    description: currentArticle.summary,
    canonicalPath: `/huong-dan?article=${encodeURIComponent(currentArticle.id)}`,
  });

  const selectArticle = (articleId: string) => {
    if (articleId === currentArticle.id && searchParams.get('article') === articleId) return;
    const next = new URLSearchParams(searchParams);
    next.set('article', articleId);
    setSearchParams(next, { state: location.state });
  };
  const selectCategory = (category: typeof CATEGORIES[number]) => {
    const article = category === 'Tất cả' ? currentArticle : articles.find(item => item.category === category);
    if (!article) return;
    const next = new URLSearchParams(searchParams);
    next.set('article', article.id);
    if (category === 'Tất cả') next.delete('category');
    else next.set('category', category);
    setSearchParams(next, { state: location.state });
  };

  return (
    <div className="lovea-public-document lovea-public-document--catalog">
      {/* Header */}
      <PublicDocumentHero>
        <nav aria-label="Đường dẫn bài viết" className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <Link to="/ho-tro" className="underline underline-offset-4">Trung tâm hỗ trợ</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{currentArticle.title}</span>
        </nav>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff8ef] px-3 py-1 text-xs font-semibold text-[#790c24] border border-[#d9baa6]">
          <BookOpen className="h-3.5 w-3.5" />
          Trung tâm Hướng dẫn &amp; Cẩm nang cưới
        </span>
        <h1 className="mt-3 font-serif-heading text-3xl font-bold text-[#38221c] sm:text-4xl">
          Hướng dẫn tạo thiệp &amp; Kinh nghiệm cưới
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#70564b]">
          Các bài viết hướng dẫn từng bước ngắn gọn, dễ hiểu giúp người không am hiểu công nghệ cũng có thể tự tạo và gửi thiệp cưới chuyên nghiệp.
        </p>

        {/* Bộ lọc chuyên mục */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => selectCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`lovea-document-chip min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-[#790c24] text-white'
                  : 'border border-[#d9baa6] bg-[#fff8ef] text-[#38221c] hover:border-[#790c24]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </PublicDocumentHero>
      <div className="lovea-container lovea-document-body">
      {/* Bố cục 2 cột: Danh sách bài viết & Nội dung chi tiết */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {filteredArticles.map((art) => {
            const isSelected = art.id === currentArticle.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => selectArticle(art.id)}
                aria-pressed={isSelected}
                aria-controls="lovea-guide-article"
                className={`w-full rounded-2xl border p-5 text-left transition ${
                  isSelected
                    ? 'border-[#790c24] bg-[#fffaf4] shadow-sm ring-1 ring-[#790c24]'
                    : 'border-[#d9baa6] bg-[#fffaf4] hover:border-[#d8b7a6]'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#70564b]">
                  <span className="font-semibold text-[#790c24]">{art.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {art.readTimeMinutes} phút đọc
                  </span>
                </div>
                <h2 className="mt-2 font-serif-heading text-base font-bold text-[#38221c]">
                  {art.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-[#70564b]">{art.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Chi tiết bài hướng dẫn */}
        <article id="lovea-guide-article" aria-label="Bài hướng dẫn đang đọc" className="rounded-3xl border border-[#d9baa6] bg-[#fffaf4] p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d9baa6] pb-4">
            <span className="rounded-full bg-[#fff8ef] px-3 py-1 text-xs font-semibold text-[#790c24] border border-[#d9baa6]">
              {currentArticle.category}
            </span>
            <span className="text-xs text-[#70564b]">
              {currentArticle.readTimeMinutes} phút đọc
            </span>
          </div>

          <h2 className="mt-4 font-serif-heading text-2xl font-bold text-[#38221c] sm:text-3xl">
            {currentArticle.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#70564b]">
            {currentArticle.summary}
          </p>

          <div className="mt-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#38221c]">
              Các bước thực hiện chi tiết:
            </h3>
            {currentArticle.steps.map((stepText, index) => (
              <div
                key={index}
                className="flex items-start gap-3.5 rounded-2xl border border-[#d9baa6] bg-[#fff8ef] p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#790c24] text-xs font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-[#38221c]">{stepText}</p>
              </div>
            ))}
          </div>

          {/* Mẹo nhỏ hữu ích */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <strong className="font-semibold">Mẹo hữu ích cho hai bạn:</strong>
              <p className="mt-1 leading-relaxed">{currentArticle.proTip}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#d9baa6] pt-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Kiểm tra lại thiệp trước khi xuất bản
            </span>
            <Link
              to="/mau-thiep"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#790c24] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#490b15]"
            >
              <Sparkles className="h-4 w-4" />
              Thực hành tạo thiệp ngay
            </Link>
          </div>
        </article>
      </div>
      </div>
    </div>
  );
}

