import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { WeddingTemplate } from '../../types/domain';
import {
  bindOpeningAndAutoScroll,
  cleanTemplateWatermarks,
  getTemplateScrollRoot,
  restoreEnvelope,
  setMotionDemoSpeed as setMotionDemoSpeedGlobal,
  setTemplateAudioMuted,
  startMotionDemo,
  stopMotionDemo,
  stripCineLoveTextNodes,
  triggerOpenEnvelope,
  setupCineLoveCinematicReveals,
} from './templateDomSync';
import './cineLoveFeedLayout.css';
import { useDemoWishes } from './useDemoWishes';
import { PREVIEW_MESSAGES_CONFIG } from './previewMessagesConfig';
import { DEMO_SUBMIT_MESSAGE, installDemoFormGuard } from './demoFormGuard';
import { generateQrSvgDataUrl } from '../../utils/qrCode';

interface CineLoveFeedPreviewProps {
  template: WeddingTemplate;
  initialPlayMotionDemo?: boolean;
  onClose?: () => void;
  onSelectTemplate?: (template: WeddingTemplate) => void;
  isModal?: boolean;
}

export function CineLoveFeedPreview({
  template,
  initialPlayMotionDemo = false,
  onClose,
  onSelectTemplate,
  isModal = true,
}: CineLoveFeedPreviewProps) {
  const [activeTab, setActiveTab] = useState<'wishes' | 'phone'>('wishes');
  const { wishes } = useDemoWishes(template.id);
  const [newWishInput, setNewWishInput] = useState('');
  const [likesCount, setLikesCount] = useState<number>(template.likesCount || 945);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [iframeKey, setIframeKey] = useState<number>(1);
  const currentScope = `${template.id}-${iframeKey}`;
  const [readyScope, setReadyScope] = useState<string>('');
  const isIframeReady = readyScope === currentScope;

  // Motion Demo HUD states: tự động mở thiệp và giữ vị trí ở đầu trang; chỉ cuộn khi người dùng bấm phát
  const [isPlayingMotionDemo, setIsPlayingMotionDemo] = useState<boolean>(Boolean(initialPlayMotionDemo));
  const [motionDemoProgress, setMotionDemoProgress] = useState<number>(0);
  const [motionDemoSpeed, setMotionDemoSpeed] = useState<number>(1);
  const [isMotionDemoMuted, setIsMotionDemoMuted] = useState<boolean>(false);
  const motionDemoSpeedRef = useRef<number>(1);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const iframeCleanupRef = useRef<(() => void) | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    motionDemoSpeedRef.current = motionDemoSpeed;
  }, [motionDemoSpeed]);

  useEffect(() => () => {
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
  }, []);

  useEffect(() => () => {
    iframeCleanupRef.current?.();
    iframeCleanupRef.current = null;
  }, [template.id, iframeKey]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  useEffect(() => {
    setIsPlayingMotionDemo(Boolean(initialPlayMotionDemo));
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

  const handleToggleMotionDemo = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    if (isPlayingMotionDemo) {
      stopMotionDemo(iframe.contentDocument || undefined);
      setTemplateAudioMuted(iframe.contentDocument || undefined, true);
      setIsPlayingMotionDemo(false);
    } else {
      setIsPlayingMotionDemo(true);
      if (iframe.contentDocument) {
        triggerOpenEnvelope(iframe.contentDocument);
        startMotionDemo(iframe.contentDocument, {
          speed: motionDemoSpeed * 56,
          delayAfterOpenMs: 120,
          onProgress: (pct) => setMotionDemoProgress(pct),
          onStop: () => setIsPlayingMotionDemo(false),
        });
      }
    }
  }, [isPlayingMotionDemo, motionDemoSpeed]);

  const handleReplayMotionDemo = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;
    const doc = iframe.contentDocument;

    stopMotionDemo(doc);
    restoreEnvelope(doc);
    setIframeKey((k) => k + 1);

    const scrollRoot = getTemplateScrollRoot(doc);
    if (scrollRoot && 'scrollTop' in scrollRoot) {
      scrollRoot.scrollTop = 0;
    }
    const targetWin = doc.defaultView || window;
    targetWin.scrollTo({ top: 0, behavior: 'instant' });
    setMotionDemoProgress(0);
    setIsPlayingMotionDemo(false);
    showToast('Đã đặt lại thiệp để bạn trải nghiệm mở lại từ đầu ✨');
  }, []);

  const handleChangeDemoSpeed = useCallback((newSpeed: number) => {
    setMotionDemoSpeed(newSpeed);
    setMotionDemoSpeedGlobal(newSpeed * 56);
  }, []);

  const handleToggleMute = useCallback(() => {
    const iframe = iframeRef.current;
    const nextMuted = !isMotionDemoMuted;
    setIsMotionDemoMuted(nextMuted);
    if (iframe?.contentDocument) {
      setTemplateAudioMuted(iframe.contentDocument, nextMuted);
    }
  }, [isMotionDemoMuted]);

  const handleIframeLoad = useCallback(
    (e: React.SyntheticEvent<HTMLIFrameElement>) => {
      try {
        const doc = e.currentTarget.contentDocument;
        if (doc) {
          iframeCleanupRef.current?.();
          cleanTemplateWatermarks(doc);
          const cleanupAnimations = setupCineLoveCinematicReveals(doc, false, template.originalSlug || template.slug || template.id);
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

          // Chỉ tự động cuộn demo nếu người dùng yêu cầu rõ ràng (initialPlayMotionDemo === true)
          if (initialPlayMotionDemo) {
            setIsPlayingMotionDemo(true);
            startMotionDemo(doc, {
              speed: motionDemoSpeedRef.current * 56,
              delayAfterOpenMs: 120,
              onProgress: (pct) => setMotionDemoProgress(pct),
              onStop: () => setIsPlayingMotionDemo(false),
            });
          } else {
            setIsPlayingMotionDemo(false);
            setMotionDemoProgress(0);
          }

          // Gắn bộ bắt mở thiệp dự phòng nếu người dùng bấm phong bì/nắp (chỉ mở thiệp, không tự cuộn)
          const cleanupOpening = bindOpeningAndAutoScroll(doc, () => {
            handleOpenInvitation();
          });

          const textScrubTimer = window.setTimeout(() => stripCineLoveTextNodes(doc), 600);
          setReadyScope(currentScope);
          iframeCleanupRef.current = () => {
            doc.querySelectorAll<HTMLMediaElement>('audio,video').forEach(media => { media.pause(); });
            cleanupAnimations();
            cleanupDemoForms();
            cleanupOpening();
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

  const handleShare = () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('Đã sao chép liên kết vào bộ nhớ tạm! 📋');
      });
    } else {
      showToast('Đã sẵn sàng chia sẻ liên kết!');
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

  const fullDemoUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${template.demoUrl}`
      : `${template.demoUrl}`;

  const qrCodeImageUrl = useMemo(() => generateQrSvgDataUrl(fullDemoUrl), [fullDemoUrl]);

  const cardPreviewImage =
    template.thumbnailUrl || template.listingUrl || template.showcaseUrl;

  return (
    <div
      className={`feedLayout_feed__jIIvL ${isModal ? 'fixed inset-0 z-50' : 'relative w-full h-screen'}`}
      role="dialog"
      aria-modal={isModal}
      aria-label={`Xem trước mẫu ${template.name}`}
    >
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] px-4 py-2.5 rounded-full bg-black/85 text-white text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-3 duration-200">
          {toastMessage}
        </div>
      )}

      {/* CỘT 1: THANH THÔNG TIN BÊN TRÁI (feedLayout_side__cEJ5f) */}
      <aside className="feedLayout_side__cEJ5f">
        <div className="flex items-center justify-between">
          <a href="/" className="feedLayout_brand__jp8cJ">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#e8436a"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span>CineLove</span>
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

        <p className="feedLayout_sideFoot__AckKV">© 2026 CineLove · Chung Đôi</p>
      </aside>

      {/* CỘT 2: KHÔNG GIAN TRÌNH DIỄN THIỆP Ở GIỮA (feedLayout_stage__zQjhY) */}
      <main className="feedLayout_stage__zQjhY">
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
                key={`${template.id}-${iframeKey}`}
                src={template.demoUrl}
                title={`Xem trước mẫu ${template.name}`}
                className={`h-full w-full border-0 bg-white transition-opacity duration-150 ${isIframeReady ? 'opacity-100' : 'opacity-0'}`}
                allow="autoplay; fullscreen"
                onLoad={handleIframeLoad}
              />
            </div>

            {/* THANH ĐIỀU KHIỂN VIDEO DEMO & TIẾN TRÌNH THỰC TẾ (HUD) CĂN ĐÁY THIỆP CHUẨN MẪU WEB */}
            <div className="relative z-40 flex shrink-0 justify-center bg-white px-2 py-2">
              <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-gray-200/90 bg-white px-2.5 py-1.5 text-gray-800 text-xs">
                {/* Nút Play/Pause Demo */}
                <button
                  type="button"
                  onClick={handleToggleMotionDemo}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold shadow-xs transition cursor-pointer ${
                    isPlayingMotionDemo
                      ? 'bg-[#e8436a] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isPlayingMotionDemo ? (
                    <>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      <span>Tiếp tục</span>
                    </>
                  )}
                </button>

                {/* Nút Phát lại từ đầu */}
                <button
                  type="button"
                  onClick={handleReplayMotionDemo}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition cursor-pointer"
                  title="Đóng lại thiệp và xem lại từ đầu"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  <span className="hidden sm:inline">Phát lại</span>
                </button>

                {/* Chọn tốc độ */}
                <div className="flex items-center gap-0.5 rounded-full bg-gray-100 p-0.5 text-[10px]">
                  {([0.75, 1, 1.5] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => handleChangeDemoSpeed(spd)}
                      className={`rounded-full px-1.5 py-0.5 font-bold transition cursor-pointer ${
                        motionDemoSpeed === spd
                          ? 'bg-white text-gray-900 shadow-2xs'
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                {/* Nút Bật/Tắt Âm Thanh */}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="rounded-full p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition cursor-pointer"
                  title={isMotionDemoMuted ? 'Bật âm nhạc' : 'Tắt âm nhạc'}
                >
                  {isMotionDemoMuted ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m11 5-6 4H2v6h3l6 4V5zM22 9l-6 6M16 9l6 6" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#e8436a" strokeWidth="2">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
                    </svg>
                  )}
                </button>

                {/* % tiến trình cuộn nếu đang chạy */}
                {isPlayingMotionDemo && (
                  <span className="font-mono text-[11px] font-semibold text-rose-600">
                    {motionDemoProgress}%
                  </span>
                )}

                {/* Nút Chỉnh sửa mẫu màu hồng nổi bật */}
                {onSelectTemplate ? (
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(template)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#e8436a] px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#d6345b] transition cursor-pointer"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                    <span>Chỉnh sửa mẫu</span>
                  </button>
                ) : (
                  <a
                    href={`/editor-template/${template.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#e8436a] px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#d6345b] transition"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                    <span>Chỉnh sửa mẫu</span>
                  </a>
                )}

                {/* Nút Đóng */}
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Đóng"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-800 transition cursor-pointer"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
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
              onClick={() => setActiveTab('wishes')}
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
                setIsPlayingMotionDemo(false);
                const gift = doc.querySelector<HTMLElement>('[data-cl-gift-card], .qr-box-component');
                if (gift) {
                  gift.click();
                } else {
                  // Reuse the invitation's existing gift dialog rather than
                  // directing visitors to the unrelated phone-preview tab.
                  void import('../cinelove-editor/cineLoveCanvasBridge').then(({ openCineLoveGiftQrModal }) => {
                    if (iframeRef.current?.contentDocument === doc) openCineLoveGiftQrModal(doc);
                  });
                }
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
              onClick={() => setActiveTab('phone')}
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
      <aside className="feedLayout_panel__amdTn">
        {/* Thanh chuyển Tab */}
        <div className="feedLayout_tabs__lzkAk" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'wishes'}
            className="feedLayout_tab__7xtYZ"
            onClick={() => setActiveTab('wishes')}
          >
            Lời chúc
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'phone'}
            className="feedLayout_tab__7xtYZ"
            onClick={() => setActiveTab('phone')}
          >
            Xem trên điện thoại
          </button>
        </div>

        {/* Tab 1: Danh sách lời chúc */}
        {activeTab === 'wishes' && (
          <>
            <div className="feedLayout_panelBody__k__ER">
              <p className="feedLayout_count__r6jnL">{wishes.length} lời chúc từ bạn bè & người thân</p>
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
          </>
        )}

        {/* Tab 2: Quét mã QR xem trên điện thoại */}
        {activeTab === 'phone' && (
          <div className="feedLayout_panelBody__k__ER">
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
      </aside>
    </div>
  );
}
