import { rsvpService } from '../../services/rsvpService';
import type { LoveaPageSettings } from '../lovea-editor/loveaTypes';
import { getSourceTemplate } from './sourceTemplateRuntime';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
function attendanceValue(value: string): 'yes' | 'no' | undefined {
  const text = normalize(value).replace(/_/g, ' ');
  if (/^(no\b|declined\b|sorry\b|rat tiec\b|khong\b)/.test(text)) return 'no';
  if (/^(yes\b|attending\b|co\b|chac chan\b)/.test(text)) return 'yes';
}

/** Connect recognized archived RSVP forms to the real invitation. No source
 * node/layout is replaced, and demo handlers never announce a fake success. */
export function installPublishedEngagement(doc: Document, invitationId: string, guestToken: string | undefined,
  settings: LoveaPageSettings): () => void {
  const pending = new WeakSet<HTMLFormElement>(), controller = new AbortController();
  let active = true;
  const hidden = new Map<HTMLElement, HTMLElement['hidden']>();
  const style = doc.createElement('style'); style.textContent = '[data-lovea-response-disabled="true"]{display:none!important}'; doc.head.append(style);
  const disabledAttributes = new Map<HTMLElement, string | null>();
  doc.querySelectorAll<HTMLElement>('.rsvp-form-container,.rsvp-form,.custom-form').forEach(element => {
    const disabled = element.matches('.custom-form') && !element.querySelector('input[type="radio"],select') ? settings.wishesEnabled === false : settings.rsvpEnabled === false;
    hidden.set(element, element.hidden); disabledAttributes.set(element, element.getAttribute('data-lovea-response-disabled'));
    if (disabled) { element.hidden = true; element.dataset.loveaResponseDisabled = 'true'; }
  });
  const submit = (event: Event) => {
    const form = event.target as HTMLFormElement;
    if (form.closest('[data-lovea-guestbook]')) return;
    if (form.tagName !== 'FORM' || form.method.toLowerCase() === 'dialog') return;
    event.preventDefault(); event.stopImmediatePropagation();
    const custom = !!form.closest('.custom-form');
    const wishOnly = custom && !!form.querySelector('textarea') && form.querySelectorAll('input[type="text"]').length === 1 && !form.querySelector('input[type="radio"],select');
    const known = custom || wishOnly || form.matches('.rsvp-form,.cl-inline-rsvp-hydrated') || !!form.closest('.rsvp-form-container,.rsvp-form');
    if (pending.has(form)) return;
    let notice = form.querySelector<HTMLElement>('[data-lovea-response-notice]');
    if (!notice) { notice = doc.createElement('p'); notice.dataset.loveaResponseNotice = 'true'; notice.setAttribute('role', 'status'); notice.style.cssText = 'margin:8px 0;font:13px/1.5 system-ui;overflow-wrap:anywhere'; form.append(notice); }
    notice.setAttribute('role', 'status');
    if (!known) { notice.textContent = 'Chưa nhận diện được các trường của biểu mẫu này. Vui lòng tải lại thiệp.'; notice.setAttribute('role', 'alert'); return; }
    if (wishOnly ? settings.wishesEnabled === false : settings.rsvpEnabled === false) { notice.textContent = wishOnly ? 'Thiệp đang tắt lời chúc.' : 'Thiệp đang tắt xác nhận tham dự.'; return; }
    const name = (form.querySelector<HTMLInputElement>('input[name="rsvp-name"],input[name="respondentName"],input[name="name"]') || form.querySelector<HTMLInputElement>('input[type="text"]'))?.value.trim() || '';
    const statusInput = form.querySelector<HTMLInputElement>('input[name="rsvp-attendance"]:checked,input[name="attendance"]:checked,input[name="attendanceStatus"]:checked')
      || [...form.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked')].find(input => attendanceValue(input.value));
    const status = attendanceValue(statusInput?.value || '');
    const attending = status === 'yes';
    const count = (form.querySelector<HTMLInputElement | HTMLSelectElement>('[name="rsvp-attendee-count"],[name="attendeeCount"]')
      || [...form.querySelectorAll<HTMLSelectElement>('select')].find(select => [...select.options].every(option => /^\d+$/.test(option.value))))?.value || '1';
    const source = getSourceTemplate(doc), nodeId = form.closest('[data-node-id]')?.getAttribute('data-node-id');
    const fields = (nodeId ? source?.nodes[nodeId]?.props.fields : undefined)
      || Object.values(source?.nodes || {}).find(node => node.type?.resolvedName === 'PluginCustomForm')?.props.fields;
    const customTextarea = custom ? form.querySelector<HTMLTextAreaElement>('textarea') : null;
    const dietaryField = Array.isArray(fields) && fields.some(field => field && typeof field === 'object' && 'label' in field && /dietary|allerg|an chay|di ung/.test(normalize(String(field.label))));
    const wishMessage = (wishOnly || (custom && !dietaryField) ? form.querySelector<HTMLTextAreaElement>('textarea') : form.querySelector<HTMLTextAreaElement>('[name="wishMessage"],[name="wish-message"]'))?.value.trim() || undefined;
    if (!name || name.length > 150 || (wishOnly ? !wishMessage : !['yes', 'no', 'attending', 'declined'].includes(status || ''))) { notice.textContent = wishOnly ? 'Nhập họ tên và lời chúc của bạn.' : 'Nhập họ tên (tối đa 150 ký tự) và chọn trạng thái tham dự.'; notice.setAttribute('role', 'alert'); return; }
    if (!wishOnly && attending && (!/^\d+$/.test(count) || Number(count) < 1 || Number(count) > 10)) { notice.textContent = 'Số người tham dự phải từ 1 đến 10.'; notice.setAttribute('role', 'alert'); return; }
    const dietaryNote = (form.querySelector<HTMLInputElement | HTMLTextAreaElement>('[name="dietaryNote"],[name="dietary-note"]') || (dietaryField ? customTextarea : null))?.value.trim() || undefined;
    const songRequest = form.querySelector<HTMLInputElement>('[name="songRequest"],[name="song-request"]')?.value.trim() || undefined;
    const shuttle = form.querySelector<HTMLInputElement>('[name="needsShuttle"],[name="rsvp-transportation"]:checked,[name="rsvp-transport"]:checked');
    const needsShuttle = shuttle?.type === 'checkbox' ? shuttle.checked : /^(true|yes|pickup|shuttle)$/i.test(shuttle?.value || '');
    const buttons = [...form.querySelectorAll<HTMLButtonElement>('button[type="submit"]')];
    const previousDisabled = buttons.map(button => button.disabled);
    pending.add(form); buttons.forEach(button => { button.disabled = true; }); notice.textContent = wishOnly ? 'Đang gửi lời chúc…' : 'Đang gửi xác nhận…';
    const selectedEvent = form.querySelector<HTMLSelectElement>('[name="eventId"]')?.value || settings.sharedData?.activeEventId;
    const eventId = !wishOnly && settings.sharedData?.events?.some(item => item.id === selectedEvent && item.isVisible !== false) ? selectedEvent : undefined;
    rsvpService.submitRsvp({ invitationId, guestToken, respondentName: name, wishOnly, wishMessage, eventId, dietaryNote, songRequest, needsShuttle: !wishOnly && attending && needsShuttle, attendanceStatus: wishOnly ? 'NONE' : attending ? 'ATTENDING' : 'DECLINED', attendeeCount: !wishOnly && attending ? Number(count) : 0 }, controller.signal)
      .then(response => { if (active && notice) { notice.textContent = wishOnly ? response.wishStatus === 'PENDING' ? 'Đã gửi lời chúc. Nội dung đang chờ duyệt.' : 'Đã gửi lời chúc đến hai bạn.' : 'Đã gửi xác nhận đến cô dâu và chú rể.'; notice.setAttribute('role', 'status'); doc.dispatchEvent(new (doc.defaultView?.Event || Event)('lovea:wishes-updated')); } })
      .catch(reason => { if (active && notice) { notice.textContent = reason instanceof Error ? reason.message : 'Chưa gửi được xác nhận. Vui lòng thử lại.'; notice.setAttribute('role', 'alert'); } })
      .finally(() => { pending.delete(form); buttons.forEach((button, index) => { button.disabled = previousDisabled[index]; }); });
  };
  doc.documentElement.dataset.loveaPublishedEngagement = 'true';
  doc.addEventListener('submit', submit, true);
  return () => { active = false; controller.abort(); style.remove(); doc.removeEventListener('submit', submit, true); delete doc.documentElement.dataset.loveaPublishedEngagement; hidden.forEach((value, element) => { element.hidden = value; }); disabledAttributes.forEach((value, element) => { if (value === null) element.removeAttribute('data-lovea-response-disabled'); else element.setAttribute('data-lovea-response-disabled', value); }); };
}
