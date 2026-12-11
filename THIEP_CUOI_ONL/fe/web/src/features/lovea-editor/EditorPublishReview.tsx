import { displayTemplateCode } from '../../utils/displayTemplateCode';
import { useState } from 'react';
import { X } from 'lucide-react';
import { EditorModal } from './EditorModal';
import type { LoveaFieldBinding, LoveaPageRecord } from './loveaTypes';
import { validateEditorPublication, type EditorValidationIssue } from './editorValidation';

export function EditorPublishReview({ page, semanticFields, canvasIssues = [], saving, onDismiss, onLocate, onPublish }: {
  page: LoveaPageRecord; saving: boolean; onDismiss: () => void;
  semanticFields?: readonly LoveaFieldBinding[];
  canvasIssues?: readonly EditorValidationIssue[];
  onLocate: (target: EditorValidationIssue['target'], nodeId?: string) => void; onPublish: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const issues = [...validateEditorPublication(page, semanticFields), ...canvasIssues];
  const errors = issues.filter(issue => issue.severity === 'error');
  const warnings = issues.filter(issue => issue.severity === 'warning');
  return <EditorModal name="Kiểm tra trước khi xuất bản" onDismiss={onDismiss} className="editor-publish-review">
    <div className="editor-review-header"><h2>Kiểm tra trước khi xuất bản</h2><button type="button" aria-label="Đóng kiểm tra xuất bản" onClick={onDismiss}><X size={20} /></button></div>
    <p>Chỉ phiên bản được xác nhận dưới đây mới hiển thị với khách mời. Chỉnh sửa sau đó sẽ được lưu vào nháp.</p>
    <dl className="editor-review-facts"><div><dt>Cặp đôi</dt><dd>{page.settings.sharedData?.brideName || 'Chưa có tên'} &amp; {page.settings.sharedData?.groomName || 'Chưa có tên'}</dd></div><div><dt>Ngày cưới</dt><dd>{page.settings.sharedData?.weddingDate || 'Chưa chọn ngày'}</dd></div><div><dt>Mẫu</dt><dd>{displayTemplateCode(page.templateCode)} · {page.templateName}</dd></div></dl>
    {!!issues.length && <ul className="editor-review-issues">{issues.map(issue => <li key={issue.id} data-severity={issue.severity}><span>{issue.severity === 'error' ? 'Cần sửa' : 'Cần kiểm tra'}: {issue.message}</span><button type="button" onClick={() => onLocate(issue.target, issue.nodeId)}>Đến mục này</button></li>)}</ul>}
    {!!warnings.length && <label className="editor-review-confirm"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />Tôi đã kiểm tra và đồng ý giữ những nội dung được nhắc ở trên.</label>}
    <div className="editor-review-actions"><button type="button" onClick={onDismiss}>Quay lại chỉnh sửa</button><button type="button" disabled={saving || !!errors.length || (!!warnings.length && !confirmed)} onClick={onPublish}>{saving ? 'Đang xuất bản…' : 'Xác nhận xuất bản'}</button></div>
  </EditorModal>;
}
