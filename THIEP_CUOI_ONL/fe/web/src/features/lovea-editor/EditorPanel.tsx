import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function EditorPanel({ id, title, side, compact, open, onDismiss, className, children, collapsible = false }: { id: string; title: string; side: 'left' | 'right'; compact: boolean; open: boolean; onDismiss: () => void; className?: string; children: ReactNode; collapsible?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!compact || !element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
    return () => { if (element.open) element.close(); };
  }, [compact, open]);
  const panelClass = `editor-panel editor-panel-${side}${compact ? ' editor-panel-compact' : ''} ${className || ''}`;
  if (!compact) return <aside id={id} className={panelClass} aria-label={title} hidden={collapsible && !open}>
    {collapsible && <div className="editor-panel-heading"><h2>{title}</h2><button type="button" onClick={onDismiss} aria-label={`Đóng ${title.toLowerCase()}`}><X size={20} aria-hidden="true" /></button></div>}
    {children}
  </aside>;
  return <dialog id={id} ref={dialog} className={panelClass} aria-label={title} onCancel={onDismiss} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const r = event.currentTarget.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onDismiss();
  }}>
    <div className="editor-panel-heading"><h2>{title}</h2><button type="button" onClick={onDismiss} aria-label={`Đóng ${title.toLowerCase()}`}><X size={20} aria-hidden="true" /></button></div>
    {children}
  </dialog>;
}
