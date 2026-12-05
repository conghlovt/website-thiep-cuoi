import { ArrowDown, ArrowUpRight, X } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

let query: MediaQueryList | undefined;
const motionQuery = () => query ??= window.matchMedia('(prefers-reduced-motion: reduce)');
const motionListeners = new Set<() => void>();
const notifyMotion = () => motionListeners.forEach(listener => listener());
const subscribeMotion = (listener: () => void) => {
  if (!motionListeners.size) motionQuery().addEventListener('change', notifyMotion);
  motionListeners.add(listener);
  return () => { motionListeners.delete(listener); if (!motionListeners.size) motionQuery().removeEventListener('change', notifyMotion); };
};

export function CardPreviewControls({ active, onInformation, onStop, onStep, duplicate = false, children }: {
  active: boolean; onInformation: () => void; onStop: () => void; onStep: () => void; duplicate?: boolean; children?: ReactNode;
}) {
  const reduced = useSyncExternalStore(subscribeMotion, () => motionQuery().matches, () => false);
  return <div className="card-preview-actions">
    <div className="card-preview-main-actions"><button type="button" tabIndex={duplicate ? -1 : 0} className="card-preview-information" onClick={(event) => { event.stopPropagation(); onStop(); onInformation(); }}>
      <span>Xem thông tin mẫu</span><ArrowUpRight size={16} aria-hidden="true" />
    </button>
    {active && <button type="button" className="card-preview-stop" tabIndex={duplicate ? -1 : 0} onClick={(event) => { event.stopPropagation(); onStop(); }} aria-label="Dừng xem trước"><X size={16} aria-hidden="true" /></button>}</div>
    {active && reduced && <button type="button" className="card-preview-manual-step" tabIndex={duplicate ? -1 : 0} onClick={(event) => { event.stopPropagation(); onStep(); }} aria-label="Cuộn xuống trong bản xem trước"><ArrowDown size={16} aria-hidden="true" /><span>Cuộn xuống</span></button>}
    {children}
  </div>;
}
