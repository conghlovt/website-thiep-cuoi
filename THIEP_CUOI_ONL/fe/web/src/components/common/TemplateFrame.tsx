import { useEffect, useEffectEvent, useRef, type ComponentPropsWithoutRef, type RefObject } from 'react';

type Props = Omit<ComponentPropsWithoutRef<'iframe'>, 'onLoad'> & {
  frameRef: RefObject<HTMLIFrameElement | null>;
  onReady: (frame: HTMLIFrameElement) => void;
  early?: boolean;
};

// The template registers its opening handlers at DOMContentLoaded. Maps and
// offscreen media can hold up load long after those handlers are available.
export function TemplateFrame({ frameRef, onReady, early = true, ...props }: Props) {
  const initialized = useRef<Document | null>(null);
  const start = (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument;
    if (frame !== frameRef.current || doc?.URL === 'about:blank' || (doc && initialized.current === doc)) return;
    initialized.current = doc;
    onReady(frame);
  };
  const startEarly = useEffectEvent(start);
  useEffect(() => {
    const frame = frameRef.current;
    if (!early || !frame) return;
    const deadline = performance.now() + 20_000;
    let raf = 0;
    const check = () => {
      const doc = frame.contentDocument;
      if (!doc || frame !== frameRef.current || initialized.current === doc || performance.now() >= deadline) return;
      if (doc.URL !== 'about:blank' && doc.readyState !== 'loading') {
        const timing = doc.defaultView?.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        if (!timing) return; // Fall back to load without navigation timing.
        if (timing.domContentLoadedEventEnd) {
          if (doc.querySelector('#root-page-container,[data-autoscroll-root],[data-cd-scroll-container],.node')) startEarly(frame);
          return;
        }
      }
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [early, frameRef, props.src]);
  return <iframe {...props} ref={frameRef} onLoad={event => start(event.currentTarget)} />;
}
