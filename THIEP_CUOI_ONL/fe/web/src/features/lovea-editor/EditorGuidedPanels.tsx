import { CheckCircle2, ExternalLink, Eye, MailOpen, Share2 } from 'lucide-react';
import type { LoveaFieldBinding, LoveaPageRecord, LoveaPageSettings } from './loveaTypes';
import type { EditorTool } from './useEditorWorkspace';
import { validateEditorPublication, type EditorValidationIssue } from './editorValidation';
import { useAccountPackage, canFeature } from '../../services/accountPackageService';

export function EditorGuidedPanels({ tool, page, semanticFields, onSettings, onTool, onPreview, onCover, onPublish, onLocate, saving }: {
  tool: EditorTool; page: LoveaPageRecord; saving: boolean;
  semanticFields?: readonly LoveaFieldBinding[];
  onSettings: (patch: Partial<LoveaPageSettings>) => void; onTool: (tool: EditorTool) => void;
  onPreview: () => void; onCover: () => void; onPublish: () => void; onLocate: (target: EditorValidationIssue['target'], nodeId?: string) => void;
}) {
  const rights=useAccountPackage();
  if (!['cover', 'review', 'publish'].includes(tool)) return null;
  const issues = validateEditorPublication(page, semanticFields);
  return <section className="editor-guided-panel">
    {tool === 'cover' ? <>
      <h2>Bìa & hiệu ứng</h2>
      <button type="button" onClick={onCover}><MailOpen size={18} />Mở / đóng bìa</button>
      <button type="button" onClick={onPreview}><Eye size={18} />Xem hiệu ứng mở</button>
      <fieldset><legend>Cách mở thiệp</legend><label><input type="radio" name="guided-opening" checked={page.settings.openingEffect === 'envelope'} onChange={() => onSettings({ openingEffect: 'envelope' })} />Khách bấm mở bìa</label><label><input type="radio" name="guided-opening" checked={page.settings.openingEffect === 'direct'} onChange={() => onSettings({ openingEffect: 'direct' })} />Hiển thị nội dung ngay</label></fieldset>
      <label><input type="checkbox" checked={page.settings.autoScroll} onChange={event => onSettings({ autoScroll: event.target.checked })} />Tự cuộn sau khi mở bìa xong</label>
      <button type="button" onClick={() => onTool('audio')}>Âm nhạc</button>
      <button type="button" onClick={() => onTool('photos')}>Thay ảnh</button>
    </> : <>
      <h2>{tool === 'review' ? 'Kiểm tra thiệp' : 'Xuất bản & chia sẻ'}</h2>
      {tool === 'review' && <p>Lời chúc và xác nhận tham dự trong bản xem trước không gửi dữ liệu thật.</p>}
      <button type="button" onClick={onPreview}><Eye size={18} />Xem như khách mời</button>
      {issues.length ? <ul className="editor-guided-issues">{issues.map(issue => <li key={issue.id} data-severity={issue.severity}><button type="button" onClick={() => onLocate(issue.target, issue.nodeId)}>{issue.message}<span>{issue.severity === 'error' ? 'Cần sửa' : 'Cần kiểm tra'} →</span></button></li>)}</ul> : <p className="editor-guided-success"><CheckCircle2 size={17} />Thông tin cơ bản hợp lệ.</p>}
      {tool === 'publish' && <>
        <label>Đường dẫn thiệp<input aria-label="Đường dẫn xuất bản" value={page.settings.customSlug} readOnly={page.serverPublishedRevision != null||!canFeature(rights.package,'invitation.slug.custom')} onChange={event => onSettings({ customSlug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} /></label>
        {!canFeature(rights.package,'invitation.slug.custom')&&<p>Đường dẫn được cấp tự động. Basic và VIP cho phép tùy chỉnh trước khi xuất bản.</p>}
        {page.serverPublishedRevision != null && <p>Đường dẫn đã xuất bản được giữ cố định để link đã gửi luôn đúng.</p>}
        <p>{page.settings.status === 'published' ? `Đang công khai phiên bản #${page.serverPublishedRevision}.` : page.settings.status === 'expired' ? 'Link công khai đang tạm ẩn.' : 'Thiệp chưa được xuất bản.'}</p>
      </>}
      <button type="button" className="editor-guided-primary" onClick={onPublish} disabled={saving}><Share2 size={18} />{saving ? 'Đang xử lý…' : 'Kiểm tra & xuất bản'}</button>
      {tool === 'publish' && page.settings.status === 'published' && page.backendId && <a href={`/thiep/${page.settings.customSlug}`} target="_blank" rel="noopener noreferrer">Mở link công khai<ExternalLink size={16} /></a>}
    </>}
  </section>;
}
