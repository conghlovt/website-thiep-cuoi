import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  usePageMetadata({
    title: 'Hướng dẫn sử dụng & Cẩm nang chuẩn bị đám cưới',
    description:
      'Hướng dẫn chi tiết cách tạo thiệp cưới online, tạo link tên khách mời tự động, gắn bản đồ Google Maps, chốt bàn tiệc qua RSVP và cách viết lời mời cưới.',
    canonicalPath: '/huong-dan',
  });

  const articles = getGuideArticles();
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [activeArticleId, setActiveArticleId] = useState<string>(articles[0].id);

  const filteredArticles =
    selectedCategory === 'Tất cả'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const currentArticle =
    articles.find((a) => a.id === activeArticleId) ?? filteredArticles[0] ?? articles[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl border border-[#eadfda] bg-white p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fffaf7] px-3 py-1 text-xs font-semibold text-[#8b5e5e] border border-[#eadfda]">
          <BookOpen className="h-3.5 w-3.5" />
          Trung tâm Hướng dẫn &amp; Cẩm nang cưới
        </span>
        <h1 className="mt-3 font-serif-heading text-3xl font-bold text-[#302827] sm:text-4xl">
          Hướng dẫn tạo thiệp &amp; Kinh nghiệm cưới
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#766b68]">
          Các bài viết hướng dẫn từng bước ngắn gọn, dễ hiểu giúp người không am hiểu công nghệ cũng có thể tự tạo và gửi thiệp cưới chuyên nghiệp.
        </p>

        {/* Bộ lọc chuyên mục */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-[#8b5e5e] text-white'
                  : 'border border-[#eadfda] bg-[#fffaf7] text-[#302827] hover:border-[#8b5e5e]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bố cục 2 cột: Danh sách bài viết & Nội dung chi tiết */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {filteredArticles.map((art) => {
            const isSelected = art.id === currentArticle.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => setActiveArticleId(art.id)}
                className={`w-full rounded-2xl border p-5 text-left transition ${
                  isSelected
                    ? 'border-[#8b5e5e] bg-white shadow-sm ring-1 ring-[#8b5e5e]'
                    : 'border-[#eadfda] bg-white hover:border-[#d8b7a6]'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#766b68]">
                  <span className="font-semibold text-[#8b5e5e]">{art.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {art.readTimeMinutes} phút đọc
                  </span>
                </div>
                <h2 className="mt-2 font-serif-heading text-base font-bold text-[#302827]">
                  {art.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-[#766b68]">{art.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Chi tiết bài hướng dẫn */}
        <article className="rounded-3xl border border-[#eadfda] bg-white p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eadfda] pb-4">
            <span className="rounded-full bg-[#fffaf7] px-3 py-1 text-xs font-semibold text-[#8b5e5e] border border-[#eadfda]">
              {currentArticle.category}
            </span>
            <span className="text-xs text-[#766b68]">
              Thời gian thực hiện: ~{currentArticle.readTimeMinutes} phút
            </span>
          </div>

          <h2 className="mt-4 font-serif-heading text-2xl font-bold text-[#302827] sm:text-3xl">
            {currentArticle.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766b68]">
            {currentArticle.summary}
          </p>

          <div className="mt-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#302827]">
              Các bước thực hiện chi tiết:
            </h3>
            {currentArticle.steps.map((stepText, index) => (
              <div
                key={index}
                className="flex items-start gap-3.5 rounded-2xl border border-[#eadfda] bg-[#fffaf7] p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#8b5e5e] text-xs font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-[#302827]">{stepText}</p>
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

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#eadfda] pt-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Áp dụng ngay trên trình tạo thiệp miễn phí
            </span>
            <Link
              to="/mau-thiep"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#8b5e5e] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#734b4b]"
            >
              <Sparkles className="h-4 w-4" />
              Thực hành tạo thiệp ngay
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}

