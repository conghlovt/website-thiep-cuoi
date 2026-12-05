export type PreviewPhase = 'idle' | 'queued' | 'active' | 'returning';
type Clock = { set: (run: () => void, delay: number) => unknown; clear: (timer: unknown) => void };

/** One moving preview lease for the whole catalog, including duplicated rails. */
export function createCardPreviewCoordinator(clock: Clock = {
  set: (run, delay) => globalThis.setTimeout(run, delay),
  clear: (timer) => globalThis.clearTimeout(timer as ReturnType<typeof setTimeout>),
}) {
  let owner: string | null = null;
  let queued: string | null = null;
  let phase: PreviewPhase = 'idle';
  let timer: unknown;
  const registered = new Set<string>();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  const clear = () => { if (timer !== undefined) clock.clear(timer); timer = undefined; };
  const promote = () => {
    clear();
    // Separate commits: the old frame is removed before a successor can mount.
    timer = clock.set(() => {
      timer = undefined;
      if (!queued || !registered.has(queued)) { queued = null; emit(); return; }
      owner = queued; queued = null; phase = 'active'; emit();
    }, 0);
  };
  const finish = () => {
    clear(); owner = null; phase = 'idle'; emit();
    if (queued) promote();
  };
  const returning = () => {
    clear(); phase = 'returning'; emit(); timer = clock.set(finish, 180);
  };
  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    register(id: string) { registered.add(id); },
    phase(id: string): PreviewPhase { return owner === id ? phase : queued === id ? 'queued' : 'idle'; },
    snapshot() { return { owner, queued, phase }; },
    request(id: string) {
      if (!registered.has(id)) return;
      if (owner === id) {
        if (phase === 'returning') { clear(); queued = null; phase = 'active'; emit(); }
        return;
      }
      if (!owner) {
        clear(); owner = id; queued = null; phase = 'active'; emit();
        return;
      }
      queued = id;
      // A new target takes priority over the old card's exit. Do not add an
      // artificial 180ms wait to every switch; keep the empty-owner commit.
      finish();
    },
    stop(id: string, immediate = false) {
      if (queued === id) { queued = null; emit(); }
      if (owner !== id) return;
      if (immediate) finish();
      else if (phase !== 'returning') returning();
    },
    dispose(id: string) {
      registered.delete(id);
      if (queued === id) queued = null;
      if (owner === id) finish(); else emit();
    },
  };
}

export const cardPreviewCoordinator = createCardPreviewCoordinator();
