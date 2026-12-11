import { displayTemplateCode } from '../../utils/displayTemplateCode';
import { useState } from 'react';
import { getStoredToken } from '../../services/apiClient';
import { invitationService } from '../../services/invitationService';
import { cloudInvitationRecord } from './editorCloudRecord';
import { loadLatestLoveaCloudDraft } from './loveaAutosave';
import type { LoveaPageRecord } from './loveaTypes';
import './editor-native-controls.css';

export function EditorCloudConflict({ page, getCurrent, onResolved }: { page: LoveaPageRecord; getCurrent: () => LoveaPageRecord | null; onResolved: (page: LoveaPageRecord, copy: LoveaPageRecord | null) => void }) {
  const [remote, setRemote] = useState<LoveaPageRecord>(), [busy, setBusy] = useState(false), [error, setError] = useState('');
  return <section className="editor-cloud-conflict" aria-label="Đối chiếu xung đột"><div><strong>Có bản nháp mới hơn trên máy chủ</strong><p>Nội dung đang sửa được giữ lại. Đối chiếu trước khi chọn bản tiếp tục.</p></div>
    {!remote ? <button type="button" disabled={busy} onClick={async () => {
      const token = getStoredToken(); setBusy(true); setError('');
      try { const dto = await invitationService.getInvitationById(page.backendId!); const record = await cloudInvitationRecord(dto, page.pageId); if (token === getStoredToken()) setRemote(record); }
      catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa tải được bản máy chủ.'); } finally { setBusy(false); }
    }}>{busy ? 'Đang đối chiếu…' : 'Đối chiếu hai bản'}</button> : <>
      <dl><div><dt>Trên thiết bị</dt><dd>{displayTemplateCode(page.templateCode)} · {page.settings.sharedData?.brideName} &amp; {page.settings.sharedData?.groomName} · {page.settings.sharedData?.weddingDate}</dd></div><div><dt>Máy chủ #{remote.serverRevision}</dt><dd>{displayTemplateCode(remote.templateCode)} · {remote.settings.sharedData?.brideName} &amp; {remote.settings.sharedData?.groomName} · {remote.settings.sharedData?.weddingDate}</dd></div></dl>
      <div className="editor-native-actions">{[false, true].map(copy => <button key={String(copy)} type="button" disabled={busy} onClick={async () => {
        setBusy(true); setError('');
        try { const result = await loadLatestLoveaCloudDraft(page, copy, getCurrent); onResolved(result.page, result.copy); }
        catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa xử lý xung đột.'); } finally { setBusy(false); }
      }}>{copy ? 'Giữ bản này thành bản sao & tải bản mới' : 'Sao lưu & tải bản máy chủ'}</button>)}</div>
    </>}{error && <p role="alert">{error}</p>}
  </section>;
}
