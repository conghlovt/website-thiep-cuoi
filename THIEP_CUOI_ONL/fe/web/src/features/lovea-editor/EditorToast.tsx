import { useEffect, useRef } from 'react';
import { Info } from 'lucide-react';

/** Non-interactive feedback stays visible above the editor's native dialogs. */
export function EditorToast({ message }: { message: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const toast = ref.current;
    if (!toast) return;
    toast.showPopover();
    return () => { if (toast.matches(':popover-open')) toast.hidePopover(); };
  }, [message]);
  return <div ref={ref} popover="manual" role="status" aria-atomic="true" className="editor-toast">
    <Info size={17} aria-hidden="true" />
    <span>{message}</span>
  </div>;
}
