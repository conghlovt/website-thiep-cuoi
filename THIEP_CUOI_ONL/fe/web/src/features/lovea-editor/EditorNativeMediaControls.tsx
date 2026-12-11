import { useState } from 'react';
import type { LoveaNodeMeta, LoveaNodeOverride, LoveaSharedData } from './loveaTypes';
import { selectedWeddingEvent } from './editorEvents';
import './editor-native-controls.css';

export function EditorNativeCountdown({ shared, onChange, onOpenEvents }: {
  shared: LoveaSharedData;
  onChange: (patch: Partial<LoveaSharedData>) => void; onOpenEvents: () => void;
}) {
  const event = selectedWeddingEvent(shared);
  return <section className="editor-native-control" aria-label="Đếm ngược trên mẫu gốc">
    <h3>Đếm ngược trên thiệp</h3>
    {shared.events.length > 0 && <label>Sự kiện đếm ngược<select value={event?.id || ''} onChange={e => onChange({ activeEventId: e.target.value })}>
      {shared.events.map(item => <option key={item.id} value={item.id}>{item.title || 'Sự kiện chưa đặt tên'}</option>)}
    </select></label>}
    <p>{shared.syncCountdown === false ? 'Đang dùng ngày của mẫu.' : event?.date && event.time ? `Đếm đến ${event.date.split('-').reverse().join('/')} lúc ${event.time}` : 'Chọn ngày và giờ để bật đếm ngược.'}</p>
    <div className="editor-native-actions">
      <button type="button" aria-pressed={shared.syncCountdown === true} onClick={() => onChange({ syncCountdown: true })}>Dùng ngày sự kiện</button>
      <button type="button" aria-pressed={shared.syncCountdown === false} onClick={() => onChange({ syncCountdown: false })}>Giữ ngày mẫu</button>
      <button type="button" onClick={onOpenEvents}>Chỉnh ngày, giờ</button>
    </div>
  </section>;
}

export function EditorNativeVideo({ node, override, onChange }: {
  node: LoveaNodeMeta; override?: LoveaNodeOverride | null; onChange: (patch: Partial<LoveaNodeOverride>) => void;
}) {
  const [error, setError] = useState('');
  return <form className="editor-native-control" aria-label="Video nền trên mẫu gốc" onSubmit={event => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('videoUrl') || '').trim();
    try {
      const url = new URL(value, window.location.origin);
      if (!value || value.startsWith('//') || !['https:', 'http:'].includes(url.protocol)) throw new Error();
      setError(''); onChange({ videoUrl: value });
    } catch { setError('Dùng đường dẫn video HTTP/HTTPS hoặc đường dẫn trong dự án.'); }
  }}>
    <h3>Video nền</h3><p>Thay nguồn video trong khung hiện tại. Giữ cách phát và bố cục của mẫu gốc.</p>
    <label>Đường dẫn video<input key={override?.videoUrl || node.defaultVideoUrl} type="text" inputMode="url" name="videoUrl" defaultValue={override?.videoUrl || node.defaultVideoUrl || ''} /></label>
    {error && <p role="alert" className="editor-media-error">{error}</p>}
    <div className="editor-native-actions"><button type="submit">Áp dụng video</button><button type="button" onClick={() => { setError(''); onChange({ videoUrl: undefined }); }}>Dùng video gốc</button></div>
  </form>;
}
