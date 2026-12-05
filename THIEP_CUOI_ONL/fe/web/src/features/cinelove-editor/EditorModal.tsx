import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';

export function EditorModal({ name, onDismiss, className = '', children }: { name: string; onDismiss: () => void; className?: string; children: ReactNode }) {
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
    const escape = (event: KeyboardEvent) => {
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
    loaded();
    return () => { frames.forEach(frame => frame.removeEventListener('load', loaded)); documents.forEach(doc => doc.removeEventListener('keydown', escape, true)); };
  }, [onDismiss]);
  return <dialog ref={ref} className={`editor-modal ${className}`} aria-label={name} onCancel={onDismiss} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const r = event.currentTarget.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onDismiss();
  }}>{children}</dialog>;
}
