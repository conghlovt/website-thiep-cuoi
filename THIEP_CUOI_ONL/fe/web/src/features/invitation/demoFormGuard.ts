import { PREVIEW_MESSAGES_CONFIG } from './previewMessagesConfig';

export const DEMO_SUBMIT_MESSAGE = PREVIEW_MESSAGES_CONFIG.copy.submitNotice;

function isDialogForm(form: HTMLFormElement | null): boolean {
  return Boolean(form && (form.getAttribute('method') || '').toLowerCase() === 'dialog');
}

function isSubmitTriggerButton(button: HTMLElement): boolean {
  const text = (button.textContent || (button as HTMLInputElement).value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (/^(?:close|✕|×|đóng|hủy)$/i.test(text)) return false;
  const form = button.closest('form');
  if (isDialogForm(form)) return false;
  const typeAttr = (button.getAttribute('type') || '').toLowerCase();
  if (typeAttr === 'button' || typeAttr === 'reset') return false;
  if (typeAttr === 'submit') return true;
  if (button instanceof (button.ownerDocument.defaultView?.HTMLButtonElement || HTMLButtonElement) && button.type === 'submit') {
    return true;
  }
  return /^(?:gửi|submit)$/i.test(text)
    || /gửi\s+(?:xác\s+nhận|lời\s+chúc|thông\s+tin)|xác\s+nhận\s+tham\s+dự/i.test(text);
}

/** Only install in template previews, never in published guest documents. */
export function installDemoFormGuard(doc: Document): () => void {
  doc.documentElement.dataset.demoFormsReady = 'true';
  const original = new Map<HTMLFormElement, boolean>();

  const prepareForms = () => {
    doc.querySelectorAll<HTMLFormElement>('form').forEach(form => {
      if (form.closest('[data-lovea-guestbook]')) return;
      if (!original.has(form)) {
        original.set(form, form.noValidate);
      }
      form.noValidate = true;
      form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement>('input,textarea,select,button').forEach(control => {
        if (control instanceof doc.defaultView!.HTMLInputElement && control.type === 'hidden') return;
        control.disabled = false;
        control.removeAttribute('readonly');
        control.style.pointerEvents = 'auto';
      });
    });
  };
  prepareForms();

  const observer = new (doc.defaultView?.MutationObserver || MutationObserver)(() => {
    prepareForms();
  });
  if (doc.body) {
    observer.observe(doc.body, { childList: true, subtree: true });
  }

  const showNotice = () => {
    let notice = doc.querySelector<HTMLElement>('[data-demo-submit-notice]');
    if (!notice) {
      notice = doc.createElement('p');
      notice.dataset.demoSubmitNotice = 'true';
      notice.setAttribute('role', 'alert');
      notice.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;z-index:2147483647;margin:0;padding:12px;border:1px solid #fecdd3;border-radius:10px;background:#fff1f2;color:#9f1239;box-shadow:0 4px 20px #0002;font:13px/1.4 Arial,sans-serif;overflow-wrap:anywhere;pointer-events:none';
      doc.body.append(notice);
    }
    notice.textContent = DEMO_SUBMIT_MESSAGE;
  };

  const blocked = (event: Event) => {
    const target = event.target as Element | null;
    if (target?.closest('[data-lovea-guestbook]')) return;
    const form = target?.closest<HTMLFormElement>('form') || null;
    if (isDialogForm(form)) return;
    if (event.type === 'click') {
      const button = target?.closest<HTMLButtonElement | HTMLInputElement>('button,input[type="submit"],input[type="image"]');
      if (!button || !isSubmitTriggerButton(button)) return;
    } else if (event.type === 'keydown') {
      const keyEvent = event as KeyboardEvent;
      if (keyEvent.key !== 'Enter') return;
      if (!form || target?.matches('textarea')) return;
      const inSearch = target?.getAttribute('type') === 'search';
      if (inSearch) return;
    } else if (!form) {
      return;
    }

    if (form) form.noValidate = true;
    event.preventDefault();
    event.stopImmediatePropagation();
    showNotice();
  };

  doc.addEventListener('submit', blocked, true);
  doc.addEventListener('click', blocked, true);
  doc.addEventListener('keydown', blocked, true);
  return () => {
    observer.disconnect();
    delete doc.documentElement.dataset.demoFormsReady;
    doc.removeEventListener('submit', blocked, true);
    doc.removeEventListener('click', blocked, true);
    doc.removeEventListener('keydown', blocked, true);
    doc.querySelector('[data-demo-submit-notice]')?.remove();
    original.forEach((noValidate, form) => { form.noValidate = noValidate; });
  };
}
