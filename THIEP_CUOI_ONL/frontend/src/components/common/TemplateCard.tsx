import { Eye, Heart, Play, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WeddingTemplate } from '../../types/domain';
import { TemplateCardLivePreview } from './TemplateCardLivePreview';

interface TemplateCardProps {
  template: WeddingTemplate;
  onPreview: (template: WeddingTemplate) => void;
  onSelect?: (template: WeddingTemplate) => void;
  onVideoDemo?: (template: WeddingTemplate) => void;
}

export function TemplateCard({
  template,
  onPreview,
  onSelect,
  onVideoDemo,
}: TemplateCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [previewActive, setPreviewActive] = useState(false);
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !previewActive) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) setPreviewActive(false);
    });
    observer.observe(card);
    const stopWhenHidden = () => { if (document.hidden) setPreviewActive(false); };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopForReducedMotion = () => { if (motion.matches) setPreviewActive(false); };
    document.addEventListener('visibilitychange', stopWhenHidden);
    motion.addEventListener('change', stopForReducedMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', stopWhenHidden);
      motion.removeEventListener('change', stopForReducedMotion);
    };
  }, [previewActive]);
  const startPreview = () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPreviewActive(true);
  };
  const isLuxuryModel =
    template.id === 'cd-song-hy-do' ||
    template.originalSlug === 'song-hy-do' ||
    template.code === 'M001';

  const likes =
    template.likesCount ||
    120 + ((parseInt(template.code.replace(/\D/g, '') || '1', 10) * 17) % 800);
  const views =
    template.viewsCount ||
    1200 + ((parseInt(template.code.replace(/\D/g, '') || '1', 10) * 89) % 9000);

  return (
    <div
      ref={cardRef}
      onPointerEnter={event => { if (event.pointerType !== 'touch') startPreview(); }}
      onPointerLeave={() => setPreviewActive(false)}
      onFocusCapture={startPreview}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPreviewActive(false); }}
      onClickCapture={() => setPreviewActive(false)}
      onClick={() => onPreview(template)}
      className="group flex flex-col items-center cursor-pointer w-full"
      role="article"
      data-template-id={template.id}
      data-template-source={template.source}
    >
      {/* Khung thẻ thiệp tỷ lệ 1000/1470 chuẩn ZenLove v3 */}
      <div className="relative w-full [aspect-ratio:1000/1470] overflow-hidden rounded-[14px] bg-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.07)] transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_16px_36px_rgba(0,0,0,0.14)]">
        {/* Ảnh thiệp dài tự cuộn mượt mà khi hover */}
        <img
          src={template.source === 'CHUNGDOI' ? template.listingUrl || template.thumbnailUrl : template.thumbnailUrl}
          alt={`Mẫu thiệp cưới online ${template.name}`}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            const img = event.currentTarget;
            if (!img.dataset.fallbackApplied && template.showcaseUrl && img.src !== new URL(template.showcaseUrl, window.location.origin).href) {
              img.dataset.fallbackApplied = 'true';
              img.src = template.showcaseUrl;
            }
          }}
          className="absolute inset-0 h-full w-full object-cover object-top transition-[object-position] duration-[10s] ease-linear motion-safe:group-hover:object-bottom motion-safe:group-focus-within:object-bottom"
        />
        {previewActive && template.source === 'CINELOVE' && <TemplateCardLivePreview key={template.id} template={template} />}

        {/* Badges góc trên: Trái (VIP / Free / Mã số), Phải (Lượt thích & xem) */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-1">
          {/* Badge loại gói */}
          <div className="flex flex-col gap-1 items-start">
            {template.referenceCode && <span data-template-reference={template.referenceCode}
              className="rounded-full bg-slate-900/90 px-2 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm">
              {template.referenceCode}
            </span>}
            {isLuxuryModel ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-red-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs backdrop-blur-xs">
                <Sparkles className="h-2.5 w-2.5 fill-current" />
                VIP Hot
              </span>
            ) : template.tier === 'FREE' ? (
              <span className="rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-xs">
                Miễn phí
              </span>
            ) : template.tier === 'PREMIUM' ? (
              <span className="rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs backdrop-blur-xs">
                VIP
              </span>
            ) : !template.referenceCode ? (
              <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white shadow-xs backdrop-blur-xs">
                #{template.code}
              </span>
            ) : null}

            {template.isNew && !isLuxuryModel && (
              <span className="rounded-full bg-[#e54153] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                Mới
              </span>
            )}
          </div>

          {/* Badge thống kê lượt thích và xem chuẩn ZenLove */}
          <div className="flex flex-col items-end gap-1 opacity-90 transition-opacity group-hover:opacity-100">
            <div className="flex items-center gap-1 rounded-full bg-[#ff4d6d]/90 px-2 py-0.5 text-[10px] font-medium text-white shadow-xs backdrop-blur-xs">
              <Heart className="h-2.5 w-2.5 fill-current" />
              <span>{likes.toLocaleString('vi-VN')}</span>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-blue-500/90 px-2 py-0.5 text-[10px] font-medium text-white shadow-xs backdrop-blur-xs">
              <Eye className="h-2.5 w-2.5" />
              <span>{views.toLocaleString('vi-VN')}</span>
            </div>
          </div>
        </div>

        {/* Overlay hover xuất hiện nút "Xem chi tiết" & "Video demo" & "Sửa mẫu" */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end items-center pb-2.5 bg-gradient-to-t from-black/85 via-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="pointer-events-auto flex flex-wrap justify-center items-center gap-1 px-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onVideoDemo) {
                  onVideoDemo(template);
                } else {
                  onPreview(template);
                }
              }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#ff007a] to-[#e11d48] px-2.5 py-1.5 text-[10.5px] font-bold text-white shadow-md backdrop-blur-xs transition hover:scale-105 hover:brightness-110 active:scale-95 cursor-pointer"
              title="Xem video demo chuyển động thiệp"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Video demo</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPreview(template);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1.5 text-[10.5px] font-semibold text-gray-900 shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-white active:scale-95 cursor-pointer"
            >
              <Eye className="h-3 w-3 text-[#e54153]" />
              <span>Chi tiết</span>
            </button>
            {onSelect && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(template);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1.5 text-[10.5px] font-semibold text-white shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-black/80 active:scale-95 cursor-pointer"
                title="Tạo thiệp từ mẫu này"
              >
                <Sparkles className="h-3 w-3 text-amber-300" />
                <span>Sửa mẫu</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tên và thông tin mẫu thiệp thanh lịch bên dưới */}
      <div className="mt-2 w-full px-1 text-center">
        <h3 className="truncate text-xs sm:text-sm font-semibold text-gray-800 transition-colors group-hover:text-[#e54153]">
          {template.name}
        </h3>
        <p
          className="mt-0.5 truncate text-[11px] text-gray-500"
          title={`${template.styleLabel} · ${template.subStyleLabel} · ${template.colorLabel}`}
        >
          {template.subStyleLabel} · {template.colorLabel}
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
          {template.eventSubType !== 'WEDDING' && (
            <span
              data-event-sub={template.eventSubType}
              className="inline-block max-w-full truncate rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700"
            >
              {template.eventSubTypeLabel}
            </span>
          )}
          <span
            data-opening-status={template.hasEnvelopeEffect ? 'with' : 'without'}
            className={`inline-block max-w-full truncate rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              template.hasEnvelopeEffect
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-gray-200 bg-gray-100 text-gray-600'
            }`}
          >
            {template.hasEnvelopeEffect
              ? (template.openingEffectLabel || 'Có hiệu ứng mở thiệp')
              : 'Chưa có hiệu ứng mở'}
          </span>
        </div>
      </div>
    </div>
  );
}
