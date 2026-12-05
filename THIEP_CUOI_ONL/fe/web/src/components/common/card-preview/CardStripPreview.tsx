import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { WeddingTemplate } from '../../../types/domain';
import { getStripDocument, prepareStrip, STRIP_HEIGHT, STRIP_WIDTH } from './cardPreviewAssets';
import './card-preview.css';

const LiveFallback = lazy(() => import('./CardInteriorRunner').then(module => ({ default: module.CardInteriorRunner })));

export function CardStripPreview({ template, active = true }: { template: WeddingTemplate; active?: boolean }) {
  return getStripDocument(template.originalSlug)
    ? <StripRunner key={template.originalSlug} slug={template.originalSlug} active={active} />
    : <Suspense fallback={null}><LiveFallback template={template} active={active} /></Suspense>;
}

/** Virtualized real-document captures: one moving card, at most three strips in its DOM. */
function StripRunner({ slug, active }: { slug: string; active: boolean }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const control = useRef<((play: boolean) => void) | null>(null);
  const playing = useRef(active);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => { playing.current = active; control.current?.(active); }, [active]);
  useEffect(() => {
    const container = viewport.current!, surface = track.current!, content = getStripDocument(slug)!;
    const local = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    let disposed = false, ready = false, visible = true;
    let position = 0, scale = 1, bottom = 0, base = -1, last = 0, raf = 0;
    let returnStart = 0, returnFrom = 0;
    let mode: 'forward' | 'return' | 'stopped' = 'stopped';
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const cancel = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
    const draw = () => {
      const next = Math.floor(position / STRIP_HEIGHT);
      if (base !== next) {
        if (!local.has(next)) { load(next); return false; }
        base = next;
        surface.replaceChildren();
        for (const [index, image] of local) {
          if (index < base || index > base + 2) { local.delete(index); continue; }
          image.className = 'card-interior-strip';
          image.dataset.cardPreviewStrip = String(index);
          image.style.top = `${(index - base) * STRIP_HEIGHT}px`;
          surface.append(image);
        }
        for (let index = base; index < Math.min(content.count, base + 3); index++) load(index);
      }
      surface.style.transform = `scale(${scale}) translate3d(0, ${-(position - base * STRIP_HEIGHT)}px, 0)`;
      return true;
    };
    const tick = (now: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      if (mode === 'return') {
        const progress = Math.min(1, (now - returnStart) / 160);
        position = returnFrom * Math.pow(1 - progress, 3); draw();
        if (progress === 1) { mode = 'stopped'; return; }
      } else if (mode === 'forward' && playing.current && !motion.matches) {
        const target = Math.min(bottom, position + (last ? Math.min(now - last, 40) : 0) * 0.065 / scale);
        const next = Math.floor(target / STRIP_HEIGHT);
        if (!local.has(next)) { load(next); last = now; return; }
        position = target; draw();
        if (position >= bottom) { mode = 'stopped'; return; }
      } else return;
      last = now; if (!raf) raf = requestAnimationFrame(tick);
    };
    const update = (play: boolean) => {
      cancel();
      if (disposed || !ready || !visible || document.hidden) return;
      if (!play) {
        if (motion.matches) { position = 0; base = -1; load(0); draw(); mode = 'stopped'; return; }
        mode = 'return'; returnFrom = position; returnStart = performance.now(); load(0);
      } else mode = motion.matches ? 'stopped' : 'forward';
      if (mode !== 'stopped') raf = requestAnimationFrame(tick);
    };
    function load(index: number) {
      if (index >= content.count || local.has(index) || pending.has(index)) return;
      pending.add(index);
      const asset = prepareStrip(slug, index, true);
      const accept = (image: HTMLImageElement) => {
        pending.delete(index);
        if (disposed) return;
        const current = Math.floor(position / STRIP_HEIGHT);
        if (index < current || index > current + 2) return;
        local.set(index, image); base = -1; draw();
        if (!ready && index === 0) { ready = true; setStatus('ready'); }
        if (!raf) update(playing.current);
      };
      if (asset.ready) accept(asset.image);
      else void asset.promise.then(accept, () => { pending.delete(index); if (!disposed && index === 0) setStatus('failed'); });
    }
    const resize = () => {
      scale = Math.max(1, container.clientWidth) / STRIP_WIDTH;
      bottom = Math.max(0, content.height - container.clientHeight / scale);
      position = Math.min(position, bottom); draw();
    };
    const step = () => {
      if (!playing.current || !ready) return;
      cancel(); mode = 'stopped'; position = Math.min(bottom, position + container.clientHeight * 0.72 / scale); draw();
    };
    const hidden = () => { if (document.hidden) cancel(); else update(playing.current); };
    const reduced = () => update(playing.current);
    const owner = container.closest('[data-card-preview]');
    const size = new ResizeObserver(resize); size.observe(container);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) update(playing.current); else cancel(); });
    intersection.observe(container);
    document.addEventListener('visibilitychange', hidden); motion.addEventListener('change', reduced);
    owner?.addEventListener('card-preview-step', step); control.current = update;
    resize(); load(0);
    return () => {
      disposed = true; cancel(); size.disconnect(); intersection.disconnect();
      document.removeEventListener('visibilitychange', hidden); motion.removeEventListener('change', reduced);
      owner?.removeEventListener('card-preview-step', step); surface.replaceChildren(); local.clear(); control.current = null;
    };
  }, [slug]);

  return <div ref={viewport} className="card-interior-viewport" data-ready={status === 'ready'} data-returning={!active} data-card-preview-document={slug} data-document-height={getStripDocument(slug)?.height}>
    <div ref={track} className="card-interior-strip-track" aria-hidden="true" />
    {status !== 'ready' && <span className="card-preview-status" role="status">{status === 'failed' ? 'Chưa tải được bản xem trước' : 'Đang tải nội dung thiệp…'}</span>}
  </div>;
}
