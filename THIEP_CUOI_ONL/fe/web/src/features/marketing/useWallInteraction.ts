import { useEffect } from 'react';
import type { RefObject } from 'react';

const INTENT_DELAY = 400;
const SCROLL_SETTLE = 200;

/** Delegated input policy for moving Home rails. Card/catalog rendering stays separate. */
export function useWallInteraction(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let candidate: HTMLElement | null = null;
    let point: { x: number; y: number } | undefined;
    let blockedUntil = 0;
    const settlingRows = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    let gesture: { id: number; row: HTMLElement; x: number; y: number; moved: boolean } | undefined;
    let suppressClickUntil = 0;
    const cancelIntent = () => {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      candidate = null;
    };
    const stopPreviews = () => root.querySelectorAll<HTMLElement>('[data-card-preview]:not([data-card-preview="CLOSED"])')
      .forEach(card => card.dispatchEvent(new Event('card-preview-cancel')));
    const scroll = (event: Event) => {
      blockedUntil = performance.now() + SCROLL_SETTLE;
      cancelIntent();
      stopPreviews();
      // Native horizontal pan/inertia owns only its own row. Page scrolling
      // never touches either row's animation state.
      const row = event.type === 'scroll' && event.target instanceof HTMLElement && event.target.matches('.lovea-wall-row') ? event.target : null;
      if (row && root.contains(row)) {
        // Native pan must stay within one copy. At the CSS animation's furthest
        // translation the second copy still fills this entire scroll viewport.
        // Read only on native scroll input, never in an animation-frame loop.
        const group = row.querySelector<HTMLElement>('.lovea-wall-group');
        if (group) {
          const limit = Math.max(0, group.scrollWidth - row.clientWidth);
          const bounded = Math.max(0, Math.min(limit, row.scrollLeft));
          if (row.scrollLeft !== bounded) row.scrollLeft = bounded;
        }
        row.dataset.gesture = 'true';
        clearTimeout(settlingRows.get(row));
        settlingRows.set(row, setTimeout(() => {
          settlingRows.delete(row);
          if (gesture?.row !== row) row.dataset.gesture = 'false';
        }, SCROLL_SETTLE));
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const previous = point;
      point = { x: event.clientX, y: event.clientY };
      // Boundary events caused by a card moving under a stationary pointer do
      // not count as input. Only an actual change in pointer coordinates arms.
      const distance = previous
        ? Math.hypot(point.x - previous.x, point.y - previous.y)
        : Math.hypot(event.movementX || 0, event.movementY || 0);
      if (distance < .5) return;
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.lovea-wall-row .lovea-showcase-visual') : null;
      if (!card || !root.contains(card) || performance.now() < blockedUntil || !matchMedia('(hover: hover)').matches) {
        cancelIntent();
        return;
      }
      if (candidate === card || card.dataset.cardPreview !== 'PAUSED') return;
      cancelIntent();
      candidate = card;
      timer = setTimeout(() => {
        timer = undefined;
        const hit = point && document.elementFromPoint(point.x, point.y)?.closest('.lovea-showcase-visual');
        if (candidate === card && card.isConnected && hit === card && root.dataset.running === 'true' && !document.hidden && performance.now() >= blockedUntil) {
          card.dispatchEvent(new Event('card-preview-intent'));
        }
        candidate = null;
      }, INTENT_DELAY);
    };
    const leave = (event: PointerEvent) => {
      if (candidate && !candidate.contains(event.relatedTarget as Node | null)) cancelIntent();
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || !(event.target instanceof Element)) return;
      const row = event.target.closest<HTMLElement>('.lovea-wall-row');
      if (!row) return;
      cancelIntent();
      gesture = { id: event.pointerId, row, x: event.clientX, y: event.clientY, moved: false };
      row.dataset.gesture = 'true';
    };
    const drag = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 8) {
        if (!gesture.moved) stopPreviews();
        gesture.moved = true;
        suppressClickUntil = performance.now() + 500;
        // The UA owns both axes. A vertical gesture releases this row at once.
        if (Math.abs(event.clientY - gesture.y) > Math.abs(event.clientX - gesture.x)) gesture.row.dataset.gesture = 'false';
      }
    };
    const up = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      gesture.row.dataset.gesture = 'false';
      if (gesture.moved || event.type === 'pointercancel') suppressClickUntil = performance.now() + 500;
      gesture = undefined;
    };
    const click = (event: MouseEvent) => {
      if (event.detail !== 0 && performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const hidden = () => { if (document.hidden) { cancelIntent(); stopPreviews(); } };
    document.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerout', leave, { passive: true });
    root.addEventListener('pointerdown', down, { passive: true });
    root.addEventListener('pointermove', drag, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    document.addEventListener('pointercancel', up, { passive: true });
    root.addEventListener('click', click, true);
    window.addEventListener('scroll', scroll, { passive: true, capture: true });
    window.addEventListener('wheel', scroll, { passive: true });
    document.addEventListener('visibilitychange', hidden);
    return () => {
      cancelIntent();
      settlingRows.forEach((timeout, row) => { clearTimeout(timeout); row.dataset.gesture = 'false'; });
      if (gesture) gesture.row.dataset.gesture = 'false';
      document.removeEventListener('pointermove', move);
      root.removeEventListener('pointerout', leave);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', drag);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      root.removeEventListener('click', click, true);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('wheel', scroll);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [section]);
}
