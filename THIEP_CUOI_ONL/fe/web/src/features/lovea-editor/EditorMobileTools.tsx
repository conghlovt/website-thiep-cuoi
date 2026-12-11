import { useId, useRef } from 'react';
import { CalendarDays, Eye, Heart, Image, LayoutGrid, MailOpen, Music, Settings, Type, Users, MoreHorizontal, MessageCircle, Layers, History } from 'lucide-react';
import type { EditorTool } from './useEditorWorkspace';

const tools = [
  { id: 'quick', label: 'Nội dung', icon: Heart },
  { id: 'photos', label: 'Thay ảnh', icon: Image },
  { id: 'calendar_events', label: 'Lịch cưới', icon: CalendarDays },
  { id: 'audio', label: 'Âm nhạc', icon: Music },
 ] as const;
const moreTools = [
  { id: 'text', label: 'Sửa chữ', icon: Type },
  { id: 'cover', label: 'Bìa & hiệu ứng', icon: MailOpen },
  { id: 'guests', label: 'Khách mời', icon: Users },
  { id: 'engagement', label: 'RSVP & lời chúc', icon: MessageCircle },
  { id: 'templates', label: 'Đổi mẫu', icon: LayoutGrid },
] as const;

export function EditorMobileTools({ active, panelOpen, onTool, onSettings, onPreview, advanced = false, history = false }: {
  active: EditorTool; panelOpen: boolean; onTool: (tool: EditorTool) => void; onSettings: () => void; onPreview: () => void;
  advanced?: boolean; history?: boolean;
}) {
  const menuId = useId(), menu = useRef<HTMLDivElement>(null);
  const choose = (tool: EditorTool) => { menu.current?.hidePopover(); onTool(tool); };
  return <>
    <nav className="editor-mobile-tools" aria-label="Công cụ chỉnh thiệp trên điện thoại">
      {tools.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-controls="editor-library-panel"
        data-mobile-tool={id} aria-pressed={panelOpen && active === id} onClick={() => onTool(id)}><Icon size={19} aria-hidden="true" /><span>{label}</span></button>)}
      <button type="button" popoverTarget={menuId} aria-label="Công cụ khác"><MoreHorizontal size={20} aria-hidden="true" /><span>Thêm</span></button>
    </nav>
    <div ref={menu} id={menuId} popover="auto" className="editor-mobile-more" aria-label="Công cụ khác">
      <p>Công cụ chỉnh thiệp</p>
      {moreTools.map(({ id, label, icon: Icon }) => <button type="button" key={id} data-mobile-tool={id} onClick={() => choose(id)}><Icon size={18} aria-hidden="true" />{label}</button>)}
      {advanced && <button type="button" onClick={() => choose('layers')}><Layers size={18} aria-hidden="true" />Các lớp thiết kế</button>}
      {history && <button type="button" onClick={() => choose('backups')}><History size={18} aria-hidden="true" />Lịch sử phiên bản</button>}
      <button type="button" onClick={() => { menu.current?.hidePopover(); onSettings(); }}><Settings size={18} aria-hidden="true" />Cài đặt & đường dẫn</button>
      <button type="button" onClick={() => { menu.current?.hidePopover(); onPreview(); }}><Eye size={18} aria-hidden="true" />Xem trước thiệp</button>
    </div>
  </>;
}
