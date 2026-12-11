import { useEffect, useState } from 'react';
import { getStoredToken } from '../../services/apiClient';
import { invitationService, type InvitationCloudRevision, type InvitationDraftSnapshotDto } from '../../services/invitationService';
import { readCanvas, templateFor } from './editorCloudRecord';
import { restoreLoveaCloudRevision } from './loveaAutosave';
import type { LoveaPageRecord } from './loveaTypes';
import './editor-native-controls.css';
import { useAccountPackage, canFeature } from '../../services/accountPackageService';

export function EditorCloudHistory({ page, getCurrent, onApply, onPreview }: {
  page: LoveaPageRecord; getCurrent: () => LoveaPageRecord | null;
  onApply: (page: LoveaPageRecord, message: string) => void; onPreview: (page: LoveaPageRecord) => void;
}) {
  const rights=useAccountPackage();const canHistory=canFeature(rights.package,'version.history'),canRestore=canFeature(rights.package,'version.restore');
  const key = `${page.ownerId}:${page.backendId}:${page.serverRevision}`;
  const [retry, setRetry] = useState(0);
  const [list, setList] = useState<{ key: string; items: InvitationCloudRevision[]; error?: string }>();
  const [selected, setSelected] = useState<{ meta: InvitationCloudRevision; value: InvitationDraftSnapshotDto }>();
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  useEffect(() => {
    if (!page.backendId||!canHistory) return;
    let active = true; const token = getStoredToken();
    invitationService.getRevisions(page.backendId).then(items => {
      if (active && token === getStoredToken()) setList({ key, items });
    }).catch(reason => { if (active && token === getStoredToken()) setList({ key, items: [], error: reason instanceof Error ? reason.message : 'Chưa tải được lịch sử.' }); });
    return () => { active = false; };
  }, [key, page.backendId, retry,canHistory]);
  const detail = selected && readCanvas(selected.value.editorData);
  const template = detail && templateFor(detail.sourceTemplateId, detail.templateCode);
  const view = detail && template ? { ...page, sourceTemplateId: template.id, templateCode: template.code, templateName: template.name,
    demoUrl: template.demoUrl, thumbnailUrl: template.thumbnailUrl, settings: detail.settings, designState: detail.designState } : null;
  if(!canHistory)return <p>Lịch sử phiên bản có trong Basic và VIP; khôi phục phiên bản dành cho VIP.</p>;
  return <section className="editor-native-control editor-cloud-history" aria-label="Lịch sử đám mây">
    <h3>Lịch sử trong tài khoản</h3><p>Giữ tối đa 50 phiên bản, trong giới hạn 40 MB mỗi thiệp. Bản khôi phục tạo một phiên bản nháp mới; link đã gửi giữ nguyên nội dung.</p>
    {!page.backendId ? <p>Lưu thiệp vào tài khoản để có lịch sử trên các thiết bị.</p> : list?.key !== key ? <p role="status">Đang tải lịch sử…</p> : list.error ? <p role="alert">{list.error}<button type="button" className="editor-media-more" onClick={() => setRetry(value => value + 1)}>Tải lại lịch sử</button></p> : <>
      {!list.items.length && <p>Chưa có phiên bản lưu trong tài khoản.</p>}
      <ol className="editor-cloud-revisions">{list.items.map(item => <li key={item.id}><div><strong>Nháp #{item.revision}</strong><span>{new Date(item.capturedAt).toLocaleString('vi-VN')}</span></div>
        <button type="button" disabled={busy} onClick={async () => {
          const token = getStoredToken(); setBusy(true); setError('');
          try { const value = await invitationService.getRevision(page.backendId!, item.id); if (token === getStoredToken()) setSelected({ meta: item, value }); }
          catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa mở được phiên bản.'); }
          finally { setBusy(false); }
        }}>Xem phiên bản</button></li>)}</ol>
    </>}
    {selected && <div className="editor-cloud-detail"><h4>Khôi phục nháp #{selected.meta.revision}</h4>
      <p>{template?.code || 'Chưa nhận diện mẫu'} · {detail?.settings.sharedData?.brideName || selected.value.brideName} &amp; {detail?.settings.sharedData?.groomName || selected.value.groomName}</p>
      <p>Ngày: {detail?.settings.sharedData?.weddingDate || 'Chưa có'} · {Object.keys(detail?.designState || {}).length} thành phần đã chỉnh.</p>
      <div className="editor-native-actions"><button type="button" disabled={!view || busy} onClick={() => view && onPreview(view)}>Xem trước phiên bản này</button>
        <button type="button" disabled={!view || busy||!canRestore} title={!canRestore?'Khôi phục phiên bản dành cho VIP':undefined} onClick={async () => {
          setBusy(true); setError('');
          try { const result = await restoreLoveaCloudRevision(page, selected.meta.id, getCurrent); onApply(result.page, result.applied ? 'Đã khôi phục thành bản nháp mới. Bản công khai được giữ nguyên.' : 'Máy chủ đã khôi phục. Các chỉnh sửa mới bạn vừa nhập vẫn được giữ trên thiết bị, chưa đồng bộ.'); setSelected(undefined); }
          catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa khôi phục được phiên bản.'); }
          finally { setBusy(false); }
        }}>{busy ? 'Đang xử lý…' : 'Sao lưu & khôi phục bản nháp'}</button>
        <button type="button" disabled={busy} onClick={() => setSelected(undefined)}>Hủy</button></div>
    </div>}
    {error && <p role="alert" className="editor-media-error">{error}</p>}
  </section>;
}
