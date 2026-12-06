import { useState } from 'react';
import type { CineLoveNodeMeta, CineLoveNodeOverride, CineLoveSharedData } from './cineLoveTypes';
import { selectedWeddingEvent } from './editorEvents';
import './editor-native-controls.css';

export function EditorNativeCountdown({ node, shared, onChange, onOpenEvents }: {
  node: CineLoveNodeMeta; shared: CineLoveSharedData;
  onChange: (patch: Partial<CineLoveSharedData>) => void; onOpenEvents: () => void;
}) {
  const event = selectedWeddingEvent(shared);
  return <section className="editor-native-control" aria-label="Đếm ngược trên mẫu gốc">
    <h3>Đếm ngược trên thiệp</h3>
    <p>Giữ kiểu chữ, bố cục và chuyển động của khối đếm ngược gốc.</p>
    <p>Mốc gốc: {node.defaultCountdownDate || 'Chưa có ngày'} {node.defaultCountdownTime || ''}</p>
    {shared.events.length > 0 && <label>Sự kiện đếm ngược<select value={event?.id || ''} onChange={e => onChange({ activeEventId: e.target.value })}>
      {shared.events.map(item => <option key={item.id} value={item.id}>{item.title || 'Sự kiện chưa đặt tên'}</option>)}
    </select></label>}
    <p>Mốc đồng bộ: {event?.date || 'Chưa có ngày'} · {event?.time || 'Chưa có giờ'}. Dùng cùng sự kiện với nhắc lịch.</p>
    <div className="editor-native-actions">
      <button type="button" onClick={() => onChange({ syncCountdown: true })}>Đồng bộ sự kiện</button>
      <button type="button" onClick={() => onChange({ syncCountdown: false })}>Giữ mốc gốc</button>
      <button type="button" onClick={onOpenEvents}>Chỉnh ngày, giờ</button>
    </div>
  </section>;
}

export function EditorNativeVideo({ node, override, onChange }: {
  node: CineLoveNodeMeta; override?: CineLoveNodeOverride | null; onChange: (patch: Partial<CineLoveNodeOverride>) => void;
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
