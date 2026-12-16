import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import './modal-surface.css';

let locks = 0;
let previousOverflow = '';
const activeDialogs: HTMLDialogElement[] = [];
function lockBody() {
  if (locks++ === 0) { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
  return () => { if (--locks === 0) document.body.style.overflow = previousOverflow; };
}

export function ModalSurface({ name, onDismiss, open = true, focusKey, className = '', children }: { name: string; onDismiss: () => void; open?: boolean; focusKey?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const dismiss = useRef(onDismiss);
  useLayoutEffect(() => { dismiss.current = onDismiss; }, [onDismiss]);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const trigger = document.activeElement;
    const unlock = lockBody();
    dialog.showModal();
    activeDialogs.push(dialog);
    return () => {
      const index = activeDialogs.indexOf(dialog);
      if (index >= 0) activeDialogs.splice(index, 1);
      if (dialog.open) dialog.close();
      unlock();
      if (trigger instanceof HTMLElement && trigger.isConnected && !trigger.closest('[inert]')) trigger.focus({ preventScroll: true });
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const dialog = ref.current;
      const first = Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]') || []).find(node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
      (first || dialog)?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusKey, open]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const outerEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || activeDialogs.at(-1) !== dialog) return;
      if (event.target instanceof Element && event.target.closest('[data-preview-messages] section')) return;
      event.preventDefault(); event.stopImmediatePropagation(); dismiss.current();
    };
    document.addEventListener('keydown', outerEscape, true);
    const frames = new Map<HTMLIFrameElement, () => void>();
    const documents = new Map<Document, { frame: HTMLIFrameElement; escape: (event: KeyboardEvent) => void }>();
    const bind = (frame: HTMLIFrameElement) => {
      try {
        const doc = frame.contentDocument;
        if (!doc || documents.has(doc)) return;
        const escape = (event: KeyboardEvent) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return;
          const nestedModal = Array.from(doc.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]')).some(node => {
            // The invitation cover is the preview itself, not a separate popup.
            if (frame.closest('.card-live-detail') && node.matches('[data-cl-entry-cover]')) return false;
            return node.getClientRects().length > 0 && doc.defaultView?.getComputedStyle(node).visibility !== 'hidden';
          });
          if (nestedModal) return;
          event.preventDefault(); event.stopPropagation(); dismiss.current();
        };
        doc.addEventListener('keydown', escape, true); documents.set(doc, { frame, escape });
      } catch { /* Cross-origin content retains the visible dialog close action. */ }
    };
    const scan = () => {
      frames.forEach((fn, frame) => { if (!dialog.contains(frame)) { frame.removeEventListener('load', fn); frames.delete(frame); } });
      documents.forEach(({ frame, escape }, doc) => { if (!dialog.contains(frame) || frame.contentDocument !== doc) { doc.removeEventListener('keydown', escape, true); documents.delete(doc); } });
      dialog.querySelectorAll('iframe').forEach(frame => {
        if (!frames.has(frame)) { const load = () => bind(frame); frames.set(frame, load); frame.addEventListener('load', load); }
        bind(frame);
      });
    };
    const observer = new MutationObserver(scan);
    observer.observe(dialog, { childList: true, subtree: true }); scan();
    return () => { document.removeEventListener('keydown', outerEscape, true); observer.disconnect(); frames.forEach((fn, frame) => frame.removeEventListener('load', fn)); documents.forEach(({ escape }, doc) => doc.removeEventListener('keydown', escape, true)); };
  }, [open]);
  return <dialog ref={ref} tabIndex={-1} aria-label={name} className={`lovea-modal-surface ${className}`} onCancel={event => { event.preventDefault(); dismiss.current(); }} onClick={event => { if (event.target === event.currentTarget) dismiss.current(); }}>{children}</dialog>;
}
