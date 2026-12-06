import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';

export function EditorModal({ name, onDismiss, className = '', children, frameSession }: { name: string; onDismiss: () => void; className?: string; children: ReactNode; frameSession?: string | number }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const documents = new Set<Document>();
    let tabFrame = 0;
    const containTab = (event: KeyboardEvent) => {
      if (frameSession === undefined || event.key !== 'Tab' || event.defaultPrevented) return;
      const reverse = event.shiftKey;
      cancelAnimationFrame(tabFrame);
      tabFrame = requestAnimationFrame(() => {
        if (!dialog.open || !document.hasFocus()) return;
        const scope = dialog.querySelector<HTMLDialogElement>('dialog:modal') || dialog;
        if (scope.contains(document.activeElement)) return;
        const focusable = Array.from(scope.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,iframe,[tabindex]'))
          .filter(node => node.tabIndex >= 0 && !node.matches(':disabled') && !node.closest('[inert]') && node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
        (reverse ? focusable.at(-1) : focusable[0])?.focus({ preventScroll: true });
      });
    };
    const escape = (event: KeyboardEvent) => {
      containTab(event);
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
      onDismiss();
    };
    const attach = (frame: HTMLIFrameElement) => {
      try {
        const doc = frame.contentDocument;
        if (doc && !documents.has(doc)) { documents.add(doc); doc.addEventListener('keydown', escape, true); }
      } catch { /* A cross-origin preview keeps its native dialog close control. */ }
    };
    const frames = Array.from(dialog.querySelectorAll('iframe'));
    const loaded = () => frames.forEach(attach);
    frames.forEach(frame => frame.addEventListener('load', loaded));
    dialog.addEventListener('keydown', containTab, true);
    loaded();
    return () => { cancelAnimationFrame(tabFrame); dialog.removeEventListener('keydown', containTab, true); frames.forEach(frame => frame.removeEventListener('load', loaded)); documents.forEach(doc => doc.removeEventListener('keydown', escape, true)); };
  }, [onDismiss, frameSession]);
  return <dialog ref={ref} className={`editor-modal ${className}`} aria-label={name} onCancel={onDismiss} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const r = event.currentTarget.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onDismiss();
  }}>{children}</dialog>;
}
