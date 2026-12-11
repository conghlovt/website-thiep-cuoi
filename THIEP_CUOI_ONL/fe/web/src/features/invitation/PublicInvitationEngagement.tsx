import { useEffect, useState, type RefObject } from 'react';
import { FloatingInvitationWish, InvitationGuestbook } from './InvitationGuestbook';
import { useGuestbookHost } from './useGuestbookHost';
import { rsvpService, type PublicWishItem } from '../../services/rsvpService';
import type { LoveaPageSettings } from '../lovea-editor/loveaTypes';
import { waitForSourceOpeningComplete } from './sourceOpening';
import { installPublishedEngagement } from './publishedEngagement';
import { DEFAULT_WISHES } from './demoWishes';
import { installDemoFormGuard } from './demoFormGuard';
import './public-engagement.css';

export function PublicInvitationEngagement({ settings, invitationId, guestToken, recipient, iframe, ready, demo = false, floating = true }: {
  settings: LoveaPageSettings; invitationId?: string; guestToken?: string; recipient?: string;
  iframe: RefObject<HTMLIFrameElement | null>; ready: boolean; demo?: boolean; floating?: boolean;
}) {
  const [openedDocument, setOpenedDocument] = useState<Document | null>(null);
  const [wishes, setWishes] = useState<PublicWishItem[]>([]), [wishError, setWishError] = useState(''), [refresh, setRefresh] = useState(0);
  const [wishLoading, setWishLoading] = useState(false);
  const displayedWishes = demo ? DEFAULT_WISHES.slice(0, 4).map(wish => ({ id: wish.id, respondentName: wish.senderName, wishMessage: wish.message, createdAt: '' })) : wishes;
  const doc = ready ? iframe.current?.contentDocument ?? null : null;
  const visible = doc !== null && doc === openedDocument;
  const guestbook = useGuestbookHost(doc, ready && visible && settings.wishesEnabled !== false);
  useEffect(() => {
    const doc = iframe.current?.contentDocument;
    if (!ready || !doc) return;
    const release = waitForSourceOpeningComplete(doc, () => setOpenedDocument(doc));
    const cleanup = demo ? installDemoFormGuard(doc) : invitationId ? installPublishedEngagement(doc, invitationId, guestToken, settings) : () => {};
    const refreshWishes = () => setRefresh(value => value + 1);
    doc.addEventListener('lovea:wishes-updated', refreshWishes);
    return () => { release(); cleanup(); doc.removeEventListener('lovea:wishes-updated', refreshWishes); };
  }, [ready, iframe, invitationId, guestToken, demo, recipient, settings]);
  useEffect(() => {
    if (!visible || demo || !invitationId || settings.wishesEnabled === false) return;
    const controller = new AbortController();
    // eslint-disable-next-line react/set-state-in-effect -- Synchronize with this new abortable public API request.
    setWishLoading(true);
    rsvpService.getPublicWishes(invitationId, controller.signal).then(items => { if (!controller.signal.aborted) { setWishes(items); setWishError(''); } }).catch(reason => { if (!controller.signal.aborted) setWishError(reason instanceof Error ? reason.message : 'Chưa tải được lời chúc.'); }).finally(() => { if (!controller.signal.aborted) setWishLoading(false); });
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') setRefresh(value => value + 1); }, 30000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [visible, demo, invitationId, settings.wishesEnabled, refresh]);
  return <>
    {guestbook && <InvitationGuestbook host={guestbook} wishes={displayedWishes} loading={!demo && wishLoading} loadError={wishError} retry={() => setRefresh(value => value + 1)} invitationId={invitationId} guestToken={guestToken} recipient={recipient} title={settings.wishesTitle === 'Lời chúc' ? undefined : settings.wishesTitle} demo={demo} onSent={() => setRefresh(value => value + 1)} />}
    {floating && ready && visible && settings.wishesEnabled !== false && <FloatingInvitationWish wishes={displayedWishes} demo={demo} anchor={iframe} accent={guestbook?.style.getPropertyValue('--guest-accent')} />}
  </>;
}
