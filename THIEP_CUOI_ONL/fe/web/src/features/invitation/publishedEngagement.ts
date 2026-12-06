import { rsvpService } from '../../services/rsvpService';
import type { CineLovePageSettings } from '../cinelove-editor/cineLoveTypes';

/** Connect recognized archived RSVP forms to the real invitation. No source
 * node/layout is replaced, and demo handlers never announce a fake success. */
export function installPublishedEngagement(doc: Document, invitationId: string, guestToken: string | undefined,
  settings: CineLovePageSettings, onOpen: (name?: string, message?: string, wishOnly?: boolean) => void): () => void {
  const pending = new WeakSet<HTMLFormElement>(), controller = new AbortController();
  let active = true;
  const hidden = new Map<HTMLElement, HTMLElement['hidden']>();
  const style = doc.createElement('style'); style.textContent = '[data-lovea-response-disabled="true"]{display:none!important}'; doc.head.append(style);
  const disabledAttributes = new Map<HTMLElement, string | null>();
  doc.querySelectorAll<HTMLElement>('.rsvp-form-container,.rsvp-form,.custom-form').forEach(element => {
    const disabled = element.matches('.custom-form') ? settings.wishesEnabled === false : settings.rsvpEnabled === false;
    hidden.set(element, element.hidden); disabledAttributes.set(element, element.getAttribute('data-lovea-response-disabled'));
    if (disabled) { element.hidden = true; element.dataset.loveaResponseDisabled = 'true'; }
  });
  const submit = (event: Event) => {
    const form = event.target as HTMLFormElement;
    if (form.tagName !== 'FORM' || form.method.toLowerCase() === 'dialog') return;
    event.preventDefault(); event.stopImmediatePropagation();
    const custom = !!form.closest('.custom-form');
    const wishOnly = custom && !!form.querySelector('textarea') && form.querySelectorAll('input[type="text"]').length === 1 && !form.querySelector('input[type="radio"],select');
    const known = wishOnly || form.matches('.rsvp-form,.cl-inline-rsvp-hydrated') || !!form.closest('.rsvp-form-container,.rsvp-form');
    if (!known) { onOpen(form.querySelector<HTMLInputElement>('input[name="rsvp-name"],input[name="name"],input[type="text"]')?.value, form.querySelector<HTMLTextAreaElement>('textarea')?.value, custom); return; }
    if (pending.has(form)) return;
    let notice = form.querySelector<HTMLElement>('[data-lovea-response-notice]');
    if (!notice) { notice = doc.createElement('p'); notice.dataset.loveaResponseNotice = 'true'; notice.setAttribute('role', 'status'); notice.style.cssText = 'margin:8px 0;font:13px/1.5 system-ui;overflow-wrap:anywhere'; form.append(notice); }
    if (wishOnly ? settings.wishesEnabled === false : settings.rsvpEnabled === false) { notice.textContent = wishOnly ? 'Thiệp đang tắt lời chúc.' : 'Thiệp đang tắt xác nhận tham dự.'; return; }
    const name = form.querySelector<HTMLInputElement>('input[name="rsvp-name"],input[type="text"]')?.value.trim() || '';
    const status = form.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.value;
    const count = form.querySelector<HTMLSelectElement>('select[name="rsvp-attendee-count"],select')?.value || '1';
    const wishMessage = wishOnly ? form.querySelector<HTMLTextAreaElement>('textarea')?.value.trim() || '' : undefined;
    if (!name || (wishOnly ? !wishMessage : !['yes', 'no'].includes(status || ''))) { notice.textContent = wishOnly ? 'Nhập họ tên và lời chúc của bạn.' : 'Nhập họ tên và chọn trạng thái tham dự.'; return; }
    const buttons = [...form.querySelectorAll<HTMLButtonElement>('button[type="submit"]')];
    pending.add(form); buttons.forEach(button => { button.disabled = true; }); notice.textContent = 'Đang gửi xác nhận…';
    rsvpService.submitRsvp({ invitationId, guestToken, respondentName: name, wishOnly, wishMessage, attendanceStatus: wishOnly ? 'NONE' : status === 'yes' ? 'ATTENDING' : 'DECLINED', attendeeCount: !wishOnly && status === 'yes' ? Number(count) : 0 }, controller.signal)
      .then(response => { if (active && notice) { notice.textContent = wishOnly ? response.wishStatus === 'PENDING' ? 'Đã gửi lời chúc. Nội dung đang chờ duyệt.' : 'Đã gửi lời chúc đến hai bạn.' : 'Đã gửi xác nhận đến cô dâu và chú rể.'; notice.setAttribute('role', 'status'); } })
      .catch(reason => { if (active && notice) { notice.textContent = reason instanceof Error ? reason.message : 'Chưa gửi được xác nhận. Vui lòng thử lại.'; notice.setAttribute('role', 'alert'); } })
      .finally(() => { pending.delete(form); buttons.forEach(button => { button.disabled = false; }); });
  };
  doc.documentElement.dataset.loveaPublishedEngagement = 'true';
  doc.addEventListener('submit', submit, true);
  return () => { active = false; controller.abort(); style.remove(); doc.removeEventListener('submit', submit, true); delete doc.documentElement.dataset.loveaPublishedEngagement; hidden.forEach((value, element) => { element.hidden = value; }); disabledAttributes.forEach((value, element) => { if (value === null) element.removeAttribute('data-lovea-response-disabled'); else element.setAttribute('data-lovea-response-disabled', value); }); };
}
