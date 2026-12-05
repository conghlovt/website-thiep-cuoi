import { useEffect, useRef, useState } from 'react';
import type { WeddingTemplate } from '../../../types/domain';
import './card-preview.css';

/** The only live browsing document. Canonical invitations and full demos are untouched. */
export function CardInteriorRunner({ template, active = true }: { template: WeddingTemplate; active?: boolean }) {
  const viewport = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const control = useRef<((running: boolean) => void) | null>(null);
  const running = useRef(active);
  const generation = useRef(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    running.current = active;
    control.current?.(active);
  }, [active]);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const resize = () => element.style.setProperty('--card-preview-scale', String(Math.max(1, element.clientWidth) / 500));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const timeout = window.setTimeout(() => {
      if (!control.current) { cleanup.current?.(); setStatus('failed'); }
    }, 12000);
    const releaseLatestRuntime = () => { generation.current++; cleanup.current?.(); control.current = null; };
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
      releaseLatestRuntime();
      // React removes the iframe browsing context; do not navigate it during
      // StrictMode's setup/cleanup rehearsal while its node is still mounted.
    };
  }, []);

  const initialize = async (element: HTMLIFrameElement) => {
    if (element.getAttribute('src') === 'about:blank') return;
    const version = ++generation.current;
    const doc = element.contentDocument;
    if (!doc?.defaultView) throw Error('Preview document unavailable');
    if (!doc.querySelector('#root-page-container,[data-autoscroll-root],[data-cd-scroll-container],.node')) throw Error('Not an invitation document');
    const runtime = await import('../../../features/invitation/templateDomSync');
    if (version !== generation.current || !element.isConnected || element.contentDocument !== doc) return;
    cleanup.current?.();
    runtime.cleanTemplateWatermarks(doc);
    runtime.dismissFullscreenOpeningImmediately(doc);
    // Omit opening UI only inside this muted, read-only browsing copy. Never click it.
    doc.querySelectorAll('[data-v5-cover],.v5-replay,[data-v5-replay]').forEach(node => node.remove());
    delete doc.documentElement.dataset.v5Pending;
    doc.documentElement.dataset.cardPreview = 'true';
    doc.querySelectorAll<HTMLElement>('[inert]').forEach(node => { node.inert = false; });
    doc.querySelectorAll<HTMLElement>('#root-page-container,[data-video-preload="true"]').forEach(node => {
      node.style.setProperty('display', 'block', 'important');
      node.style.setProperty('visibility', 'visible', 'important');
      node.style.setProperty('filter', 'none', 'important');
    });
    const style = doc.createElement('style');
    style.textContent = '[data-v5-cover],.v5-replay,.audio-toggle{display:none!important}::-webkit-scrollbar{display:none!important}html{scrollbar-width:none!important}';
    doc.head.append(style);
    const release = runtime.setupCineLoveCinematicReveals(doc, false, template.originalSlug, true);
    const root = runtime.getTemplateScrollRoot(doc);
    root.dataset.interiorScrollRoot = 'true';
    root.style.setProperty('overflow-y', 'auto', 'important');
    root.style.setProperty('scroll-behavior', 'auto', 'important');
    root.style.setProperty('scroll-snap-type', 'none', 'important');
    root.style.setProperty('overflow-anchor', 'none', 'important');
    root.scrollTop = 0;
    const rootTop = root.getBoundingClientRect().top;
    const envelopes = [...doc.querySelectorAll<HTMLElement>('.animated-envelope-component,.envelope-container')];
    const openingBottom = Math.max(0, ...envelopes.map(node => {
      const rect = node.getBoundingClientRect();
      return rect.top < rootTop + root.clientHeight * 2 ? rect.bottom - rootTop : 0;
    }));
    envelopes.forEach(node => node.remove());
    // An inline envelope occupies story space even after its UI is removed.
    // Begin at the interior below that opening, rather than showing a blank gap.
    const startPosition = openingBottom ? openingBottom + 16 : 0;
    const startingTop = () => Math.min(startPosition, Math.max(0, root.scrollHeight - root.clientHeight));
    root.scrollTop = startingTop();
    const mute = () => doc.querySelectorAll<HTMLMediaElement>('audio,video').forEach(media => { media.muted = true; media.pause(); media.preload = 'none'; });
    mute();
    const prevent = (event: Event) => event.preventDefault();
    const pauseMedia = (event: Event) => { const media = event.target as HTMLMediaElement; media.muted = true; media.pause(); };
    doc.addEventListener('play', pauseMedia, true);
    doc.addEventListener('submit', prevent, true);
    doc.addEventListener('click', prevent, true);
    let raf = 0, last = 0, position = 0, returningAt = 0, returnFrom = 0;
    let visible = true, disposed = false, contentReady = false;
    let cancelReadiness: () => void = () => {};
    let readinessTimer: number | undefined;
    let mode: 'forward' | 'return' | 'stopped' = 'stopped';
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const cancel = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
    const tick = (now: number) => {
      raf = 0;
      if (disposed || !element.isConnected || !visible || document.hidden) return;
      if (mode === 'return') {
        const progress = Math.min(1, (now - returningAt) / 160);
        const target = startingTop();
        root.scrollTop = target + (returnFrom - target) * Math.pow(1 - progress, 3);
        if (progress === 1) { mode = 'stopped'; return; }
      } else if (mode === 'forward' && running.current && !motion.matches) {
        const scale = Math.max(0.1, (viewport.current?.clientWidth || 500) / 500);
        if (last) position += Math.min(now - last, 50) * 0.05 / scale;
        const bottom = Math.max(0, root.scrollHeight - root.clientHeight);
        root.scrollTop = Math.min(position, bottom);
        if (position >= bottom) { mode = 'stopped'; return; }
      } else return;
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const update = (play: boolean) => {
      cancel();
      if (disposed || !contentReady || !visible || document.hidden) return;
      if (!play) {
        if (motion.matches) { root.scrollTop = startingTop(); mode = 'stopped'; return; }
        mode = 'return'; returnFrom = root.scrollTop; returningAt = performance.now();
      } else {
        mode = motion.matches ? 'stopped' : 'forward';
        position = root.scrollTop;
      }
      if (mode !== 'stopped') raf = requestAnimationFrame(tick);
    };
    const visibility = () => { if (document.hidden) cancel(); else update(running.current); };
    const reduced = () => update(running.current);
    const contentChanged = () => {
      if (contentReady && !disposed && running.current && !motion.matches && mode === 'stopped' && root.scrollTop < root.scrollHeight - root.clientHeight - 1) update(true);
    };
    const contentSize = new ResizeObserver(contentChanged);
    contentSize.observe(root);
    const content = doc.getElementById('root-page-container') || root.firstElementChild;
    if (content) contentSize.observe(content);
    const contentNodes = new MutationObserver(contentChanged);
    contentNodes.observe(root, { childList: true, subtree: true });
    const owner = viewport.current?.closest('[data-card-preview]');
    const step = () => {
      if (!running.current || disposed) return;
      cancel(); mode = 'stopped';
      root.scrollTop = Math.min(root.scrollHeight - root.clientHeight, root.scrollTop + root.clientHeight * 0.72);
      position = root.scrollTop;
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) update(running.current); else cancel(); });
    observer.observe(element);
    document.addEventListener('visibilitychange', visibility);
    motion.addEventListener('change', reduced);
    owner?.addEventListener('card-preview-step', step);
    control.current = update;
    cleanup.current = () => {
      disposed = true; cancel(); cancelReadiness(); clearTimeout(readinessTimer); observer.disconnect(); contentSize.disconnect(); contentNodes.disconnect(); release(); mute();
      control.current = null;
      owner?.removeEventListener('card-preview-step', step);
      document.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', reduced);
      doc.removeEventListener('play', pauseMedia, true);
      doc.removeEventListener('submit', prevent, true);
      doc.removeEventListener('click', prevent, true);
    };
    // Poster stays visible until the invitation has a valid layout and its fonts settle.
    const bounds = root.getBoundingClientRect();
    const firstImages = [...doc.images].filter(image => {
      const rect = image.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.bottom >= bounds.top && rect.top <= bounds.bottom;
    }).slice(0, 8);
    await Promise.race([
      Promise.all([doc.fonts.ready.catch(() => {}), ...firstImages.map(image => image.decode().catch(() => {}))]),
      new Promise(resolve => { readinessTimer = window.setTimeout(resolve, 1800); }),
      new Promise<void>(resolve => { cancelReadiness = resolve; }),
    ]);
    clearTimeout(readinessTimer);
    if (disposed || version !== generation.current) return;
    root.scrollTop = startingTop();
    contentReady = true;
    setStatus('ready');
    update(running.current);
  };

  return <div ref={viewport} className="card-interior-viewport" data-ready={status === 'ready'} data-returning={!active}>
    {status !== 'failed' && <iframe ref={frame} src={template.demoUrl} title={`Nội dung ${template.name}`} aria-hidden="true" tabIndex={-1}
      sandbox="allow-scripts allow-same-origin" className="card-interior-frame" data-card-preview-frame={template.originalSlug}
      onLoad={event => { void initialize(event.currentTarget).catch(() => { cleanup.current?.(); setStatus('failed'); }); }}
      onError={() => { cleanup.current?.(); setStatus('failed'); }} />}
    {status !== 'ready' && <span className="card-preview-status" role="status">{status === 'failed' ? 'Chưa tải được bản xem trước' : 'Đang tải nội dung thiệp…'}</span>}
  </div>;
}
