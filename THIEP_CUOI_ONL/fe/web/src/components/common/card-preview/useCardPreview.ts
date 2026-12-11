import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { FocusEvent, MouseEvent, PointerEvent } from 'react';
import { cardPreviewCoordinator as coordinator } from './cardPreviewCoordinator';
import type { PreviewPhase } from './cardPreviewCoordinator';
import type { WeddingTemplate } from '../../../types/domain';

export function useCardPreview<T extends HTMLElement = HTMLDivElement>(_template: Pick<WeddingTemplate, 'originalSlug'>, hoverIntent = false) {
  const id = useId();
  const ref = useRef<T>(null);
  const setElement = useCallback((element: T | null) => { ref.current = element; }, []);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const manualPause = useRef(false);
  const hovering = useRef(false);
  const [previewKey, setPreviewKey] = useState(0);
  const phase = useSyncExternalStore(coordinator.subscribe, () => coordinator.phase(id), () => 'CLOSED');
  const requested = phase !== 'CLOSED' && phase !== 'RESETTING';
  useEffect(() => { coordinator.register(id); return () => coordinator.dispose(id); }, [id]);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const intent = () => { if (!manualPause.current && coordinator.phase(id) === 'PAUSED') coordinator.request(id); };
    const cancel = () => coordinator.pause(id);
    element.addEventListener('card-preview-intent', intent);
    element.addEventListener('card-preview-cancel', cancel);
    return () => { element.removeEventListener('card-preview-intent', intent); element.removeEventListener('card-preview-cancel', cancel); };
  }, [id]);
  useEffect(() => {
    const element = ref.current;
    if (!requested || !element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        const state = coordinator.phase(id);
        if (state === 'LOADING' || state === 'OPENING') coordinator.stop(id);
        else coordinator.pause(id);
      }
    });
    observer.observe(element);
    const hidden = () => { if (document.hidden) coordinator.pause(id); };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { coordinator.stop(id); element.querySelector<HTMLButtonElement>('.card-preview-trigger')?.focus({ preventScroll: true }); }
    };
    document.addEventListener('visibilitychange', hidden);
    document.addEventListener('keydown', escape);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', hidden); document.removeEventListener('keydown', escape); };
  }, [id, requested]);
  const stop = () => {
    coordinator.stop(id);
    ref.current?.querySelector<HTMLButtonElement>('.card-preview-trigger')?.focus({ preventScroll: true });
  };
  const toggle = () => {
    if (phase === 'PREVIEWING') { manualPause.current = true; coordinator.pause(id); }
    else {
      if (phase === 'COMPLETED') setPreviewKey(value => value + 1);
      manualPause.current = false; coordinator.request(id);
    }
  };
  const onPhaseChange = useCallback((next: PreviewPhase) => {
    coordinator.transition(id, next);
    if (next === 'OPENED') {
      const paused = document.hidden || manualPause.current || matchMedia('(prefers-reduced-motion: reduce)').matches
        || (matchMedia('(hover: hover) and (pointer: fine)').matches && !hovering.current);
      coordinator.transition(id, paused ? 'PAUSED' : 'PREVIEWING');
    }
  }, [id]);
  return {
    setElement, phase, requested, stop, toggle, onPhaseChange, previewKey,
    mounted: requested && phase !== 'ERROR', running: phase === 'PREVIEWING',
    onPointerEnter(event: PointerEvent) {
      if (event.pointerType === 'mouse') { hovering.current = true; if (!hoverIntent && !manualPause.current && phase === 'PAUSED') coordinator.request(id); }
    },
    onPointerLeave(event: PointerEvent) { if (event.pointerType === 'mouse') { hovering.current = false; coordinator.pause(id); } },
    onPointerDownCapture(event: PointerEvent) { gesture.current = { x: event.clientX, y: event.clientY }; },
    onPointerCancel() { gesture.current = null; coordinator.pause(id); },
    onFocusCapture(_event: FocusEvent) {},
    onBlurCapture(event: FocusEvent) { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) coordinator.pause(id); },
    activate(event: MouseEvent, _openInformation: () => void) {
      event.stopPropagation();
      if (event.detail === 0) hovering.current = true;
      const start = gesture.current; gesture.current = null;
      if (event.detail && start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
      if (phase !== 'LOADING' && phase !== 'OPENING') toggle();
    },
    step() { ref.current?.dispatchEvent(new Event('card-preview-step')); },
  };
}
