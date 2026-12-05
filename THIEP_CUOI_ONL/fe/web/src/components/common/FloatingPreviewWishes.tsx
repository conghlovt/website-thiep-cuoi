import { useEffect, useState } from 'react';
import type { GuestWish } from '../../features/invitation/demoWishes';
import { PREVIEW_MESSAGES_CONFIG } from '../../features/invitation/previewMessagesConfig';
import './floatingPreviewWishes.css';

/** Visual sample feed. The message button exposes the accessible full list. */
export function FloatingPreviewWishes({ wishes }: { wishes: GuestWish[] }) {
  const [tick, setTick] = useState(0);
  const [visible, setVisible] = useState(() => !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(motion.matches);
    const updateVisibility = () => setVisible(!document.hidden);
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      motion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!visible || reducedMotion || wishes.length === 0) return;
    const timer = window.setInterval(() => setTick(previous => previous + 1), PREVIEW_MESSAGES_CONFIG.floating.intervalMs);
    return () => window.clearInterval(timer);
  }, [visible, reducedMotion, wishes.length]);

  if (!wishes.length) return null;
  const count = reducedMotion
    ? Math.min(PREVIEW_MESSAGES_CONFIG.floating.reducedMotionCount, wishes.length)
    : Math.min(tick + 1, PREVIEW_MESSAGES_CONFIG.floating.maxQueued);
  const first = reducedMotion ? 0 : tick - count + 1;
  const entries = Array.from({ length: count }, (_, offset) => {
    const sequence = first + offset;
    return { sequence, wish: wishes[sequence % wishes.length] };
  });

  return <div className="preview-wish-stream" aria-hidden="true" data-floating-wishes data-reduced-motion={reducedMotion}>
    <div className="preview-wish-stream__stack">
      {entries.map(({ sequence, wish }) => <div className="preview-wish-stream__bubble" key={sequence} data-wish-sequence={sequence}>
        <p><strong>{wish.senderName}</strong> {wish.message}</p>
      </div>)}
    </div>
  </div>;
}
