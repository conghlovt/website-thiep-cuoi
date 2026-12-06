import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import type { CineLoveSharedData } from './cineLoveTypes';
import { moveWeddingEvent, orderedWeddingEvents, selectedWeddingEvent, weddingLunarLabel, WEDDING_TIMEZONE } from './editorEvents';

const EVENT_TYPES = [['introduction', 'Lễ dạm ngõ'], ['engagement', 'Lễ ăn hỏi / đính hôn'], ['bride-ceremony', 'Lễ vu quy'], ['wedding', 'Lễ thành hôn'], ['groom-ceremony', 'Lễ tân hôn'], ['groom-reception', 'Tiệc nhà trai'], ['bride-reception', 'Tiệc nhà gái'], ['announcement', 'Tiệc báo hỷ'], ['custom', 'Sự kiện khác']];

export function EditorEventsPanel({ shared, onChange }: { shared: CineLoveSharedData; onChange: (patch: Partial<CineLoveSharedData>) => void }) {
  const events = orderedWeddingEvents(shared.events);
  const active = selectedWeddingEvent(shared)?.id;
  const update = (id: string, patch: Partial<typeof events[number]>) => onChange({ events: events.map(event => event.id === id ? { ...event, ...patch } : event) });
  return <section className="editor-events-panel" aria-label="Các sự kiện độc lập">
    <h3>Lịch của từng sự kiện</h3><p>Mỗi sự kiện có ngày, giờ và địa điểm riêng. Mặc định giờ Việt Nam (UTC+7); âm lịch theo lịch Việt Nam.</p>
    <label>Múi giờ chính<input list="editor-timezones" value={shared.timezone || WEDDING_TIMEZONE} onChange={event => onChange({ timezone: event.target.value })} placeholder="Asia/Ho_Chi_Minh" /></label>
    <datalist id="editor-timezones">{[WEDDING_TIMEZONE, 'Asia/Tokyo', 'Asia/Seoul', 'Asia/Singapore', 'Australia/Sydney', 'Europe/Paris', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'UTC'].map(zone => <option key={zone} value={zone} />)}</datalist>
    {events.map((event, index) => <fieldset key={event.id}><legend>{event.title || `Sự kiện ${index + 1}`}</legend>
      <div className="editor-event-utilities">
        <span>{event.isVisible === false ? 'Đang ẩn' : `Sự kiện ${index + 1}`}</span>
        <button type="button" aria-label={`Đưa sự kiện ${index + 1} lên`} disabled={index === 0} onClick={() => onChange({ events: moveWeddingEvent(events, event.id, -1) })}><ArrowUp size={16} /></button>
        <button type="button" aria-label={`Đưa sự kiện ${index + 1} xuống`} disabled={index === events.length - 1} onClick={() => onChange({ events: moveWeddingEvent(events, event.id, 1) })}><ArrowDown size={16} /></button>
        <button type="button" aria-label={`${event.isVisible === false ? 'Hiện' : 'Ẩn'} sự kiện ${index + 1}`} aria-pressed={event.isVisible === false} onClick={() => {
          const next = events.map(item => item.id === event.id ? { ...item, isVisible: item.isVisible === false } : item);
          onChange({ events: next, ...(active === event.id && event.isVisible !== false ? { activeEventId: next.find(item => item.isVisible !== false)?.id || 'main' } : {}) });
        }}>{event.isVisible === false ? <EyeOff size={16} /> : <Eye size={16} />}</button>
      </div>
      <label>Tên sự kiện<input value={event.title} onChange={e => update(event.id, { title: e.target.value })} /></label>
      <label className="editor-event-check"><input type="checkbox" checked={event.syncWithMainDate !== false} onChange={e => update(event.id, { syncWithMainDate: e.target.checked, ...(e.target.checked ? { date: shared.weddingDate } : {}) })} />Dùng ngày cưới chính</label>
      <div className="editor-event-datetime"><label>Ngày<input type="date" value={event.date} disabled={event.syncWithMainDate !== false} onChange={e => update(event.id, { date: e.target.value })} /></label><label>Giờ<input type="time" value={event.time} onChange={e => update(event.id, { time: e.target.value })} /></label></div>
      <label>Múi giờ sự kiện<input list="editor-timezones" value={event.timezone || ''} placeholder={shared.timezone || WEDDING_TIMEZONE} onChange={e => update(event.id, { timezone: e.target.value || undefined })} /></label>
      {weddingLunarLabel(event.date) && <p>Âm lịch: {weddingLunarLabel(event.date)}</p>}
      <label>Địa điểm<input value={event.venue} onChange={e => update(event.id, { venue: e.target.value })} /></label>
      <label>Địa chỉ<input value={event.address || ''} onChange={e => update(event.id, { address: e.target.value })} /></label>
      <label>Link chỉ đường<input type="url" value={event.mapUrl || ''} onChange={e => update(event.id, { mapUrl: e.target.value })} /></label>
      <details className="editor-event-details"><summary>Giờ kết thúc & thông tin thêm</summary><div>
        <label>Loại sự kiện<select value={event.eventType || 'custom'} onChange={e => update(event.id, { eventType: e.target.value })}>{event.eventType && !EVENT_TYPES.some(([value]) => value === event.eventType) && <option value={event.eventType}>{event.eventType}</option>}{EVENT_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Giờ kết thúc<input type="time" value={event.endTime || ''} onChange={e => update(event.id, { endTime: e.target.value || undefined })} /></label>
        <p>{!event.endTime ? 'Nếu bỏ trống, lịch Google và ICS dùng thời lượng 2 giờ.' : event.endTime < event.time ? 'Kết thúc vào ngày hôm sau, theo múi giờ sự kiện.' : 'Giờ kết thúc theo múi giờ sự kiện.'}</p>
        <label>Mô tả<textarea rows={3} maxLength={2000} value={event.description || ''} onChange={e => update(event.id, { description: e.target.value })} /></label>
      </div></details>
      {event.isVisible === false && <p>Sự kiện và các mục đã liên kết đang ẩn; khách không thể chọn sự kiện này trong RSVP. Dữ liệu vẫn được giữ.</p>}
      <div className="editor-event-actions"><label className="editor-event-check"><input type="radio" name="calendar-event" disabled={event.isVisible === false} checked={active === event.id} onChange={() => onChange({ activeEventId: event.id })} />Dùng cho lịch & đếm ngược</label><button type="button" aria-label={`Xóa sự kiện ${event.title}`} onClick={() => onChange({ events: events.filter(item => item.id !== event.id), ...(active === event.id ? { activeEventId: events.find(item => item.id !== event.id && item.isVisible !== false)?.id || 'main' } : {}) })}><Trash2 size={16} /></button></div>
    </fieldset>)}
    <button type="button" className="editor-event-add" onClick={() => { const id = crypto.randomUUID(); onChange({ events: [...events, { id, title: '', date: shared.weddingDate, time: '', venue: '', address: '', eventType: 'custom', displayOrder: Math.max(-1, ...events.map((event, index) => event.displayOrder ?? index)) + 1, isVisible: true, syncWithMainDate: true, timezone: shared.timezone || WEDDING_TIMEZONE }], ...(!events.some(event => event.isVisible !== false) ? { activeEventId: id } : {}) }); }}><Plus size={16} />Thêm sự kiện</button>
  </section>;
}
