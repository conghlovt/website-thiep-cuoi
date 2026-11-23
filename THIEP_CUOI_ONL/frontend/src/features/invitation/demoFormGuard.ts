import { PREVIEW_MESSAGES_CONFIG } from './previewMessagesConfig';

export const DEMO_SUBMIT_MESSAGE = PREVIEW_MESSAGES_CONFIG.copy.submitNotice;

/** Only install in template previews, never in published guest documents. */
export function installDemoFormGuard(doc: Document): () => void {
  doc.documentElement.dataset.demoFormsReady = 'true';
  const forms = Array.from(doc.querySelectorAll<HTMLFormElement>('form'));
  const original = forms.map(form => ({ form, noValidate: form.noValidate }));
  forms.forEach(form => {
    form.noValidate = true;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement>('input,textarea,select,button').forEach(control => {
      if (control instanceof doc.defaultView!.HTMLInputElement && control.type === 'hidden') return;
      control.disabled = false;
      control.removeAttribute('readonly');
      control.style.pointerEvents = 'auto';
    });
  });
  const blocked = (event: Event) => {
    const target = event.target as Element | null;
    const form = target?.closest<HTMLFormElement>('form');
    if (!form) return;
    form.noValidate = true;
    if (event.type === 'click') {
      const button = target?.closest<HTMLButtonElement | HTMLInputElement>('button,input[type="submit"],input[type="image"]');
      if (!button || (button.type !== 'submit' && !/xác nhận|gửi|confirm|submit/i.test(button.textContent || ''))) return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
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
  doc.addEventListener('submit', blocked, true);
  doc.addEventListener('click', blocked, true);
  return () => {
    delete doc.documentElement.dataset.demoFormsReady;
    doc.removeEventListener('submit', blocked, true);
    doc.removeEventListener('click', blocked, true);
    doc.querySelector('[data-demo-submit-notice]')?.remove();
    original.forEach(({ form, noValidate }) => { form.noValidate = noValidate; });
  };
}
