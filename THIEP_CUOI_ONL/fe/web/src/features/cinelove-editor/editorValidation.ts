import type { CineLoveFieldBinding, CineLovePageRecord } from './cineLoveTypes';
import { weddingEventInstant, weddingEventEndInstant } from './editorEvents';

export interface EditorValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  message: string;
  target: 'quick' | 'photos' | 'qrgift' | 'settings' | 'calendar_events' | 'engagement' | 'text';
  nodeId?: string;
}

export function validWeddingDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && Number(value.slice(0, 4)) >= 1900;
}

export function validateEditorPublication(page: CineLovePageRecord, semanticFields?: readonly CineLoveFieldBinding[]): EditorValidationIssue[] {
  const issues: EditorValidationIssue[] = [];
  const shared = page.settings.sharedData;
  if (semanticFields) {
    const covered = new Set([...semanticFields, ...Object.values(page.designState).flatMap(node => node.binding || [])]);
    const unlinked = (['brideName', 'groomName', 'weddingDate'] as const).filter(field => shared?.personalizedFields?.includes(field) && !covered.has(field));
    if (unlinked.length) issues.push({ id: 'unverified-source-bindings', severity: 'warning', target: 'text', message: 'Mẫu còn ô tên hoặc ngày chưa xác định liên kết. Liên kết các ô chữ, hoặc sửa thủ công rồi đối chiếu toàn bộ bìa và thân thiệp trong Xem trước.' });
  }
  if (page.schemaVersion === 2 && !page.manifestVersion) issues.push({ id: 'manifest', severity: 'error', message: 'Chưa tải được cấu trúc mẫu. Hãy kiểm tra kết nối rồi mở lại thiệp.', target: 'settings' });
  for (const field of ['brideName', 'groomName'] as const) {
    if (!shared?.[field]?.trim()) issues.push({ id: field, severity: 'error', message: `Chưa có tên ${field === 'brideName' ? 'cô dâu' : 'chú rể'}.`, target: 'quick' });
    else if (shared[field].length > 120) issues.push({ id: `${field}-length`, severity: 'error', message: `Tên ${field === 'brideName' ? 'cô dâu' : 'chú rể'} dài hơn 120 ký tự. Hãy kiểm tra lại.`, target: 'quick' });
  }
  if (!validWeddingDate(shared?.weddingDate || '')) issues.push({ id: 'weddingDate', severity: 'error', message: 'Ngày cưới chưa hợp lệ.', target: 'quick' });
  if (page.settings.rsvpDeadline && !validWeddingDate(page.settings.rsvpDeadline)) issues.push({ id: 'rsvp-deadline', severity: 'error', message: 'Thời hạn RSVP chưa hợp lệ.', target: 'engagement' });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page.settings.customSlug) || page.settings.customSlug.length > 150) issues.push({ id: 'slug', severity: 'error', message: 'Đường dẫn chỉ dùng chữ thường, số và dấu gạch ngang.', target: 'settings' });
  if (!shared?.venueName?.trim() || !shared?.venueAddress?.trim()) issues.push({ id: 'venue', severity: 'warning', message: 'Thông tin địa điểm chưa đầy đủ.', target: 'quick' });
  if (!['brideName', 'groomName', 'weddingDate'].every(field => shared?.personalizedFields?.includes(field as 'brideName' | 'groomName' | 'weddingDate'))) issues.push({ id: 'demo-text', severity: 'warning', message: 'Một số tên hoặc ngày đang lấy từ mẫu. Hãy xác nhận đây là thông tin của hai bạn.', target: 'quick' });
  if (!Object.values(page.designState).some(node => node.imageUrl)) issues.push({ id: 'demo-images', severity: 'warning', message: 'Ảnh trong thiệp vẫn là ảnh mẫu. Bạn có thể giữ ảnh sau khi kiểm tra.', target: 'photos' });
  for (const node of Object.values(page.designState)) {
    const eventHidden = node.binding !== null && node.eventId && shared?.events?.some(event => event.id === node.eventId && event.isVisible === false);
    if (node.bindingError && !node.hidden && !eventHidden) issues.push({ id: `node-${node.nodeId}`, nodeId: node.type==='countdown' ? undefined : node.nodeId, severity: 'error', target: node.type==='countdown' ? 'calendar_events' : 'settings', message: node.type==='countdown' ? 'Đếm ngược cần ngày và giờ hợp lệ của sự kiện dùng cho nhắc lịch.' : node.bindingError === 'invalid-date' ? 'Ngày đang gõ trên thiệp chưa hợp lệ. Sửa lại hoặc tách thành chữ riêng.' : 'Giờ đang gõ trên thiệp chưa hợp lệ. Dùng định dạng HH:mm hoặc tách thành chữ riêng.' });
    if (node.eventId && node.binding !== null && !shared?.events?.some(event => event.id === node.eventId)) issues.push({ id: `event-link-${node.nodeId}`, nodeId: node.nodeId, severity: 'error', target: 'settings', message: 'Có mục đang liên kết với sự kiện đã xóa. Hãy chọn lại nguồn hoặc tách liên kết.' });
  }
  for (const event of shared?.events || []) {
    if (event.isVisible === false) continue;
    if (!validWeddingDate(event.date)) issues.push({ id: `event-${event.id}`, severity: 'error', message: `Ngày của “${event.title}” chưa hợp lệ.`, target: 'calendar_events' });
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time) || !event.title.trim()) issues.push({ id: `event-time-${event.id}`, severity: 'error', message: `Cần tên và giờ hợp lệ cho “${event.title || 'sự kiện mới'}”.`, target: 'calendar_events' });
    else if (validWeddingDate(event.date) && !weddingEventInstant({ ...event, timezone: event.timezone || shared?.timezone })) issues.push({ id: `event-zone-${event.id}`, severity: 'error', message: `Múi giờ hoặc giờ đổi mùa của “${event.title}” chưa rõ. Chọn giờ không bị trùng hoặc khuyết.`, target: 'calendar_events' });
    else if (event.endTime && !weddingEventEndInstant({ ...event, timezone: event.timezone || shared?.timezone })) issues.push({ id: `event-end-${event.id}`, severity: 'error', message: `Giờ kết thúc của “${event.title}” chưa hợp lệ, trùng giờ bắt đầu hoặc rơi vào giờ đổi mùa.`, target: 'calendar_events' });
    if ((event.description?.length || 0) > 2000) issues.push({ id: `event-description-${event.id}`, severity: 'error', message: `Mô tả của “${event.title}” vượt quá 2000 ký tự.`, target: 'calendar_events' });
  }
  if (page.settings.giftEnabled !== false && page.settings.qrBankAccounts.length) {
    const validAccounts = page.settings.qrBankAccounts.every(bank => bank.bankName.trim() && bank.accountHolder.trim() && /^\d{4,30}$/.test(bank.accountNumber) && !['0123456789', '9876543210'].includes(bank.accountNumber));
    if (!page.settings.giftConfirmed || !validAccounts) issues.push({ id: 'gift', severity: 'error', message: 'Cần kiểm tra và xác nhận tài khoản mừng cưới của bạn, hoặc tắt mừng cưới.', target: 'qrgift' });
  }
  if (page.settings.giftEnabled === true && !page.settings.qrBankAccounts.length) issues.push({ id: 'gift-empty', severity: 'error', message: 'Thêm tài khoản mừng cưới của bạn hoặc tắt mừng cưới.', target: 'qrgift' });
  return issues;
}
