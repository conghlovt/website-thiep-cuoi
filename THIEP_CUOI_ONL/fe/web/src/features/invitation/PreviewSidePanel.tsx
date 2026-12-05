import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { ModalSurface } from '../../components/common/ModalSurface';

export function PreviewSidePanel({ compact, open, onClose, children }: { compact: boolean; open: boolean; onClose: () => void; children: ReactNode }) {
  if (!compact) return <aside className="feedLayout_panel__amdTn">{children}</aside>;
  return <ModalSurface open={open} name="Thông tin xem trước mẫu" onDismiss={onClose} className="feed-auxiliary-dialog">
    <div className="feed-auxiliary-sheet" onClick={event => event.stopPropagation()}>
      <div className="feed-auxiliary-heading"><h2>Thông tin mẫu</h2><button type="button" aria-label="Đóng thông tin mẫu" onClick={onClose}><X size={20} aria-hidden="true" /></button></div>
      {children}
    </div>
  </ModalSurface>;
}
