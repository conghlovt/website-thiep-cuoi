import { Eye, Heart, Play, Sparkles } from 'lucide-react';
import type { WeddingTemplate } from '../../types/domain';
import { InteriorHoverPreview } from './InteriorHoverPreview';
import { TemplateInteriorPoster } from './TemplateInteriorPoster';
import { useCardPreview } from './card-preview/useCardPreview';
import { CardPreviewControls } from './card-preview/CardPreviewControls';
import './card-preview/card-preview.css';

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
  const { phase, requested, mounted, running, setElement, onPointerEnter, onPointerLeave, onPointerDownCapture, onPointerCancel, onBlurCapture, activate, stop, step } = useCardPreview(template);

  const likes = template.likesCount ?? 0;
  const views = template.viewsCount ?? 0;

  return (
    <div
      ref={setElement}
      data-card-preview={phase}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDownCapture={onPointerDownCapture}
      onPointerCancel={onPointerCancel}
      onBlurCapture={onBlurCapture}
      onClick={event => activate(event, () => onPreview(template))}
      className="group flex flex-col items-center cursor-pointer w-full"
      role="article"
      data-template-id={template.id}
      data-template-source={template.source}
    >
      {/* Khung thẻ thiệp tỷ lệ 1000/1470 chuẩn ZenLove v3 */}
      <div className="relative w-full [aspect-ratio:1000/1470] overflow-hidden rounded-[14px] bg-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.07)]" data-card-preview-media>
        {/* Ảnh thiệp dài tự cuộn mượt mà khi hover */}
        <TemplateInteriorPoster template={template}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <button type="button" className="card-preview-trigger" aria-label={`Xem trước nội dung ${template.referenceCode || template.code}: ${template.name}`}
          aria-pressed={requested} onClick={event => activate(event, () => onPreview(template))} />
        {mounted && <InteriorHoverPreview template={template} active={running} />}

        {/* Badges góc trên: Trái (VIP / Free / Mã số), Phải (Lượt thích & xem) */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-1" data-card-preview-badges>
          {/* Badge loại gói */}
          <div className="flex flex-col gap-1 items-start">
            {template.referenceCode && <span data-template-reference={template.referenceCode}
              className="rounded-full bg-slate-900/90 px-2 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm">
              {template.referenceCode}
            </span>}
            {template.tier === 'FREE' ? (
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

            {template.isNew && (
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

        <CardPreviewControls active={mounted} onInformation={() => onPreview(template)} onStop={stop} onStep={step}>
          <div className="card-preview-secondary">
            <button type="button" onClick={event => { event.stopPropagation(); stop(); (onVideoDemo || onPreview)(template); }}>
              <Play size={12} aria-hidden="true" />Video demo
            </button>
            {onSelect && <button type="button" onClick={event => { event.stopPropagation(); stop(); onSelect(template); }}>
              <Sparkles size={12} aria-hidden="true" />{'S\u1eeda m\u1eabu'}
            </button>}
          </div>
        </CardPreviewControls>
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
