import { lazy, Suspense, useEffect, useState } from 'react';
import {
  CalendarCheck,
  Edit3,
  Globe,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Play,
  Share2,
  UserCheck,
  X,
} from 'lucide-react';
import type { WeddingTemplate } from '../../types/domain';
import { TemplateCardLivePreview } from './TemplateCardLivePreview';
import { generateQrSvgDataUrl } from '../../utils/qrCode';
const CineLoveFeedPreview = lazy(() => import('../../features/invitation/CineLoveFeedPreview')
  .then(module => ({ default: module.CineLoveFeedPreview })));

interface InvitationDemoModalProps {
  template: WeddingTemplate | null;
  initialPlayMotionDemo?: boolean;
  onClose: () => void;
  onSelectTemplate?: (template: WeddingTemplate) => void;
}

// 8 Tính năng đặc trưng hiển thị 2 cột
const TEMPLATE_FEATURES = [
  { icon: Edit3, label: 'Tùy chỉnh nội dung' },
  { icon: ImageIcon, label: 'Ảnh không giới hạn' },
  { icon: MapPin, label: 'Google Maps' },
  { icon: Globe, label: 'Đa ngôn ngữ' },
  { icon: UserCheck, label: 'Ghi tên khách mời' },
  { icon: Share2, label: 'Chia sẻ qua link' },
  { icon: CalendarCheck, label: 'Xác nhận tham dự' },
  { icon: MessageSquare, label: 'Nhận lời chúc' },
];

function getCleanShortDesc(desc: string, name: string): string {
  if (!desc) return 'Thiết kế tinh tế, hiện đại chuẩn phong cách cưới';
  let clean = desc
    .replace(/^Mẫu thiệp cưới (online )?/i, '')
    .replace(/^Thiệp cưới online /i, '');
  const normName = name.replace(/[-]/g, '').replace(/\s+/g, '\\s*');
  clean = clean.replace(new RegExp('^' + normName + '\\s*[:-]?\\s*', 'i'), '');
  clean = clean.replace(new RegExp('^' + name.replace(/[-]/g, '[- ]*') + '\\s*[:-]?\\s*', 'i'), '');
  clean = clean.replace(/[.\s]*Tạo miễn phí.*$/i, '').trim();
  clean = clean.replace(/[.\s]*dùng thử.*$/i, '').trim();
  clean = clean.replace(/[.\s]*trên Chung Đôi.*$/i, '').trim();
  if (clean.length > 0) {
    clean = clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return clean || 'Thiết kế tinh tế, hiện đại chuẩn phong cách cưới';
}

export function InvitationDemoModal({
  template,
  initialPlayMotionDemo,
  onClose,
  onSelectTemplate,
}: InvitationDemoModalProps) {
  // 'INFO' = Popup chi tiết thiệp chuẩn Chung Đôi
  // 'DEMO' = Trải nghiệm xem trước chuẩn CineLove Feed Layout (?layout=feed)
  const [viewStep, setViewStep] = useState<'INFO' | 'DEMO'>(initialPlayMotionDemo ? 'DEMO' : 'INFO');
  const [motionDemoTrigger, setMotionDemoTrigger] = useState(Boolean(initialPlayMotionDemo));

  useEffect(() => {
    if (!template) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewStep === 'DEMO') {
          setViewStep('INFO');
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [template, viewStep, onClose]);

  if (!template) return null;

  // VIEW 2: MÀN HÌNH DEMO TƯƠNG TÁC CHUẨN CINELOVE FEED LAYOUT (?layout=feed)
  if (viewStep === 'DEMO') {
    return (
      <Suspense fallback={<div role="status" className="fixed inset-0 z-50 grid place-items-center bg-white/95">Đang tải thiệp...</div>}><CineLoveFeedPreview
        template={template}
        initialPlayMotionDemo={motionDemoTrigger}
        onClose={() => setViewStep('INFO')}
        onSelectTemplate={onSelectTemplate}
        isModal={true}
      /></Suspense>
    );
  }

  const fullDemoUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${template.demoUrl}`
      : `${template.demoUrl}`;

  const qrCodeImageUrl = generateQrSvgDataUrl(fullDemoUrl);

  const cleanShortDesc = getCleanShortDesc(template.description, template.name);

  const classificationSet = new Set([
    template.eventSubTypeLabel.toLowerCase(),
    template.styleLabel.toLowerCase(),
    template.subStyleLabel.toLowerCase(),
    template.colorLabel.toLowerCase(),
  ]);
  const displayTags = (template.tags || [])
    .filter((tag) => !classificationSet.has(tag.toLowerCase()))
    .slice(0, 3);

  // VIEW 1: POPUP CHI TIẾT MẪU THIỆP CHUẨN 100% CHUNG ĐÔI
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết mẫu ${template.name}`}
      onClick={onClose}
    >
      <style>{`
        @keyframes cdModalScaleIn {
          0% {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-cd-modal-popup {
          animation: cdModalScaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Container Modal xám sáng mờ, bo cong mềm mại */}
      <div
        className="animate-cd-modal-popup relative flex max-h-[92vh] w-full max-w-[890px] flex-col overflow-hidden rounded-[28px] border border-white/70 bg-[#ece8e8] shadow-[0_24px_70px_rgba(0,0,0,0.32)] md:h-[570px] md:flex-row lg:h-[590px] lg:max-w-[910px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng [X] ở góc trên bên phải */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4.5 right-5 z-30 flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition hover:bg-black/5 hover:text-gray-800"
        >
          <X className="h-4 w-4" />
        </button>

        {/* CỘT TRÁI: Thẻ Mockup thiệp cưới đứng bo góc tròn tinh tế */}
        <div className="flex shrink-0 items-center justify-center p-4 sm:p-5 md:p-6 md:w-[325px] lg:w-[345px]">
          <div className="relative h-[340px] md:h-full w-full max-w-[270px] md:max-w-none overflow-hidden rounded-[20px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.18)] border border-black/5">
            <TemplateCardLivePreview key={template.id} template={template} mode="detail" />
          </div>
        </div>

        {/* CỘT PHẢI: Thông tin, Tag, Tính năng 2 cột, QR code và 2 nút hành động */}
        <div className="flex min-w-0 flex-1 flex-col justify-between overflow-y-auto px-6 pt-5 pb-6 sm:px-7 sm:py-6 lg:px-8">
          <div>
            {/* Tên mẫu thiệp & Mô tả phụ */}
            <h2 className="pr-8 font-sans text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-[27px] lg:text-[29px]">
              {template.referenceCode && <span className="mb-1 block text-sm font-semibold tracking-wide text-rose-700">{template.referenceCode}</span>}
              {template.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {cleanShortDesc}
            </p>

            {/* Tags phân loại 5 chiều + trạng thái hiệu ứng mở thiệp */}
            <div className="mt-2.5 flex flex-wrap gap-1.5" data-modal-classification="5d">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium shadow-2xs ${
                  template.eventSubType === 'WEDDING'
                    ? 'border-gray-300/80 bg-white/85 text-gray-700'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                }`}
              >
                {template.eventSubTypeLabel}
              </span>
              <span className="rounded-full border border-amber-200/90 bg-amber-50/90 px-2.5 py-0.5 text-xs font-medium text-amber-800 shadow-2xs">
                {template.styleLabel} · {template.subStyleLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-300/80 bg-white/85 px-2.5 py-0.5 text-xs font-medium text-gray-700 shadow-2xs">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: template.colorCode }}
                  aria-hidden="true"
                />
                {template.colorLabel}
              </span>
              <span
                data-opening-status={template.hasEnvelopeEffect ? 'with' : 'without'}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium shadow-2xs ${
                  template.hasEnvelopeEffect
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-gray-200 bg-gray-100 text-gray-600'
                }`}
              >
                {template.hasEnvelopeEffect
                  ? (template.openingEffectLabel || 'Có hiệu ứng mở thiệp')
                  : 'Chưa có hiệu ứng mở'}
              </span>
              {displayTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-gray-300/80 bg-white/75 px-2.5 py-0.5 text-xs font-normal text-gray-600 shadow-2xs"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Tiêu đề & Danh sách 8 tính năng 2 cột với icon hồng rực */}
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-gray-800">Tính năng</h3>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                {TEMPLATE_FEATURES.map((feat) => {
                  const IconComp = feat.icon;
                  return (
                    <li
                      key={feat.label}
                      className="flex items-center gap-2 text-xs text-gray-700 sm:text-[13px]"
                    >
                      <IconComp className="h-3.5 w-3.5 shrink-0 text-[#ff007a]" />
                      <span>{feat.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Cụm dưới: Mã QR Code + Dòng cam kết + 3 Nút CTA */}
          <div className="mt-4 pt-2">
            {/* QR Code demo */}
            <div className="flex items-center gap-3">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-xl border border-gray-300/80 bg-white p-1 shadow-2xs">
                <img
                  src={qrCodeImageUrl}
                  alt={`QR demo ${template.name}`}
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </div>
              <p className="max-w-[190px] text-xs leading-relaxed text-gray-500">
                Quét mã QR để xem demo trực tiếp trên điện thoại
              </p>
            </div>

            {/* Dòng ghi chú cam kết */}
            <div className="mt-3.5 text-xs text-gray-500">
              <p>Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán</p>
              <p className="mt-0.5 text-gray-400">Bạn có thể đổi mẫu bất cứ lúc nào khi chỉnh sửa</p>
            </div>

            {/* Hai hành động: chỉnh sửa mẫu và xem video demo. */}
            <div className="mt-3 flex gap-2">
              {onSelectTemplate && (
                <button
                  type="button"
                  onClick={() => onSelectTemplate(template)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ff007a] px-3 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#e0006c] active:scale-[0.99] cursor-pointer"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Chỉnh sửa mẫu này</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMotionDemoTrigger(true);
                  setViewStep('DEMO');
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff007a] to-[#e11d48] px-3 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] cursor-pointer"
                title="Xem toàn bộ hiệu ứng chuyển động và nhạc của thiệp cưới"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Video demo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
