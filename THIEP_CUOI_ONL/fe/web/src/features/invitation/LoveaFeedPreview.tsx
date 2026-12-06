import React, { useState, useEffect, useRef, useCallback, useMemo, useId } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { PreviewSidePanel } from './PreviewSidePanel';
import type { WeddingTemplate } from '../../types/domain';
import {
  bindOpeningAndAutoScroll,
  cleanTemplateWatermarks,
  getTemplateScrollRoot,
  restoreEnvelope,
  setTemplateAudioMuted,
  startMotionDemo,
  stopMotionDemo,
  stripLegacyBrandTextNodes,
  triggerOpenEnvelope,
  setupLoveaCinematicReveals,
} from './templateDomSync';
import './loveaFeedLayout.css';
import { useDemoWishes } from './useDemoWishes';
import { PREVIEW_MESSAGES_CONFIG } from './previewMessagesConfig';
import { DEMO_SUBMIT_MESSAGE, installDemoFormGuard } from './demoFormGuard';
import { generateQrSvgDataUrl } from '../../utils/qrCode';
import { getInvitationSurroundForeground, installInvitationSurround, resolveInvitationSurround, type InvitationSurround } from './invitationSurround';

interface LoveaFeedPreviewProps {
  template: WeddingTemplate;
  initialPlayMotionDemo?: boolean;
  onClose?: () => void;
  onSelectTemplate?: (template: WeddingTemplate) => void;
  isModal?: boolean;
  closeLabel?: string;
}

export function LoveaFeedPreview({
  template,
  initialPlayMotionDemo = false,
  onClose,
  onSelectTemplate,
  isModal = true,
  closeLabel = 'Quay lại kho mẫu',
}: LoveaFeedPreviewProps) {
  const [activeTab, setActiveTab] = useState<'wishes' | 'phone'>('wishes');
  const compact = useMediaQuery('(max-width: 1023px)');
  const [panelOpen, setPanelOpen] = useState(false);
  const panelId = useId();
  const openPanel = (tab: 'wishes' | 'phone') => { setActiveTab(tab); if (compact) setPanelOpen(true); };
  const { wishes } = useDemoWishes(template.id);
  const [newWishInput, setNewWishInput] = useState('');
  const [likesCount, setLikesCount] = useState<number>(template.likesCount ?? 0);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentScope = `${template.id}`;
  const [readyScope, setReadyScope] = useState<string>('');
  const isIframeReady = readyScope === currentScope;
  const fallbackSurround = useMemo(() => resolveInvitationSurround({
    templateSlug: template.originalSlug,
    templateColor: template.colorCode,
    templateAccent: template.accentColor,
  }), [template.originalSlug, template.colorCode, template.accentColor]);
  const [loadedSurround, setLoadedSurround] = useState<{ scope: string; theme: InvitationSurround } | null>(null);
  const surround = loadedSurround?.scope === currentScope ? loadedSurround.theme : fallbackSurround;
  const surroundForeground = useMemo(() => getInvitationSurroundForeground(surround.background), [surround.background]);

  // Trình diễn tự động mở thiệp từ đầu và tiếp tục cuộn sau hiệu ứng bấm.
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const iframeCleanupRef = useRef<(() => void) | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  useEffect(() => () => {
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
  }, []);

  useEffect(() => () => {
    iframeCleanupRef.current?.();
    iframeCleanupRef.current = null;
  }, [template.id]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  useEffect(() => {
    return () => {
      stopMotionDemo();
    };
  }, [initialPlayMotionDemo, template]);

  // Hành động mở thiệp: mở phong bì & phát nhạc nhẹ nhàng, giữ chắc vị trí cuộn ở đỉnh thiệp
  const handleOpenInvitation = useCallback(() => {
    const iframe = iframeRef.current;
    if (iframe?.contentDocument) {
      const doc = iframe.contentDocument;
      triggerOpenEnvelope(doc);
      setTemplateAudioMuted(doc, false);
      const scrollRoot = getTemplateScrollRoot(doc);
      if (scrollRoot && 'scrollTop' in scrollRoot) {
        scrollRoot.scrollTop = 0;
      }
      const win = doc.defaultView || window;
      win.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const handleIframeLoad = useCallback(
    (e: React.SyntheticEvent<HTMLIFrameElement>) => {
      try {
        if (e.currentTarget !== iframeRef.current) return;
        const doc = e.currentTarget.contentDocument;
        if (doc) {
          iframeCleanupRef.current?.();
          cleanTemplateWatermarks(doc);
          const cleanupAnimations = setupLoveaCinematicReveals(doc, false, template.originalSlug || template.slug || template.id);
          const cleanupDemoForms = installDemoFormGuard(doc);

          // Bắt sự kiện lăn chuột trên iframe để luôn cuộn trơn tru container thiệp
          const handleWheel = (ev: WheelEvent) => {
              const root = getTemplateScrollRoot(doc);
              if (root && root !== doc.documentElement && root !== doc.body) {
                root.scrollTop += ev.deltaY;
              }
          };
          doc.addEventListener('wheel', handleWheel, { passive: true });

          // Mở phong bì và luôn giữ chắc vị trí cuộn ở đỉnh thiệp (scrollTop = 0)
          const slug = template.originalSlug || '';
          const hasEnvelopeCover = Boolean(doc.querySelector('.envelope-container, [data-cl-entry-cover]')) || slug === 'thiep-cuoi-42' || slug === 'thiep-cuoi-44';
          if (initialPlayMotionDemo) {
            // startMotionDemo sẽ mở phong bì một lần duy nhất và bắt đầu cuộn mượt
          } else if (!hasEnvelopeCover) {
            triggerOpenEnvelope(doc);
          } else {
            restoreEnvelope(doc);
          }
          const scrollRoot = getTemplateScrollRoot(doc);
          if (scrollRoot && 'scrollTop' in scrollRoot) {
            scrollRoot.scrollTop = 0;
          }
          const win = doc.defaultView || window;
          win.scrollTo({ top: 0, behavior: 'instant' });
          if (doc.documentElement) doc.documentElement.scrollTop = 0;
          if (doc.body) doc.body.scrollTop = 0;

          // Gắn bộ bắt mở thiệp dự phòng nếu người dùng bấm phong bì/nắp (chỉ mở thiệp, không tự cuộn)
          let cleanupDemo: (() => void) | undefined;
          const stopScroll = () => {
            cleanupDemo?.();
            cleanupDemo = undefined;
          };
          const cover = doc.querySelector('[data-v5-cover]');
          const startScroll = () => {
            stopScroll();
            cleanupDemo = startMotionDemo(doc, {
              speed: 56, delayAfterOpenMs: 120, autoOpenEnvelope: false,
            });
          };
          const cleanupOpening = bindOpeningAndAutoScroll(doc, () => {
            handleOpenInvitation();
            if (initialPlayMotionDemo && cover) startScroll();
          });
          const startLegacyScroll = (event: Event) => {
            if (!event.isTrusted) return;
            doc.removeEventListener('click', startLegacyScroll);
            handleOpenInvitation();
            startScroll();
          };
          if (initialPlayMotionDemo && !cover) doc.addEventListener('click', startLegacyScroll);
          doc.addEventListener('cl:cover-close', stopScroll);

          const textScrubTimer = window.setTimeout(() => stripLegacyBrandTextNodes(doc), 600);
          const theme = resolveInvitationSurround({
            doc,
            templateSlug: template.originalSlug,
            templateColor: template.colorCode,
            templateAccent: template.accentColor,
          });
          const cleanupSurround = installInvitationSurround(doc, theme);
          setLoadedSurround({ scope: currentScope, theme });
          setReadyScope(currentScope);
          iframeCleanupRef.current = () => {
            doc.querySelectorAll<HTMLMediaElement>('audio,video').forEach(media => { media.pause(); });
            cleanupAnimations();
            cleanupDemoForms();
            cleanupOpening();
            cleanupSurround();
            stopScroll();
            doc.removeEventListener('cl:cover-close', stopScroll);
            doc.removeEventListener('click', startLegacyScroll);
            doc.removeEventListener('wheel', handleWheel);
            window.clearTimeout(textScrubTimer);
            stopMotionDemo(doc);
          };
        }
      } catch {}
    },
    [currentScope, handleOpenInvitation, initialPlayMotionDemo, template]
  );

  const handleLike = () => {
    if (!hasLiked) {
      setLikesCount((prev) => prev + 1);
      setHasLiked(true);
      showToast('Đã thả tim thiệp cưới! ❤️');
    } else {
      setLikesCount((prev) => Math.max(0, prev - 1));
      setHasLiked(false);
    }
  };

  const shareUrl = `${window.location.origin}/template/${encodeURIComponent(template.originalSlug || template.slug || template.id)}/preview`;
  const handleShare = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareUrl);
      showToast('Đã sao chép liên kết xem mẫu.');
    } catch {
      openPanel('phone');
      showToast('Chưa sao chép được. Bạn có thể chọn liên kết trong phần thông tin mẫu.');
    }
  };

  const handleScrollUp = () => {
    const iframe = iframeRef.current;
    if (!iframe?.contentDocument) return;
    const doc = iframe.contentDocument;
    const scrollRoot = getTemplateScrollRoot(doc);
    scrollRoot.scrollBy({ top: -350, behavior: 'smooth' });
  };

  const handleScrollDown = () => {
    const iframe = iframeRef.current;
    if (!iframe?.contentDocument) return;
    const doc = iframe.contentDocument;
    const scrollRoot = getTemplateScrollRoot(doc);
    scrollRoot.scrollBy({ top: 350, behavior: 'smooth' });
  };

  const handleSendWish = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = newWishInput.trim();
    if (!text) return;

    showToast(DEMO_SUBMIT_MESSAGE);
  };

  const fullDemoUrl = shareUrl;

  const qrCodeImageUrl = useMemo(() => generateQrSvgDataUrl(fullDemoUrl), [fullDemoUrl]);

  const cardPreviewImage =
    template.thumbnailUrl || template.showcaseUrl;

  return (
    <div
      className={`feedLayout_feed__jIIvL ${isModal ? 'fixed inset-0 z-50' : 'relative w-full h-screen'}`}
      role={isModal ? 'dialog' : undefined}
      aria-modal={isModal || undefined}
      aria-label={`Xem trước mẫu ${template.name}`}
    >
      {/* Toast Feedback */}
      {toastMessage && !(compact && panelOpen) && (
        <div role="status" aria-live="polite" className="feed-feedback fixed top-5 left-1/2 -translate-x-1/2 z-[100] px-4 py-2.5 rounded-full bg-black/85 text-white text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-3 duration-200">
          {toastMessage}
        </div>
      )}

      <header className="feed-mobile-toolbar">
        <button type="button" onClick={onClose || (() => window.location.assign('/mau-thiep'))} aria-label={closeLabel}><ArrowLeft size={20} aria-hidden="true" /></button>
        <h1>{template.referenceCode && `${template.referenceCode} · `}{template.name}</h1>
        {onSelectTemplate && <button type="button" className="feed-mobile-select" onClick={() => onSelectTemplate(template)}>Dùng mẫu<ArrowRight size={16} aria-hidden="true" /></button>}
      </header>

      {/* CỘT 1: THANH THÔNG TIN BÊN TRÁI (feedLayout_side__cEJ5f) */}
      <aside className="feedLayout_side__cEJ5f">
        <div className="flex items-center justify-between">
          <a href="/mau-thiep" className="feedLayout_brand__jp8cJ">
            <span>Kho mẫu thiệp</span>
          </a>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="feedLayout_info__sg8Nb">
          <img
            className="feedLayout_infoCover__g9FMQ"
            src={cardPreviewImage}
            alt={template.name}
            width="212"
            height="119"
            loading="eager"
          />
          <h1 className="feedLayout_infoTitle__srkTO">{template.referenceCode && `${template.referenceCode} · `}{template.name}</h1>
          <p className="feedLayout_infoDesc__WayYb">
            {template.description ||
              'Mẫu thiệp cưới trang nhã, hiện đại. Tích hợp đếm ngược, bản đồ Google Maps, lời chúc tương tác và phong bì mở tự động.'}
          </p>
        </div>

        <div className="feedLayout_promo__6AoiU">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
            <path d="M20 3v4M22 5h-4" />
          </svg>
          <p>Thích mẫu này? Chỉnh sửa thành thiệp của bạn chỉ trong vài phút.</p>
          {onSelectTemplate ? (
            <button
              type="button"
              onClick={() => onSelectTemplate(template)}
              className="feedLayout_promoCta__eOJxl"
            >
              Dùng mẫu này
            </button>
          ) : (
            <a href={`/editor-template/${template.id}`} className="feedLayout_promoCta__eOJxl">
              Dùng mẫu này
            </a>
          )}
        </div>

      </aside>

      {/* CỘT 2: KHÔNG GIAN TRÌNH DIỄN THIỆP Ở GIỮA (feedLayout_stage__zQjhY) */}
      <main className="feedLayout_stage__zQjhY" style={{ background: surround.background,
        '--feed-muted': surroundForeground, '--feed-faint': surroundForeground } as React.CSSProperties}>
        <div className="feedLayout_cardRow__36Grw">
          {/* Card Điện Thoại chứa Thiệp Cưới Live */}
          <div className="pc-content feedLayout_card__Nx6Wg relative flex min-w-0 flex-col overflow-hidden">
            <div className="relative min-h-0 flex-1 overflow-hidden">
              {!isIframeReady && (
                <div
                  role="status"
                  className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#f9f1ef] text-xs text-rose-900/70"
                >
                  Đang chuẩn bị thiệp…
                </div>
              )}
              <iframe
                ref={iframeRef}
                key={template.id}
                src={template.demoUrl}
                title={`Xem trước mẫu ${template.name}`}
                className={`h-full w-full border-0 bg-white transition-opacity duration-150 ${isIframeReady ? 'opacity-100' : 'opacity-0'}`}
                allow="autoplay; fullscreen"
                onLoad={handleIframeLoad}
              />
            </div>
          </div>

          {/* Thanh tương tác dọc (Rail Actions) */}
          <div className="feedLayout_rail__LjcAO">
            {/* Ảnh đại diện cặp đôi */}
            <img
              className="feedLayout_railAvatar__51VhB"
              src={cardPreviewImage}
              alt={template.name}
              width="48"
              height="48"
            />

            {/* Nút Thả tim / Like */}
            <button
              type="button"
              onClick={handleLike}
              aria-pressed={hasLiked}
              className="feedLayout_railAction__ChcBD"
              aria-label="Yêu thích"
            >
              <span className={`feedLayout_railIcon__6eBqk ${hasLiked ? 'text-[#e8436a] bg-rose-100' : ''}`}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill={hasLiked ? '#e8436a' : 'none'}
                  stroke={hasLiked ? '#e8436a' : 'currentColor'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
              </span>
              <span className="feedLayout_railLabel__teHXs">{likesCount}</span>
            </button>

            {/* Nút Xem lời chúc */}
            <button
              type="button"
              onClick={() => openPanel('wishes')}
              className="feedLayout_railAction__ChcBD"
              aria-label="Lời chúc"
            >
              <span className="feedLayout_railIcon__6eBqk">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                </svg>
              </span>
              <span className="feedLayout_railLabel__teHXs">{wishes.length}</span>
            </button>

            {/* Nút Hộp quà mừng cưới */}
            <button
              type="button"
              onClick={() => {
                const doc = iframeRef.current?.contentDocument;
                if (!doc) return;
                stopMotionDemo(doc);
                const gift = doc.querySelector<HTMLElement>('[data-cl-gift-card], .qr-box-component');
                if (gift) {
                  gift.click();
                  return;
                }
                // Reuse the invitation's existing gift dialog rather than
                // directing visitors to the unrelated phone-preview tab.
                void import('../lovea-editor/loveaCanvasBridge').then(({ openLoveaGiftQrModal }) => {
                  if (iframeRef.current?.contentDocument === doc) openLoveaGiftQrModal(doc);
                });
              }}
              className="feedLayout_railAction__ChcBD"
              aria-label="Quà mừng"
            >
              <span className="feedLayout_railIcon__6eBqk">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="8" width="18" height="4" rx="1" />
                  <path d="M12 8v13" />
                  <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                  <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
                </svg>
              </span>
              <span className="feedLayout_railLabel__teHXs">Quà mừng</span>
            </button>

            {/* Nút Chia sẻ link thiệp */}
            <button
              type="button"
              onClick={handleShare}
              className="feedLayout_railAction__ChcBD"
              aria-label="Chia sẻ"
            >
              <span className="feedLayout_railIcon__6eBqk">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <path d="m16 6-4-4-4 4" />
                  <path d="M12 2v13" />
                </svg>
              </span>
              <span className="feedLayout_railLabel__teHXs">Chia sẻ</span>
            </button>

            {/* Nút Xem mã QR điện thoại */}
            <button
              type="button"
              onClick={() => openPanel('phone')}
              className="feedLayout_railAction__ChcBD"
              aria-label="Mã QR"
            >
              <span className="feedLayout_railIcon__6eBqk">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="5" height="5" x="3" y="3" rx="1" />
                  <rect width="5" height="5" x="16" y="3" rx="1" />
                  <rect width="5" height="5" x="3" y="16" rx="1" />
                  <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                  <path d="M21 21v.01" />
                  <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                  <path d="M3 12h.01" />
                  <path d="M12 3h.01" />
                  <path d="M12 16v.01" />
                  <path d="M16 12h1" />
                  <path d="M21 12v.01" />
                  <path d="M12 21v-1" />
                </svg>
              </span>
              <span className="feedLayout_railLabel__teHXs">Mã QR</span>
            </button>
          </div>
        </div>

        {/* Nút Cuộn Lên / Cuộn Xuống nhanh bên phải */}
        <div className="feedLayout_nav__kz5dq">
          <button
            type="button"
            onClick={handleScrollUp}
            className="feedLayout_navBtn__zS4dx"
            aria-label="Cuộn thiệp lên"
            title="Cuộn lên"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m18 15-6-6-6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleScrollDown}
            className="feedLayout_navBtn__zS4dx"
            aria-label="Cuộn thiệp xuống"
            title="Cuộn xuống"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </main>

      {/* CỘT 3: BẢNG LỜI CHÚC & XEM TRÊN ĐIỆN THOẠI BÊN PHẢI (feedLayout_panel__amdTn) */}
      <PreviewSidePanel compact={compact} open={panelOpen} onClose={() => setPanelOpen(false)}>
        {compact && panelOpen && toastMessage && <p className="feed-panel-feedback" role="status">{toastMessage}</p>}
        {/* Thanh chuyển Tab */}
        <div className="feedLayout_tabs__lzkAk" role="tablist" aria-label="Chọn thông tin mẫu" onKeyDown={event => {
          if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === 'Home' ? 'wishes' : event.key === 'End' ? 'phone' : activeTab === 'wishes' ? 'phone' : 'wishes';
          setActiveTab(next);
          event.currentTarget.querySelector<HTMLButtonElement>(`[data-feed-tab="${next}"]`)?.focus();
        }}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'wishes'}
            id={`${panelId}-wishes`} data-feed-tab="wishes" aria-controls={`${panelId}-content`} tabIndex={activeTab === 'wishes' ? 0 : -1}
            className="feedLayout_tab__7xtYZ"
            onClick={() => setActiveTab('wishes')}
          >
            Lời chúc
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'phone'}
            id={`${panelId}-phone`} data-feed-tab="phone" aria-controls={`${panelId}-content`} tabIndex={activeTab === 'phone' ? 0 : -1}
            className="feedLayout_tab__7xtYZ"
            onClick={() => setActiveTab('phone')}
          >
            Xem trên điện thoại
          </button>
        </div>

        {/* Tab 1: Danh sách lời chúc */}
        {activeTab === 'wishes' && (
          <div className="feed-wishes-panel" role="tabpanel" id={`${panelId}-content`} aria-labelledby={`${panelId}-wishes`}>
            <div className="feedLayout_panelBody__k__ER">
              <p className="feedLayout_count__r6jnL">{wishes.length} lời chúc minh họa của mẫu</p>
              <ul className="feedLayout_wishes__B6nuM">
                {wishes.map((w) => (
                  <li key={w.id} className="feedLayout_wish__lDCH6">
                    <div
                      className="feedLayout_wishAvatar__C_nQe"
                      style={{ backgroundColor: w.avatarColor }}
                    >
                      {w.avatarInitial}
                    </div>
                    <div className="feedLayout_wishBody__NrIPu">
                      <p className="feedLayout_wishName__6ssZ1">{w.senderName}</p>
                      <p className="feedLayout_wishText__OhxWy">{w.message}</p>
                      <p className="feedLayout_wishTime__rVU4P">{w.timeAgo}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Ô nhập gửi lời chúc */}
            <form onSubmit={handleSendWish} className="feedLayout_composer__jG6zI">
              <input
                type="text"
                value={newWishInput}
                maxLength={PREVIEW_MESSAGES_CONFIG.limits.message}
                onChange={(e) => setNewWishInput(e.target.value)}
                placeholder="Gửi lời chúc đến cô dâu & chú rể…"
                aria-label="Lời chúc minh họa"
                className="feedLayout_composerInput__z_xii"
              />
              <button
                type="submit"
                className="feedLayout_composerSend___t0vF"
                aria-label="Gửi lời chúc"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
                  <path d="m21.854 2.147-10.94 10.939" />
                </svg>
              </button>
            </form>
          </div>
        )}

        {/* Tab 2: Quét mã QR xem trên điện thoại */}
        {activeTab === 'phone' && (
          <div className="feedLayout_panelBody__k__ER" role="tabpanel" id={`${panelId}-content`} aria-labelledby={`${panelId}-phone`}>
            <div className="feedLayout_phone__0XPzZ">
              <div className="feedLayout_qr__vIsmk">
                <img
                  src={qrCodeImageUrl}
                  alt={`QR code ${template.name}`}
                  width="190"
                  height="190"
                  className="rounded-lg object-contain"
                />
              </div>
              <h2 className="feedLayout_phoneTitle__qyxXB">Quét mã để xem trên điện thoại</h2>
              <p className="feedLayout_phoneText__JxlqR">
                Mở camera trên điện thoại hoặc ứng dụng Zalo để quét mã và trải nghiệm trực tiếp giao diện thiệp cưới mobile.
              </p>
              <label className="feed-share-field">Liên kết xem mẫu<input aria-label="Liên kết xem mẫu" readOnly value={shareUrl} onFocus={event => event.currentTarget.select()} /></label>
              <button
                type="button"
                onClick={handleShare}
                className="feedLayout_copyBtn__FyuBY"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
                <span>Sao chép liên kết</span>
              </button>
            </div>
          </div>
        )}
      </PreviewSidePanel>
    </div>
  );
}
