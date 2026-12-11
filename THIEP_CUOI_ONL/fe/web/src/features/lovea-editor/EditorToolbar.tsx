import { displayTemplateCode } from '../../utils/displayTemplateCode';
import { useId, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, Layers, MoreHorizontal, Moon, Play, Save, Share2, Sliders, Sun, Undo2, Redo2, Heart } from 'lucide-react';
import { LoveaBrand } from '../marketing/LoveaBrand';

interface EditorToolbarProps {
  toolbarRef: RefObject<HTMLElement | null>;
  title: string; onTitleChange: (value: string) => void;
  templateCode: string; advanced: boolean; onMode: () => void;
  customizedCount: number;
  status: ReactNode; error: boolean; saving: boolean;
  compact: boolean; activePanel: 'library' | 'inspector' | null;
  onPanel: (panel: 'library' | 'inspector') => void;
  onPreview: () => void; onDemo: () => void; onSave: () => void; onPublish: () => void;
  onExport?: () => void; exporting?: boolean;
  onUndo: () => void; canUndo: boolean;
  onRedo: () => void; canRedo: boolean;
  theme: 'warm' | 'light' | 'dark'; onTheme: (theme: 'warm' | 'light' | 'dark') => void;
}

export function EditorToolbar({ toolbarRef, ...p }: EditorToolbarProps) {
  const options = useId();
  return <header ref={toolbarRef} className="editor-toolbar">
    <div className="editor-toolbar-identity">
      <Link to="/dashboard/invitations" className="editor-icon-button" aria-label="Quản lý thiệp của tôi" title="Thiệp của tôi"><ArrowLeft size={19} aria-hidden="true" /></Link>
      <Link to="/" className="editor-brand" aria-label="Trang chủ Lovea"><LoveaBrand /></Link>
      <div className="editor-document-summary">
        <label className="editor-title-field"><span>{displayTemplateCode(p.templateCode)} · Tên thiệp</span><input value={p.title} onChange={e => p.onTitleChange(e.target.value)} placeholder="Đặt tên thiệp" /></label>
        <div className="editor-toolbar-status" role={p.error ? 'alert' : 'status'} aria-live={p.error ? 'assertive' : 'polite'} aria-atomic="true">{p.status}</div>
      </div>
      <button type="button" className="editor-mode-button" aria-pressed={p.advanced} onClick={p.onMode} title="Chuyển chế độ giữ nguyên thiệp và lịch sử">{p.advanced ? 'Nâng cao' : 'Cơ bản'}<Sliders size={15} aria-hidden="true" /></button>
      <button type="button" className="editor-icon-button" popoverTarget={options} aria-label="Tùy chọn trình chỉnh sửa" title="Tùy chọn"><MoreHorizontal size={22} aria-hidden="true" /></button>
    </div>
    <div className="editor-toolbar-actions" aria-label="Thao tác với thiệp">
      {p.compact && <><button type="button" className="editor-panel-trigger" aria-expanded={p.activePanel === 'library'} aria-controls="editor-library-panel" onClick={() => p.onPanel('library')}><Layers size={18} aria-hidden="true" /><span>Nội dung</span></button><button type="button" className="editor-panel-trigger" aria-expanded={p.activePanel === 'inspector'} aria-controls="editor-inspector-panel" onClick={() => p.onPanel('inspector')}><Sliders size={18} aria-hidden="true" /><span>Tùy chỉnh</span></button></>}
      {!p.compact && <><button type="button" onClick={p.onUndo} disabled={!p.canUndo} aria-label="Hoàn tác" title="Hoàn tác (Ctrl+Z)"><Undo2 size={18} aria-hidden="true" /></button><button type="button" onClick={p.onRedo} disabled={!p.canRedo} aria-label="Làm lại" title="Làm lại (Ctrl+Shift+Z)"><Redo2 size={18} aria-hidden="true" /></button></>}
      {!p.compact && <button type="button" className="editor-inspector-toggle" aria-expanded={p.activePanel === 'inspector'} aria-controls="editor-inspector-panel" onClick={() => p.onPanel('inspector')}><Sliders size={18} aria-hidden="true" /><span>Tùy chỉnh</span></button>}
      <button type="button" onClick={p.onPreview}><Eye size={18} aria-hidden="true" /><span>Xem trước</span></button>
      <button type="button" onClick={p.onSave} disabled={p.saving}><Save size={18} aria-hidden="true" /><span>{p.saving ? 'Đang lưu' : 'Lưu nháp'}</span></button>
      <button type="button" className="editor-primary-action" onClick={p.onPublish} disabled={p.saving}><Share2 size={18} aria-hidden="true" /><span>Xuất bản</span></button>
    </div>
    <div id={options} popover="auto" className="editor-options-popover" aria-label="Tùy chọn vùng làm việc">
      <p className="editor-options-caption">{p.customizedCount} mục đã chỉnh</p>
      <button type="button" className="editor-options-mode" aria-pressed={p.advanced} onClick={p.onMode}><Sliders size={18} aria-hidden="true" />Chế độ {p.advanced ? 'nâng cao' : 'cơ bản'}</button>
      {p.onExport && <button type="button" onClick={p.onExport} disabled={p.exporting}><Save size={18} aria-hidden="true" />{p.exporting ? 'Đang xuất ảnh…' : 'Tải thiệp dạng ảnh'}</button>}
      {p.compact && <><button type="button" onClick={p.onUndo} disabled={!p.canUndo}><Undo2 size={18} aria-hidden="true" />Hoàn tác bước vừa sửa</button>
      <button type="button" onClick={p.onRedo} disabled={!p.canRedo}><Redo2 size={18} aria-hidden="true" />Làm lại bước vừa hoàn tác</button></>}
      <button type="button" onClick={p.onDemo}><Play size={18} aria-hidden="true" />Chạy hiệu ứng thiệp</button>
      <fieldset><legend>Nền vùng làm việc</legend><div className="editor-theme-options">{([{ id: 'warm', label: 'Ấm', icon: Heart }, { id: 'light', label: 'Sáng', icon: Sun }, { id: 'dark', label: 'Tối', icon: Moon }] as const).map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-pressed={p.theme === id} onClick={() => p.onTheme(id)}><Icon size={17} aria-hidden="true" />{label}</button>)}</div></fieldset>
    </div>
  </header>;
}
