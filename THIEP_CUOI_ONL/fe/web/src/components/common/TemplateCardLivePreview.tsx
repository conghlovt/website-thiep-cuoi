import { TemplateFrame } from './TemplateFrame';
import { loadPreviewModules } from './previewModules';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { WeddingTemplate } from '../../types/domain';
import type { PreviewPhase } from './card-preview/cardPreviewCoordinator';
import type { TemplatePreviewMetadata } from './templatePreviewMetadata';
import { PublicInvitationEngagement } from '../../features/invitation/PublicInvitationEngagement';
import { createDefaultPageSettings } from '../../features/lovea-editor/loveaAutosave';
import './card-preview/card-preview.css';

const previewRootSelector = '#root-page-container,[data-autoscroll-root],[data-cd-scroll-container],.node';

/** Same source document and opening engine as the editor and published invitation. */
export function TemplateCardLivePreview({ template, mode = 'card', active = true, onPhaseChange, onMetadata }: {
  template: WeddingTemplate; mode?: 'card' | 'detail'; active?: boolean;
  onPhaseChange?: (phase: PreviewPhase) => void;
  onMetadata?: (value: TemplatePreviewMetadata) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const engagementFrame = useRef<HTMLIFrameElement>(null);
  const engagementSettings = useMemo(() => ({ ...createDefaultPageSettings(template), showBottomToolbar: mode === 'detail' }), [template, mode]);
  const cleanup = useRef<(() => void) | null>(null);
  const generation = useRef(0);
  const activeRef = useRef(active);
  const notify = useRef(onPhaseChange);
  useEffect(() => { notify.current = onPhaseChange; }, [onPhaseChange]);
  const control = useRef<{ update: () => void; open: () => void } | null>(null);
  const [phase, setPhase] = useState<PreviewPhase>('LOADING');
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const change = (next: PreviewPhase) => { setPhase(next); notify.current?.(next); };
  const dispose = useCallback(() => { generation.current++; cleanup.current?.(); control.current = null; }, []);

  useEffect(() => { activeRef.current = active; control.current?.update(); }, [active]);
  useEffect(() => { playingRef.current = playing; control.current?.update(); }, [playing]);
  useEffect(() => {
    const element = viewport.current!;
    const resize = () => element.style.setProperty('--card-preview-scale', String(Math.max(1, element.clientWidth) / 500));
    resize(); const observer = new ResizeObserver(resize); observer.observe(element);
    return () => { observer.disconnect(); dispose(); };
  }, [dispose]);
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (!control.current) { setPhase('ERROR'); notify.current?.('ERROR'); }
    }, 15000);
    return () => clearTimeout(timeout);
  }, [attempt]);

  const started = useRef<Document | null>(null);
  const initialize = async (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument;
    if (doc && started.current === doc) return;
    started.current = doc;
    const version = ++generation.current;
    cleanup.current?.(); control.current = null;
    if (!doc?.defaultView || !doc.querySelector(previewRootSelector)) throw Error('Không tải được tài liệu thiệp.');
    const [runtime, opening, guard, bridge, metadata] = await loadPreviewModules(mode === 'detail');
    if (version !== generation.current || !frame.isConnected || frame.contentDocument !== doc) return;
    runtime.cleanTemplateWatermarks(doc);
    runtime.restoreEnvelope(doc);
    bridge?.bindLoveaGiftQrInteractions(doc, engagementSettings);
    const releaseReveals = runtime.setupLoveaCinematicReveals(doc, false, template.originalSlug, mode === 'card');
    const releaseForms = guard.installDemoFormGuard(doc);
    const root = runtime.getTemplateScrollRoot(doc);
    root.style.setProperty('scroll-behavior', 'auto', 'important');
    root.style.setProperty('overflow-anchor', 'none', 'important');
    root.scrollTop = 0;
    const style = doc.createElement('style');
    style.textContent = 'html[data-live-preview-paused="true"] *{animation-play-state:paused!important}';
    doc.head.append(style);
    const mute = () => doc.querySelectorAll<HTMLMediaElement>('audio,video').forEach(media => { media.muted = true; media.pause(); });
    const mediaStarted = () => { if (mode === 'card') mute(); };
    if (mode === 'card') { mute(); doc.addEventListener('play', mediaStarted, true); }
    let raf = 0, last = 0, position = 0, disposed = false, opened = false, openingStarted = false, visible = true;
    let cancelOpening = () => {};
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pausedAnimations = new Set<Animation>();
    const cancel = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
    const canPlay = () => opened && visible && !document.hidden && !motion.matches && (mode === 'card' ? activeRef.current : playingRef.current);
    const tick = (now: number) => {
      raf = 0;
      if (disposed || !canPlay()) return;
      const bottom = Math.max(0, root.scrollHeight - root.clientHeight);
      const scale = Math.max(.1, viewport.current!.clientWidth / 500);
      position = Math.min(bottom, position + (last ? Math.min(now - last, 50) : 0) * .05 / scale);
      root.scrollTop = position; last = now;
      if (position >= bottom - 1) { change('COMPLETED'); setPlaying(false); return; }
      raf = requestAnimationFrame(tick);
    };
    const update = () => {
      cancel();
      if (disposed || !opened) return;
      const running = canPlay();
      doc.documentElement.dataset.livePreviewPaused = String(!running);
      if (running) {
        pausedAnimations.forEach(animation => { if (animation.playState === 'paused') animation.play(); });
        pausedAnimations.clear();
      } else {
        doc.getAnimations().forEach(animation => {
          if (animation.playState === 'running') { pausedAnimations.add(animation); animation.pause(); }
        });
      }
      if (!running) { if (mode === 'card') mute(); return; }
      position = root.scrollTop; raf = requestAnimationFrame(tick);
    };
    const open = () => {
      if (openingStarted) return;
      openingStarted = true; change('OPENING');
      delete doc.documentElement.dataset.livePreviewPaused;
      // Dispatch the template's existing opening action. Never dismiss its artwork.
      const generated = doc.querySelector<HTMLElement>('.core-cover');
      if (generated) {
        const complete = () => { if (disposed || opened) return; opened = true; change('OPENED'); setPlaying(!motion.matches); update(); };
        const finished = (event: TransitionEvent) => { if (event.target === generated && event.propertyName === 'transform') complete(); };
        generated.addEventListener('transitionend', finished);
        cancelOpening = () => generated.removeEventListener('transitionend', finished);
        generated.click();
        if (motion.matches || doc.defaultView!.getComputedStyle(generated).transitionDuration === '0s') complete();
      } else {
        // The visitor already activated this card before its lazy document loaded.
        // Forward that action to the source CTA, including covers that reject
        // automatic v5:open requests during initialization.
        const sourceAction = doc.querySelector<HTMLElement>('[data-v5-cover] .v5-open, [data-cl-collection-cover]');
        if (sourceAction) sourceAction.click();
        else runtime.triggerOpenEnvelope(doc);
        cancelOpening = opening.waitForSourceOpeningComplete(doc, () => {
          if (disposed) return;
          opened = true; change('OPENED'); setPlaying(!motion.matches); update();
        });
      }
      if (mode === 'card') mute();
    };
    const pause = () => { if (opened) { setPlaying(false); if (mode === 'card') notify.current?.('PAUSED'); } };
    const pauseOnForm = (event: Event) => { if ((event.target as Element)?.matches('input,textarea,select,button')) pause(); };
    const pauseOnKey = (event: KeyboardEvent) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) pause(); };
    const visibility = () => { if (document.hidden) pause(); update(); };
    const reduced = () => { if (motion.matches) pause(); update(); };
    const step = () => {
      if (!opened || disposed) return;
      cancel(); root.scrollTop = Math.min(Math.max(0, root.scrollHeight - root.clientHeight), root.scrollTop + root.clientHeight * .72);
      position = root.scrollTop;
    };
    const owner = viewport.current?.closest('[data-card-preview]');
    owner?.addEventListener('card-preview-step', step);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (!visible) pause(); update(); });
    intersection.observe(frame);
    document.addEventListener('visibilitychange', visibility);
    motion.addEventListener('change', reduced);
    doc.addEventListener('wheel', pause, { passive: true });
    doc.addEventListener('touchstart', pause, { passive: true });
    doc.addEventListener('pointerdown', pause, { passive: true });
    doc.addEventListener('focusin', pauseOnForm);
    doc.addEventListener('keydown', pauseOnKey);
    control.current = { update, open };
    cleanup.current = () => {
      disposed = true; cancel(); cancelOpening(); intersection.disconnect(); releaseReveals(); releaseForms(); mute(); style.remove();
      document.removeEventListener('visibilitychange', visibility); motion.removeEventListener('change', reduced);
      doc.removeEventListener('play', mediaStarted, true); doc.removeEventListener('wheel', pause); doc.removeEventListener('touchstart', pause); doc.removeEventListener('pointerdown', pause);
      doc.removeEventListener('focusin', pauseOnForm); doc.removeEventListener('keydown', pauseOnKey);
      owner?.removeEventListener('card-preview-step', step);
    };
    // Decode only the visible cover resources; the source keeps its lazy interior loading.
    if (mode === 'card') await Promise.race([Promise.all([doc.fonts.ready.catch(() => {}), ...Array.from(doc.images).filter(image => {
      const bounds = image.getBoundingClientRect(); return bounds.width > 0 && bounds.height > 0 && bounds.bottom > 0 && bounds.top < root.clientHeight;
    }).slice(0, 8).map(image => image.decode().catch(() => {}))]), new Promise(resolve => doc.defaultView!.setTimeout(resolve, 2000))]);
    if (disposed || version !== generation.current) return;
    if (metadata && onMetadata) onMetadata(metadata.readTemplatePreviewMetadata(doc));
    setReady(true);
    if (mode === 'card') open();
  };
  const fail = () => { cleanup.current?.(); control.current = null; setReady(false); change('ERROR'); };
  useEffect(() => {
    if (mode === 'detail') void loadPreviewModules(true).catch(() => {});
  }, [mode]);
  const toggle = () => {
    if (phase === 'LOADING') { if (ready) control.current?.open(); return; }
    if (phase === 'COMPLETED') { setReady(false); setPlaying(false); change('LOADING'); setAttempt(value => value + 1); }
    else if (phase === 'OPENED' || phase === 'PAUSED' || phase === 'PREVIEWING') setPlaying(value => !value);
    else control.current?.open();
  };
  return <div ref={viewport} className={`card-interior-viewport ${mode === 'detail' ? 'card-live-detail' : ''}`} data-ready={ready} data-live-preview-phase={phase}>
    {phase !== 'ERROR' && <TemplateFrame frameRef={engagementFrame} early={mode === 'detail'} key={attempt} src={template.demoUrl} title={`Xem thiệp ${template.name}`} sandbox="allow-scripts allow-same-origin"
      aria-hidden={mode === 'card' ? true : undefined} tabIndex={mode === 'card' ? -1 : 0}
      className="card-interior-frame" data-card-preview-frame={template.originalSlug}
      onReady={frame => { void initialize(frame).catch(fail); }} onError={fail} />}
    {!ready && <span className="card-preview-status" role={phase === 'ERROR' ? 'alert' : 'status'}>
      {phase === 'ERROR' ? 'Chưa tải được thiệp. Chạm để thử lại.' : 'Đang tải bìa thiệp…'}
      {phase === 'ERROR' && mode === 'detail' && <button type="button" onClick={() => { change('LOADING'); setAttempt(value => value + 1); }}>Thử lại</button>}
    </span>}
    {mode === 'detail' && ready && <>
      {phase === 'LOADING' && <button type="button" className="card-preview-trigger" aria-label="Chạm để mở thiệp xem trước" onClick={toggle} />}
      {phase !== 'LOADING' && phase !== 'OPENING' && <button type="button" className="card-live-transport" onClick={toggle} aria-label={playing ? 'Tạm dừng xem trước' : 'Tiếp tục xem trước'}>
        {phase === 'COMPLETED' ? <RotateCcw size={18} /> : playing ? <Pause size={18} /> : <Play size={18} />}
      </button>}

    </>}
    <PublicInvitationEngagement key={`engagement-${attempt}`} settings={engagementSettings} iframe={engagementFrame} ready={ready && active} floating={mode !== 'detail'} demo />
  </div>;
}
