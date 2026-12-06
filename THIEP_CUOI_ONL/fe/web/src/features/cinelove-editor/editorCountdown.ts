import { weddingEventInstant, selectedWeddingEvent } from './editorEvents';
import type { CineLovePageSettings, CineLoveSharedData } from './cineLoveTypes';

export function weddingCountdown(shared: CineLoveSharedData | undefined, now: number) {
  const event = selectedWeddingEvent(shared);
  const instant = event && weddingEventInstant(event);
  if (!event || !instant) return null;
  const target = instant.getTime();
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return { eventId: event.id, title: event.title, target, complete: target <= now,
    days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
}

const active = new WeakMap<Document, { key: string; cleanup: () => void; root: HTMLElement }>();
export function disposeEditorCountdown(doc: Document) { active.get(doc)?.cleanup(); active.delete(doc); }

/** Opt-in utility; native template timers and animations are never replaced. */
export function syncEditorCountdown(doc: Document, settings?: CineLovePageSettings) {
  const win = doc.defaultView;
  const initial = weddingCountdown(settings?.sharedData, Date.now());
  const key = settings?.countdownEnabled && initial ? JSON.stringify([initial.eventId, initial.target, initial.title]) : '';
  const previous = active.get(doc);
  if (key && previous?.key === key && previous.root.isConnected) return;
  disposeEditorCountdown(doc);
  if (!win || !settings?.countdownEnabled || !initial) return;
  const root = doc.createElement('details'); root.dataset.loveaCountdown = 'true';
  root.style.cssText = 'position:fixed;right:12px;bottom:64px;z-index:99;max-width:calc(100vw - 24px);border:1px solid #d7c9c5;border-radius:10px;background:#fffaf5;color:#650f22;box-shadow:0 5px 18px #3028261a;font:13px/1.5 system-ui,sans-serif;pointer-events:auto';
  const summary = doc.createElement('summary'); summary.textContent = 'Đếm ngược ngày cưới';
  summary.style.cssText = 'min-height:44px;display:flex;align-items:center;justify-content:center;padding:8px 14px;cursor:pointer;font-weight:600';
  const content = doc.createElement('div'); content.style.cssText = 'padding:0 14px 12px;min-width:220px';
  const title = doc.createElement('p'); title.style.cssText = 'margin:0 0 9px;font-size:12px';
  const output = doc.createElement('output'); output.style.cssText = 'display:block;font-variant-numeric:tabular-nums;font-size:16px;font-weight:600';
  output.setAttribute('aria-live', 'off'); content.append(title, output); root.append(summary, content); doc.body.append(root);
  let timer: number | undefined;
  const tick = () => {
    if (timer !== undefined) win.clearTimeout(timer);
    const value = weddingCountdown(settings.sharedData, Date.now());
    if (!value || !root.isConnected) { cleanup(); return; }
    title.textContent = value.title;
    output.textContent = value.complete ? 'Đã đến ngày hẹn' : `${value.days} ngày · ${String(value.hours).padStart(2, '0')}:${String(value.minutes).padStart(2, '0')}:${String(value.seconds).padStart(2, '0')}`;
    if (!doc.hidden && !value.complete) timer = win.setTimeout(tick, root.open ? 1000 : 60000);
  };
  const cleanup = () => { if (timer !== undefined) win.clearTimeout(timer); root.remove(); doc.removeEventListener('visibilitychange', tick); root.removeEventListener('toggle', tick); win.removeEventListener('pagehide', cleanup); };
  active.set(doc, { key, cleanup, root });
  doc.addEventListener('visibilitychange', tick); root.addEventListener('toggle', tick); win.addEventListener('pagehide', cleanup, { once: true });
  tick();
}
