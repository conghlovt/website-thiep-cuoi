export type PreviewPhase = 'CLOSED' | 'LOADING' | 'OPENING' | 'OPENED' | 'PREVIEWING' | 'PAUSED' | 'COMPLETED' | 'RESETTING' | 'ERROR';

/** A single live document lease, shared by the catalog and duplicated marquee rows. */
export function createCardPreviewCoordinator() {
  let owner: string | null = null;
  let phase: PreviewPhase = 'CLOSED';
  const registered = new Set<string>();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach(listener => listener());
  const reset = () => {
    if (!owner) return;
    phase = 'RESETTING'; emit();
    owner = null; phase = 'CLOSED'; emit();
  };
  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    register(id: string) { registered.add(id); },
    phase(id: string): PreviewPhase { return owner === id ? phase : 'CLOSED'; },
    snapshot() { return { owner, phase }; },
    request(id: string) {
      if (!registered.has(id)) return;
      if (owner === id && phase !== 'ERROR' && phase !== 'COMPLETED') {
        if (phase === 'PAUSED') { phase = 'PREVIEWING'; emit(); }
        return;
      }
      reset(); owner = id; phase = 'LOADING'; emit();
    },
    transition(id: string, next: PreviewPhase) {
      if (owner !== id || phase === 'ERROR') return;
      const allowed: Partial<Record<PreviewPhase, PreviewPhase[]>> = {
        LOADING: ['OPENING', 'ERROR'], OPENING: ['OPENED', 'ERROR'],
        OPENED: ['PREVIEWING', 'PAUSED', 'ERROR'],
        PREVIEWING: ['PAUSED', 'COMPLETED', 'ERROR'], PAUSED: ['PREVIEWING', 'COMPLETED', 'ERROR'],
      };
      if (!allowed[phase]?.includes(next)) return;
      phase = next; emit();
    },
    pause(id: string) { if (owner === id && phase === 'PREVIEWING') { phase = 'PAUSED'; emit(); } },
    stop(id: string, _immediate = false) { if (owner === id) reset(); },
    stopAll: reset,
    dispose(id: string) { registered.delete(id); if (owner === id) reset(); },
  };
}
export const cardPreviewCoordinator = createCardPreviewCoordinator();
