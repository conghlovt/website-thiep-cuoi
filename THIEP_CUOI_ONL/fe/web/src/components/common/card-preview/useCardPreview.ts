import { useCallback, useEffect, useId, useRef, useSyncExternalStore } from 'react';
import type { FocusEvent, MouseEvent, PointerEvent } from 'react';
import { cardPreviewCoordinator as coordinator } from './cardPreviewCoordinator';
import { prepareStrip, prepareVisibleCard, getStripDocument } from './cardPreviewAssets';
import type { WeddingTemplate } from '../../../types/domain';

export function useCardPreview<T extends HTMLElement = HTMLDivElement>(template: Pick<WeddingTemplate, 'originalSlug'>, hoverIntent = false) {
  const id = useId();
  const ref = useRef<T>(null);
  const setElement = useCallback((element: T | null) => { ref.current = element; }, []);
  const input = useRef('mouse');
  const touchActive = useRef(false);
  const phase = useSyncExternalStore(coordinator.subscribe, () => coordinator.phase(id), () => 'idle');
  const requested = phase !== 'idle';
  useEffect(() => { coordinator.register(id); return () => coordinator.dispose(id); }, [id]);
  useEffect(() => {
    const element = ref.current;
    if (element) return prepareVisibleCard(element, template.originalSlug);
  }, [template.originalSlug]);
  useEffect(() => {
    const element = ref.current;
    if (!hoverIntent || !element) return;
    const intent = () => {
      touchActive.current = false;
      if (getStripDocument(template.originalSlug)) prepareStrip(template.originalSlug, 0, true);
      coordinator.request(id);
    };
    const cancel = () => coordinator.stop(id, true);
    element.addEventListener('card-preview-intent', intent);
    element.addEventListener('card-preview-cancel', cancel);
    return () => {
      element.removeEventListener('card-preview-intent', intent);
      element.removeEventListener('card-preview-cancel', cancel);
    };
  }, [id, hoverIntent, template.originalSlug]);
  useEffect(() => {
    const element = ref.current;
    if (!requested || !element) return;
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) coordinator.stop(id, true); });
    observer.observe(element);
    const hidden = () => { if (document.hidden) coordinator.stop(id, true); };
    const outside = (event: globalThis.PointerEvent) => {
      if (!element.contains(event.target as Node)) coordinator.stop(id);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        coordinator.stop(id);
        element.querySelector<HTMLButtonElement>('.card-preview-trigger')?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('visibilitychange', hidden);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', hidden);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', escape);
    };
  }, [id, requested]);
  const stop = () => {
    coordinator.stop(id);
    if (ref.current?.contains(document.activeElement)) ref.current.querySelector<HTMLButtonElement>('.card-preview-trigger')?.focus({ preventScroll: true });
  };
  const toggle = () => {
    touchActive.current = true;
    if (phase === 'idle' || phase === 'returning') coordinator.request(id);
    else stop();
  };
  return {
    setElement, phase, requested, stop,
    mounted: phase === 'active' || phase === 'returning',
    running: phase === 'active',
    onPointerEnter(event: PointerEvent) {
      if (hoverIntent) return;
      if (event.pointerType === 'mouse' && matchMedia('(hover: hover)').matches) {
        touchActive.current = false;
        if (getStripDocument(template.originalSlug)) prepareStrip(template.originalSlug, 0, true);
        coordinator.request(id);
      }
    },
    onPointerLeave(event: PointerEvent) {
      if (event.pointerType !== 'touch' && !touchActive.current) stop();
    },
    onPointerDownCapture(event: PointerEvent) { input.current = event.pointerType; },
    onPointerCancel(event: PointerEvent) { if (event.pointerType !== 'mouse') coordinator.stop(id, true); },
    onFocusCapture(event: FocusEvent) {
      if (phase !== 'idle') return;
      if ((event.target as HTMLElement).matches(':focus-visible') && ref.current?.closest('.lovea-wall-row')) {
        const rect = ref.current.getBoundingClientRect();
        if (rect.left < 0 || rect.right > innerWidth || rect.top < 80 || rect.bottom > innerHeight) ref.current.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    },
    onBlurCapture(event: FocusEvent) {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) stop();
    },
    activate(event: MouseEvent, openInformation: () => void) {
      event.stopPropagation();
      if (event.detail === 0 || input.current === 'touch' || input.current === 'pen' || matchMedia('(hover: none)').matches) toggle();
      else { stop(); openInformation(); }
    },
    step() { ref.current?.dispatchEvent(new Event('card-preview-step')); },
  };
}
