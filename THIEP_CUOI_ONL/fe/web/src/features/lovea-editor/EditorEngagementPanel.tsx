import { useEffect, useState } from 'react';
import { getStoredToken } from '../../services/apiClient';
import { rsvpService, type AccountRsvpResponse } from '../../services/rsvpService';
import type { LoveaPageRecord, LoveaPageSettings } from './loveaTypes';
import './editor-native-controls.css';

export function EditorEngagementPanel({ page, onChange, onPreview }: { page: LoveaPageRecord; onChange: (patch: Partial<LoveaPageSettings>) => void; onPreview: () => void }) {
  const [retry, refresh] = useState(0), [filter, setFilter] = useState('all'), [limit, setLimit] = useState(20);
  const [loaded, setLoaded] = useState<{ key: string; items: AccountRsvpResponse[]; error?: string }>();
  const [pending, setPending] = useState(''), [error, setError] = useState(''), [remove, setRemove] = useState('');
  const key = `${page.ownerId}:${page.backendId}`;
  const settings = page.settings;
  useEffect(() => {
    if (!page.backendId) return;
    const controller = new AbortController(), token = getStoredToken();
    rsvpService.getResponses(page.backendId, controller.signal).then(items => { if (!controller.signal.aborted && token === getStoredToken()) setLoaded({ key, items }); })
      .catch(reason => { if (!controller.signal.aborted && token === getStoredToken()) setLoaded({ key, items: [], error: reason instanceof Error ? reason.message : 'Chưa tải được phản hồi.' }); });
    return () => controller.abort();
  }, [page.backendId, key, retry]);
  const items = loaded?.key === key ? loaded.items : [];
  const filtered = items.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !!item.wishMessage && item.wishStatus === 'PENDING';
    return item.attendanceStatus === filter;
  });
  return <section className="editor-guided-panel editor-engagement-panel">
    <header className="editor-engagement-header">
      <h2>Phản hồi &amp; lời chúc</h2>
      <p>Thiết lập cho khách khi thiệp được xuất bản.</p>
    </header>
    <div className="editor-native-control editor-engagement-section"><h3>Xác nhận tham dự</h3>
      <label className="editor-event-check"><input type="checkbox" checked={settings.rsvpEnabled !== false} onChange={event => onChange({ rsvpEnabled: event.target.checked })} />Cho khách gửi RSVP</label>
      <label>Hạn xác nhận<input type="date" value={settings.rsvpDeadline || ''} onChange={event => onChange({ rsvpDeadline: event.target.value })} /></label><p>Để trống nếu không giới hạn. Hạn tính theo múi giờ của thiệp.</p>
    </div>
    <div className="editor-native-control editor-engagement-section"><h3>Lời chúc</h3>
      <label className="editor-event-check"><input type="checkbox" checked={settings.wishesEnabled !== false} onChange={event => onChange({ wishesEnabled: event.target.checked })} />Cho khách gửi lời chúc</label>
      <label>Tiêu đề lời chúc<input maxLength={150} value={settings.wishesTitle || ''} placeholder="Lời chúc đến hai bạn" onChange={event => onChange({ wishesTitle: event.target.value })} /></label>
      <label className="editor-event-check"><input type="checkbox" checked={!!settings.wishModeration} onChange={event => onChange({ wishModeration: event.target.checked })} />Duyệt lời chúc mới trước khi hiển thị</label>
      <button type="button" className="editor-media-more" onClick={onPreview}>Xem thử như khách mời</button>
    </div>
    <div className="editor-engagement-responses">
    <h3>Phản hồi trong tài khoản</h3>
    {!page.backendId ? <p>Lưu thiệp vào tài khoản để quản lý phản hồi.</p> : <>
      <label>Lọc phản hồi<select value={filter} onChange={event => { setFilter(event.target.value); setLimit(20); }}><option value="all">Tất cả</option><option value="ATTENDING">Sẽ tham dự</option><option value="DECLINED">Không tham dự</option><option value="pending">Lời chúc chờ duyệt</option></select></label>
      {loaded?.key !== key ? <p role="status">Đang tải phản hồi…</p> : loaded.error ? <p role="alert">{loaded.error}</p> : !filtered.length ? <p>Chưa có phản hồi phù hợp.</p> : <ul className="editor-response-list">{filtered.slice(0, limit).map(item => <li key={item.id}><strong>{item.respondentName}</strong><span>{item.responseKind === 'WISH' ? 'Gửi lời chúc' : item.attendanceStatus === 'ATTENDING' ? `${item.attendeeCount} người tham dự` : 'Không thể tham dự'} · {new Date(item.createdAt).toLocaleString('vi-VN')}</span>
        {item.eventId && <p>{settings.sharedData?.events.find(event => event.id === item.eventId)?.title || 'Sự kiện tại thời điểm gửi phản hồi'}</p>}
        {item.dietaryNote && <p>Ghi chú: {item.dietaryNote}</p>}
        {item.wishMessage && <><blockquote>{item.wishMessage}</blockquote><span>{item.wishStatus === 'PENDING' ? 'Đang chờ duyệt' : item.wishStatus === 'HIDDEN' ? 'Đang ẩn' : 'Được hiển thị công khai'}</span>
          <div className="editor-native-actions">{(['VISIBLE', 'HIDDEN'] as const).filter(status => status !== item.wishStatus).map(status => <button key={status} type="button" disabled={!!pending} onClick={async () => {
            const token = getStoredToken(); setPending(item.id); setError('');
            try { const updated = await rsvpService.moderateWish(page.backendId!, item.id, status); if (token === getStoredToken()) setLoaded(current => current?.key === key ? { ...current, items: current.items.map(value => value.id === item.id ? updated : value) } : current); }
            catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa cập nhật được lời chúc.'); } finally { setPending(''); }
          }}>{status === 'VISIBLE' ? 'Duyệt & hiển thị' : 'Ẩn lời chúc'}</button>)}<button type="button" disabled={!!pending} onClick={() => setRemove(item.id)}>Xóa lời chúc</button></div>
          {remove === item.id && <div className="editor-native-control"><p>Xóa nội dung lời chúc này? Thông tin xác nhận tham dự vẫn được giữ.</p><div className="editor-native-actions"><button type="button" disabled={!!pending} onClick={async () => {
            const token = getStoredToken(); setPending(item.id); setError('');
            try { await rsvpService.removeWish(page.backendId!, item.id); if (token === getStoredToken()) { setRemove(''); refresh(value => value + 1); } }
            catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa xóa được lời chúc.'); } finally { setPending(''); }
          }}>Xác nhận xóa</button><button type="button" onClick={() => setRemove('')}>Giữ lại</button></div></div>}
        </>}
      </li>)}</ul>}
      <div className="editor-native-actions"><button type="button" onClick={() => refresh(value => value + 1)}>Tải lại phản hồi</button>{filtered.length > limit && <button type="button" onClick={() => setLimit(value => value + 20)}>Xem thêm</button>}</div>
    </>}{error && <p role="alert" className="editor-media-error">{error}</p>}
    </div>
  </section>;
}
