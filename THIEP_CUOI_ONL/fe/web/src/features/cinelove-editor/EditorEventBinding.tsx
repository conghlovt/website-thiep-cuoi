import type { CineLoveFieldBinding, CineLoveNodeMeta, CineLoveNodeOverride, CineLoveSharedData } from './cineLoveTypes';
import { orderedWeddingEvents } from './editorEvents';

const EVENT_FIELDS: readonly CineLoveFieldBinding[] = ['weddingDate', 'dayOfWeek', 'lunarDate', 'ceremonyTime', 'receptionTime', 'venueName', 'venueAddress', 'calendar', 'map'];
export function EditorEventBinding({ node, override, shared, onChange }: {
  node: CineLoveNodeMeta; override: CineLoveNodeOverride | null; shared?: CineLoveSharedData;
  onChange: (patch: Partial<CineLoveNodeOverride>) => void;
}) {
  const binding = override?.binding === undefined ? node.fieldBinding : override.binding;
  if (!binding || !EVENT_FIELDS.includes(binding) || !shared?.events.length) return null;
  const missing = !!override?.eventId && !shared.events.some(event => event.id === override.eventId);
  return <label className="editor-binding-control">Lấy dữ liệu của sự kiện
    <select aria-label="Sự kiện liên kết với thành phần" value={override?.eventId || ''}
      onChange={event => onChange({ eventId: event.target.value || undefined })}>
      <option value="">Thông tin cưới chung</option>
      {missing && <option value={override?.eventId} disabled>Sự kiện đã xóa · đang giữ nội dung cũ</option>}
      {orderedWeddingEvents(shared.events).map((event, index) => <option key={event.id} value={event.id}>{event.title || `Sự kiện ${index + 1}`}{event.isVisible === false ? ' · Đang ẩn' : ''}</option>)}
    </select>
    <span>{missing ? 'Chọn lại nguồn để đồng bộ. Nội dung đang có được giữ nguyên.' : 'Ngày, giờ và địa điểm chỉ đồng bộ theo nguồn đã chọn.'}</span>
  </label>;
}
