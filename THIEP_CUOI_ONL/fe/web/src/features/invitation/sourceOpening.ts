import { getSourceTemplate } from './sourceTemplateRuntime';

export const LOVEA_OPENING_TRIGGERS = [
  '.envelope-container', '.animated-envelope-component', '.envelope-seal', '.wax-seal',
  '.card-opening-overlay', '.card-opening-container', '.card-opening-panel',
  '.photobooth-opening', '.photobooth-opening__cta', '.photobooth-opening button',
  '.canvas-sliding-door', '.canvas-sliding-door__door', '.canvas-sliding-door__seal',
  '.opening-envelope-splash', '.opening-envelope-page', '.slr-ui-open-button',
  '.ip-opening-container', '.animated-image-overlay',
  '.animated-background', '.animated-image-container', '[data-cl-entry-cover]',
].join(', ');

const OVERLAYS = '.slr-root, .ip-opening-container, .animated-image-overlay, .animated-background, '
  + '.animated-image-container, .photobooth-opening, .opening-envelope-splash, '
  + '.card-opening-overlay, .card-opening-container, .canvas-sliding-door--overlay, [data-cl-entry-cover]';
const OPENING_LAYERS: Record<string, string> = {
  'invitation-card': '.slr-root',
  'intro-page': '.ip-opening-container',
  'animated-image': '.animated-image-overlay, .animated-background, .animated-image-container',
  photobooth: '.photobooth-opening',
  'opening-envelope': '.opening-envelope-splash',
  curtain: '.card-opening-overlay, .card-opening-container',
  'sliding-door': '.canvas-sliding-door--overlay',
};
const timers = new WeakMap<Document, number>();

/** Wait for the actual overlay to leave; this never opens a cover or changes its animation. */
export function waitForSourceOpeningComplete(doc: Document, complete: () => void): () => void {
  const win = doc.defaultView;
  if (!win) return () => {};
  let cancelled = false, timer: number | undefined;
  const cleanup = () => {
    cancelled = true;
    if (timer !== undefined) win.clearTimeout(timer);
    doc.removeEventListener('cl:cover-open', check);
    doc.removeEventListener('cl:opening-complete', check);
  };
  const check = () => {
    if (cancelled) return;
    if (timer !== undefined) win.clearTimeout(timer);
    const visible = !doc.documentElement.hasAttribute('data-v5-pending') && !Array.from(doc.querySelectorAll<HTMLElement>(`[data-v5-cover],${OVERLAYS},.envelope-modal-backdrop`)).some(cover => {
      if (cover.hidden || !cover.getClientRects().length) return false;
      const style = win.getComputedStyle(cover);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
    const envelopeBusy = timers.has(doc) && Boolean(doc.querySelector('.envelope-container'));
    if (visible && !envelopeBusy) { cleanup(); complete(); }
    else timer = win.setTimeout(check, doc.hidden ? 250 : 60);
  };
  doc.addEventListener('cl:cover-open', check);
  doc.addEventListener('cl:opening-complete', check);
  check(); return cleanup;
}

export function findCoverHintBoxes(doc: Document): HTMLElement[] {
  const seen = new Set<HTMLElement>();
  const hints: HTMLElement[] = [];
  const legacyHint = doc.querySelector<HTMLElement>('[data-node-id="Q0QXN8NnYV"]');
  if (legacyHint) {
    seen.add(legacyHint);
    hints.push(legacyHint);
  }
  doc.querySelectorAll<HTMLElement>('.text-box-component, .animated-envelope-component').forEach(node => {
    const candidates = node.classList.contains('animated-envelope-component')
      ? Array.from(node.parentElement?.children || []).filter((el): el is HTMLElement => el instanceof HTMLElement && el !== node)
      : [node];
    for (const box of candidates) {
      if (seen.has(box)) continue;
      const top = parseFloat(box.style.top || '0');
      if (Number.isFinite(top) && top > 950) continue;
      const text = (box.textContent || '').normalize('NFC').replace(/\s+/g, ' ').trim();
      if (/^(?:chạm|nhấn|bấm)\s*(?:để|vào\s+để)?\s*mở(?:\s+thiệp)?$/i.test(text)) {
        seen.add(box);
        hints.push(box);
      }
    }
  });
  return hints;
}

function findEnvelopeModalBackdrops(doc: Document): HTMLElement[] {
  const seen = new Set<HTMLElement>();
  const backdrops: HTMLElement[] = [];
  doc.querySelectorAll<HTMLElement>('.animated-envelope-component').forEach(envelope => {
    let el = envelope.parentElement;
    while (el && el !== doc.body && el !== doc.documentElement) {
      if (el.style.position === 'fixed') {
        if (!seen.has(el)) { seen.add(el); backdrops.push(el); }
        break;
      }
      el = el.parentElement;
    }
  });
  return backdrops;
}

const OVERLAY_ALL_SELECTOR = `${OVERLAYS}, .canvas-sliding-door`;

/** Whether the source document includes a fullscreen opening overlay (curtain, intro-page, sliding-door, card). */
export function hasFullscreenOpeningOverlay(doc: Document): boolean {
  return Boolean(doc?.querySelector(OVERLAY_ALL_SELECTOR));
}

/** Immediately hide fullscreen opening overlays without waiting for curtain/door exit transitions (used for compact card previews). */
export function dismissFullscreenOpeningImmediately(doc: Document): void {
  const win = doc?.defaultView;
  if (!win) return;
  const cover = doc.querySelector('[data-v5-cover]');
  if (cover) {
    cover.dispatchEvent(new win.CustomEvent('v5:open',{detail:{immediate:true}}));
    return;
  }
  const previous = timers.get(doc);
  if (previous !== undefined) win.clearTimeout(previous);
  timers.delete(doc);
  doc.documentElement.dataset.clSharedOpening = 'true';
  doc.documentElement.dataset.clCoverOpen = 'true';
  doc.querySelectorAll<HTMLElement>(OVERLAY_ALL_SELECTOR).forEach(overlay => {
    overlay.classList.add('lovea-opening-dismissed');
    overlay.dataset.clCoverOpen = 'true';
    overlay.style.setProperty('transition', 'none', 'important');
    overlay.style.setProperty('opacity', '0', 'important');
    overlay.style.setProperty('pointer-events', 'none', 'important');
    overlay.style.setProperty('display', 'none', 'important');
  });
  doc.querySelectorAll<HTMLElement>('[data-autoscroll-root], [class*="customScroll"], .pc-content, #app-view-index')
    .forEach(root => {
      root.style.setProperty('overflow-y', 'auto', 'important');
      root.style.setProperty('touch-action', 'auto', 'important');
    });
  doc.querySelectorAll<HTMLElement>('#root-page-container, [data-video-preload="true"]')
    .forEach(card => { card.style.display = 'block'; });
  const EventCtor = doc.defaultView?.CustomEvent || CustomEvent;
  doc.dispatchEvent(new EventCtor('cl:cover-open'));
}

/** Shared cover state for preview, editor and published guest documents. */
export function setSourceOpening(doc: Document, open: boolean): void {
  const win = doc.defaultView;
  if (!win) return;
  const nativeEnvelope = doc.querySelector<HTMLElement>('[data-l53-envelope]');
  if (nativeEnvelope) { nativeEnvelope.dispatchEvent(new win.CustomEvent(open ? 'lovea:envelope-open' : 'lovea:envelope-close')); return; }
  const cover = doc.querySelector('[data-v5-cover]');
  if (cover) {
    cover.dispatchEvent(new win.CustomEvent(open ? 'v5:open' : 'v5:close'));
    return;
  }
  const previous = timers.get(doc);
  if (previous !== undefined) win.clearTimeout(previous);
  timers.delete(doc);
  doc.documentElement.dataset.clSharedOpening = 'true';
  doc.documentElement.dataset.clCoverOpen = String(open);
  const source = getSourceTemplate(doc);
  const hasEnvelope = Boolean(doc.querySelector('.envelope-container'));
  if (hasEnvelope || source?.slug === 'thiep-cuoi-42' || source?.slug === 'thiep-cuoi-44') {
    for (const hint of findCoverHintBoxes(doc)) {
      hint.dataset.clCoverHint = 'true';
      hint.style.visibility = open ? 'hidden' : 'visible';
      hint.style.opacity = open ? '0' : '1';
      hint.style.pointerEvents = open ? 'none' : 'auto';
    }
  }
  const openingType = source?.metadata.openingEffect?.type;
  const configured = source?.metadata.openingEffect?.duration;
  const duration = win.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0
    : typeof configured === 'number' && Number.isFinite(configured) ? Math.max(0, configured) : .9;
  const curtainDuration = win.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0
    : openingType === 'curtain' ? Math.min(duration, 1.15) : duration;
  const fadeDuration = open ? Math.min(curtainDuration, 0.9) : curtainDuration;
  const collectionCover = doc.querySelector('[data-cl-collection-cover]');
  const selector = collectionCover ? '[data-cl-entry-cover]' : openingType ? OPENING_LAYERS[openingType] || OVERLAYS
    : doc.querySelector('[data-cl-entry-cover]') ? '[data-cl-entry-cover]' : source ? '' : OVERLAYS;
  const overlays = selector ? Array.from(doc.querySelectorAll<HTMLElement>(selector)) : [];
  overlays.forEach(overlay => {
    // Collection covers own display, spring and completion, including repeated state updates.
    if (overlay.hasAttribute('data-cl-collection-cover')) {
      overlay.dataset.clCoverOpen = String(open);
      return;
    }
    overlay.classList.remove('lovea-opening-dismissed', 'cinelove-opening-dismissed');
    overlay.style.removeProperty('display');
    if (overlay.hasAttribute('data-cl-entry-cover')) {
      const isBook = overlay.getAttribute('data-cl-entry-cover') === 'book';
      const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      overlay.classList.toggle('is-open', open);
      if (open) {
        overlay.style.pointerEvents = 'none';
        overlay.style.transition = reducedMotion
          ? 'opacity 0.18s ease'
          : isBook
            ? 'opacity 0.46s ease 0.96s'
            : 'opacity 0.36s ease 0.78s';
        overlay.style.opacity = '0';
      } else {
        overlay.style.transition = '';
        overlay.style.opacity = '1';
        overlay.style.pointerEvents = 'auto';
        overlay.style.display = 'flex';
      }
      overlay.dataset.clCoverOpen = String(open);
      return;
    }
    if (overlay.classList.contains('card-opening-container')) {
      overlay.classList.toggle('o', open);
      const fadeDelay = open ? Math.max(0, curtainDuration * 0.42) : 0;
      const containerFade = Math.max(0.35, curtainDuration * 0.55);
      overlay.style.transition = `opacity ${containerFade}s ease ${fadeDelay}s`;
    } else {
      overlay.style.transition = `opacity ${fadeDuration}s ease`;
    }
    overlay.style.opacity = open ? '0' : '1';
    overlay.style.pointerEvents = open ? 'none' : 'auto';
    overlay.dataset.clCoverOpen = String(open);
  });
  const modalBackdrops = findEnvelopeModalBackdrops(doc);
  modalBackdrops.forEach(backdrop => {
    backdrop.style.transition = `opacity ${fadeDuration}s ease`;
    backdrop.dataset.clCoverOpen = String(open);
    if (!open) {
      backdrop.style.display = 'flex';
      backdrop.style.opacity = '1';
      backdrop.style.pointerEvents = 'auto';
    } else {
      backdrop.style.pointerEvents = 'none';
    }
  });
  if (open) {
    const hasBespokeEntry = overlays.some(el => el.hasAttribute('data-cl-entry-cover'));
    const hasBookEntry = overlays.some(el => el.getAttribute('data-cl-entry-cover') === 'book');
    const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const backdropDelay = hasBookEntry
      ? (reducedMotion ? 220 : 1460)
      : hasBespokeEntry
        ? (reducedMotion ? 220 : 1180)
        : modalBackdrops.length > 0
          ? Math.max(fadeDuration * 1000, 1250)
          : fadeDuration * 1000;
    const timer = win.setTimeout(() => {
      overlays.forEach(overlay => {
        if (!overlay.hasAttribute('data-cl-collection-cover') && overlay.dataset.clCoverOpen === 'true') overlay.style.display = 'none';
      });
      modalBackdrops.forEach(backdrop => {
        if (backdrop.dataset.clCoverOpen === 'true') {
          backdrop.style.opacity = '0';
          backdrop.style.display = 'none';
        }
      });
      timers.delete(doc);
      doc.dispatchEvent(new win.CustomEvent('cl:opening-complete'));
    }, backdropDelay);
    timers.set(doc, timer);
  }
  doc.querySelectorAll<HTMLElement>('.envelope-container').forEach(envelope => {
    envelope.setAttribute('aria-expanded', String(open));
    envelope.classList.toggle('open', open);
    envelope.classList.toggle('close', !open);
  });
  doc.querySelectorAll<HTMLElement>('.animated-envelope-component').forEach(envelope => {
    envelope.style.pointerEvents = open ? 'none' : 'auto';
    envelope.style.opacity = '1';
  });
  doc.querySelectorAll<HTMLElement>('.card-opening-panel').forEach(panel => {
    const inline = panel.getAttribute('style');
    if (inline && /assets\.cinelove\.me\/assets\/opening-effects\//i.test(inline)) {
      panel.setAttribute(
        'style',
        inline.replace(/https?:\/\/(?:assets|img|cdn)\.cinelove\.me\/assets\/opening-effects\//gi, '/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/')
      );
    }
  });
  const transforms: Record<string, string> = {
    '.card-opening-panel.l': 'translateX(-105%)',
    '.card-opening-panel.r': 'translateX(105%)',
    '.canvas-sliding-door__door--left': 'translateX(-105%)',
    '.canvas-sliding-door__door--right': 'translateX(105%)',
    '.canvas-sliding-door__seal': 'translate(-50%, -50%) scale(0)',
  };
  // The seal is centred on the door seam with translate(-50%, -50%); never reset it to "none".
  const restingTransforms: Record<string, string> = {
    '.canvas-sliding-door__seal': 'translate(-50%, -50%)',
  };
  for (const [selector, transform] of Object.entries(transforms)) {
    doc.querySelectorAll<HTMLElement>(selector).forEach(element => {
      const panelDuration = element.classList.contains('card-opening-panel') ? curtainDuration : duration;
      element.style.transition = `transform ${panelDuration}s cubic-bezier(0.22, 1, 0.36, 1), opacity ${panelDuration}s ease`;
      element.style.transform = open ? transform : restingTransforms[selector] || 'none';
      element.style.opacity = open ? '0' : '1';
    });
  }
  doc.querySelectorAll<HTMLElement>('.canvas-sliding-door').forEach(door => door.classList.toggle('is-open', open));
  doc.querySelectorAll<HTMLElement>('.photobooth-opening').forEach(cover => cover.classList.toggle('is-exiting', open));
  doc.querySelectorAll<HTMLElement>('.opening-envelope-page').forEach(page => page.classList.toggle('exiting', open));
  if (open) {
    doc.querySelectorAll<HTMLElement>('[data-autoscroll-root], [class*="customScroll"], .pc-content, #app-view-index')
      .forEach(root => {
        root.style.setProperty('overflow-y', 'auto', 'important');
        root.style.setProperty('touch-action', 'auto', 'important');
      });
    doc.querySelectorAll<HTMLElement>('#root-page-container, [data-video-preload="true"]')
      .forEach(card => { card.style.display = 'block'; });
  }
  const EventCtor = doc.defaultView?.CustomEvent || CustomEvent;
  doc.dispatchEvent(new EventCtor(open ? 'cl:cover-open' : 'cl:cover-close'));
}

