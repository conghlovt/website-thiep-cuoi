import { getNodeElements } from './cineLoveCanvasBridge';
import type { CineLovePageRecord } from './cineLoveTypes';
import type { EditorValidationIssue } from './editorValidation';

/** Measure only changed text at review time. No polling, mutation or font-size guessing. */
export function readEditorTextOverflow(doc: Document | null | undefined, page: CineLovePageRecord): EditorValidationIssue[] {
  if (!doc?.defaultView) return [];
  const canvas = doc.querySelector('#root-page-container')?.getBoundingClientRect();
  const issues: EditorValidationIssue[] = [];
  for (const node of Object.values(page.designState)) {
    if (node.type !== 'text' || node.hidden || node.text === undefined) continue;
    const { textEditableEl: text } = getNodeElements(doc, node.nodeId);
    if (!text || !text.clientWidth) continue;
    const style = doc.defaultView.getComputedStyle(text);
    const range = doc.createRange(); range.selectNodeContents(text);
    const bounds = range.getBoundingClientRect();
    const clipped = text.scrollWidth > text.clientWidth + 2
      || (/hidden|clip/.test(style.overflowY) && text.scrollHeight > text.clientHeight + 2)
      || (canvas && (bounds.right > canvas.right + 2 || bounds.left < canvas.left - 2));
    if (clipped) issues.push({ id: `text-overflow-${node.nodeId}`, nodeId: node.nodeId, target: 'text', severity: 'warning',
      message: 'Có chữ vượt khung hiển thị. Hãy kiểm tra xuống dòng, cỡ chữ và vùng hiển thị trên điện thoại.' });
  }
  return issues;
}
