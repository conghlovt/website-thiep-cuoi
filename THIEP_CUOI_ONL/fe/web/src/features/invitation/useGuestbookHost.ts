import { useEffect, useMemo } from 'react';
import { getTemplateScrollRoot } from './templateDomSync';
import { getInvitationSurroundForeground, resolveInvitationSurround } from './invitationSurround';
import { getSourceTemplate } from './sourceTemplateRuntime';
import guestbookCss from './invitation-guestbook.css?inline';

export function useGuestbookHost(doc: Document | null, enabled: boolean) {
  const host = useMemo(() => doc && enabled ? doc.createElement('section') : null, [doc, enabled]);
  useEffect(() => {
    if (!doc || !host) return;
    const root = getTemplateScrollRoot(doc), section = host, style = doc.createElement('style');
    section.setAttribute('data-lovea-guestbook', 'true'); section.setAttribute('id', 'lovea-guestbook');
    const theme = resolveInvitationSurround({ doc });
    const button = doc.querySelector('.rsvp-form button[type="submit"],.custom-form button[type="submit"]');
    const color = button && doc.defaultView?.getComputedStyle(button).backgroundColor;
    if (button) section.style.setProperty('--guest-body-font', doc.defaultView?.getComputedStyle(button).fontFamily || 'system-ui');
    let accent = color && /^rgb\(/.test(color) ? color : theme.accent;
    // Darken the template's hue for readable white button text, rather than replacing its identity.
    const rgb = accent.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
    if (rgb) {
      let channels = rgb.slice(1).map(Number);
      for (let index = 0; index < 12 && getInvitationSurroundForeground('#ffffff', accent) !== accent; index++) {
        channels = channels.map(value => Math.round(value * .9)); accent = `rgb(${channels.join(', ')})`;
      }
    }
    section.style.setProperty('--guest-accent', getInvitationSurroundForeground('#ffffff', accent));
    const textNodes = Object.values(getSourceTemplate(doc)?.nodes || {}).filter(node => typeof node.props?.text === 'string' && typeof node.props?.fontFamily === 'string');
    const heading = textNodes.find(node => /^(thank\s*you|cảm\s*ơn)$/iu.test(String(node.props.text).trim()))
      || textNodes.find(node => /wedding|wedding day|lễ cưới|thành hôn|vu quy/iu.test(String(node.props.text)));
    if (typeof heading?.props?.fontFamily === 'string') {
      section.style.setProperty('--guest-heading-font', heading.props.fontFamily);
      section.style.setProperty('--guest-heading-size', 'clamp(48px, 14cqi, 68px)');
    }
    style.textContent = guestbookCss; doc.head.append(style); root.append(section);
    return () => { section.remove(); style.remove(); };
  }, [doc, host]);
  return host;
}

