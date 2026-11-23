import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { WeddingTemplate } from '../../types/domain';
import { TemplatePreviewMessages } from './TemplatePreviewMessages';
import { installDemoFormGuard } from '../../features/invitation/demoFormGuard';
import { PREVIEW_MESSAGES_STYLE } from '../../features/invitation/previewMessagesConfig';

/** A disposable catalog preview; never shares the full-screen demo player. */
export function TemplateCardLivePreview({ template, mode = 'card' }: {
  template: WeddingTemplate;
  mode?: 'card' | 'detail';
}) {
  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const cleanup = useRef<(() => void) | null>(null);
  const disposed = useRef(false);
  const [playing, setPlaying] = useState(() => mode === 'card' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [coverOpened, setCoverOpened] = useState(false);
  const playingRef = useRef(playing);
  const openPreview = useRef<(() => void) | null>(null);
  useEffect(() => { playingRef.current = playing; }, [playing]);
  useEffect(() => {
    disposed.current = false;
    const timer = window.setTimeout(() => setArmed(true), 180);
    return () => {
      disposed.current = true;
      window.clearTimeout(timer);
      cleanup.current?.();
    };
  }, []);

  const initialize = async (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument;
    if (!doc?.defaultView) return;
    const runtime = await import('../../features/invitation/templateDomSync');
    if (disposed.current || !frame.isConnected || frame.contentDocument !== doc) return;
    cleanup.current?.();
    const liveSource = template.source === 'CINELOVE';
    if (liveSource) {
      runtime.cleanTemplateWatermarks(doc);
      if (mode === 'card' && runtime.hasFullscreenOpeningOverlay(doc)) {
        runtime.dismissFullscreenOpeningImmediately(doc);
      } else {
        runtime.restoreEnvelope(doc);
      }
    }
    const revealCleanup = liveSource
      ? runtime.setupCineLoveCinematicReveals(doc, false, template.originalSlug, mode === 'card') : () => {};
    const root = runtime.getTemplateScrollRoot(doc);
    if (!root) { revealCleanup(); throw new Error('Missing preview scroll root'); }
    doc.querySelectorAll('audio,video').forEach(media => {
      const player = media as HTMLMediaElement;
      if (player instanceof doc.defaultView!.HTMLAudioElement && player.getAttribute('src')) {
        const source = new URL(player.src, frame.src);
        if (source.hostname === 'assets.cinelove.me' && source.pathname.startsWith('/mp3/')) {
          player.src = `/legacy/cinelove/_external/assets.cinelove.me${source.pathname}`;
        }
      }
      player.muted = true;
      player.pause();
    });
    if (root instanceof doc.defaultView.HTMLElement) {
      root.style.setProperty('overflow-y', 'auto', 'important');
      root.style.setProperty('scroll-behavior', 'auto', 'important');
    }
    root.scrollTop = 0;
    let position = 0;
    let lastWrittenTop = 0;
    let last = 0;
    let animation = 0;
    let started = performance.now();
    let opened = false;
    const open = () => {
      if (opened) {
        position = root.scrollTop;
        lastWrittenTop = position;
        setPlaying(true);
        return;
      }
      opened = true;
      if (liveSource) runtime.triggerOpenEnvelope(doc);
      if (mode === 'detail') runtime.setTemplateAudioMuted(doc, false);
      started = performance.now();
      setCoverOpened(true);
      setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    openPreview.current = open;
    const openingCleanup = mode === 'detail' && liveSource
      ? runtime.bindOpeningAndAutoScroll(doc, open) : () => {};
    const formCleanup = mode === 'detail' ? installDemoFormGuard(doc) : () => {};
    const pauseForInput = () => { if (mode === 'detail') setPlaying(false); };
    doc.addEventListener('wheel', pauseForInput, { passive: true });
    doc.addEventListener('touchstart', pauseForInput, { passive: true });
    doc.addEventListener('pointerdown', pauseForInput, { passive: true });
    const pauseForKey = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) pauseForInput();
    };
    doc.addEventListener('keydown', pauseForKey);
    const pauseForForm = (event: Event) => {
      if ((event.target as Element)?.matches('input,textarea,select')) pauseForInput();
    };
    doc.addEventListener('focusin', pauseForForm);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopForMotion = () => { if (motion.matches) setPlaying(false); };
    motion.addEventListener('change', stopForMotion);
    const step = (now: number) => {
      if (disposed.current) return;
      const bounds = frame.getBoundingClientRect();
      const visible = !document.hidden && bounds.bottom > 0 && bounds.top < window.innerHeight;
      if (playingRef.current && visible && last && now - started > (mode === 'detail' ? 1500 : 260)) {
        if (mode === 'detail' && Math.abs(root.scrollTop - lastWrittenTop) > 12) {
          position = root.scrollTop;
          lastWrittenTop = position;
          setPlaying(false);
        } else {
          // Keep roughly the same invitation-space speed at each card width.
          position += Math.min(now - last, 64) / 1000 * (mode === 'detail' ? 90 : 340) * Math.min(1, bounds.width / 500);
          root.scrollTop = position;
          lastWrittenTop = root.scrollTop;
        }
      } else {
        position = root.scrollTop;
        lastWrittenTop = position;
      }
      last = now;
      if (playingRef.current && root.scrollTop + root.clientHeight >= root.scrollHeight - 1) setPlaying(false);
      animation = requestAnimationFrame(step);
    };
    animation = requestAnimationFrame(step);
    cleanup.current = () => {
      doc.querySelectorAll<HTMLMediaElement>('audio,video').forEach(media => { media.pause(); });
      cancelAnimationFrame(animation);
      revealCleanup();
      openingCleanup();
      formCleanup();
      openPreview.current = null;
      doc.removeEventListener('wheel', pauseForInput);
      doc.removeEventListener('touchstart', pauseForInput);
      doc.removeEventListener('pointerdown', pauseForInput);
      doc.removeEventListener('keydown', pauseForKey);
      doc.removeEventListener('focusin', pauseForForm);
      motion.removeEventListener('change', stopForMotion);
    };
    setReady(true);
  };

  const loadingCover = <div role="status" data-preview-cover-loading
    className="absolute inset-0 grid place-items-center bg-[#f9f1ef] px-6 text-center text-xs text-rose-900/70">
    {loadFailed ? 'Không tải được bìa thiệp. Hãy đóng và mở lại.' : 'Đang tải bìa thiệp…'}
  </div>;
  if (!armed) return mode === 'detail' ? loadingCover : null;
  const listing = (template.listingUrl || template.showcaseUrl || template.thumbnailUrl)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const preview = <iframe
    src={template.source === 'CINELOVE' ? template.demoUrl : undefined}
    srcDoc={template.source === 'CHUNGDOI' ? `<!doctype html><html lang="vi"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;background:#fff;scrollbar-width:none}img{display:block;width:100%;height:auto}::-webkit-scrollbar{display:none}</style></head><body><img src="${listing}" alt="Nội dung mẫu thiệp"></body></html>` : undefined}
    title={`Cuộn xem mẫu ${template.name}`}
    allow={mode === 'detail' ? 'autoplay' : undefined}
    aria-hidden={mode === 'card' ? true : undefined}
    tabIndex={mode === 'card' ? -1 : 0}
    onLoad={event => {
      void initialize(event.currentTarget).catch(() => {
        cleanup.current?.();
        if (!disposed.current) {
          setReady(false);
          setLoadFailed(true);
        }
      });
    }}
    onError={() => {
      cleanup.current?.();
      if (!disposed.current) {
        setReady(false);
        setLoadFailed(true);
      }
    }}
    className={`${mode === 'card' ? 'pointer-events-none' : ''} absolute inset-0 h-full w-full border-0 bg-white transition-opacity duration-150 ${ready ? 'opacity-100' : 'opacity-0'}`}
  />;
  if (mode === 'card') return preview;
  return <div className="absolute inset-0 isolate flex flex-col overflow-hidden rounded-[inherit]" data-detail-preview style={PREVIEW_MESSAGES_STYLE}
    onWheelCapture={() => { if (coverOpened) setPlaying(false); }}
    onFocusCapture={event => {
      if (coverOpened && (event.target as Element).matches('input,textarea,select')) setPlaying(false);
    }}
    onPointerDownCapture={event => {
      if (coverOpened && !(event.target as Element).closest('[data-preview-play]')) setPlaying(false);
    }}>
    <div className="relative min-h-0 flex-1">
      {!ready && loadingCover}
      {preview}
      {!coverOpened && <button type="button" disabled={!ready} onClick={() => openPreview.current?.()}
        aria-label="Chạm để mở thiệp xem trước"
        className="absolute inset-0 z-10 cursor-pointer border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rose-400 disabled:cursor-wait" />}
      <TemplatePreviewMessages key={template.id} templateId={template.id} active={coverOpened} />
      {coverOpened && !playing && <button type="button" onClick={() => openPreview.current?.()} data-preview-play
        aria-label="Tiếp tục xem trước" title="Tiếp tục xem thiệp"
        className="preview-liquid-glass preview-liquid-glass--rose absolute top-3 left-3 z-30 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg">
        <Play className="ml-0.5 h-4 w-4 fill-current" />
      </button>}
    </div>
  </div>;
}
