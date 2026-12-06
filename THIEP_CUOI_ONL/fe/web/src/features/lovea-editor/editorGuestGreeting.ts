import { syncBespokeEntryCoverNames } from '../invitation/bespokeEntryCovers';

/** A recipient is runtime context, never template content or a URL containing their name. */
export function applyEditorGuestGreeting(doc: Document, name: string) {
  const guest = name.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 180) || 'Quý khách';
  syncBespokeEntryCoverNames(doc, { guestName: guest });
  const Event = doc.defaultView?.CustomEvent || CustomEvent;
  doc.querySelector('[data-v5-cover]')?.dispatchEvent(new Event('v5:data', { detail: { guest } }));
  doc.querySelectorAll<HTMLElement>('[data-guest-name],[data-cl-guest-name]').forEach(element => { element.textContent = guest; });
  doc.dispatchEvent(new Event('cl:entry-cover-data', { detail: { guest } }));
}
