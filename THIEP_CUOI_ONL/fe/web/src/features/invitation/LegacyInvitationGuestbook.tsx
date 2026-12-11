import { useEffect, useState } from 'react';
import { InvitationGuestbook, FloatingInvitationWish } from './InvitationGuestbook';
import { rsvpService, type PublicWishItem } from '../../services/rsvpService';
import './invitation-guestbook.css';
import './public-engagement.css';

export function LegacyInvitationGuestbook({ invitationId, guestToken, recipient }: { invitationId?: string; guestToken?: string; recipient?: string }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null), [wishes, setWishes] = useState<PublicWishItem[]>([]);
  const [error, setError] = useState(''), [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!invitationId) return;
    const controller = new AbortController();
    const load = () => rsvpService.getPublicWishes(invitationId, controller.signal).then(items => { if (!controller.signal.aborted) { setWishes(items); setError(''); } }).catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Chưa tải được lời chúc.'); });
    void load(); const timer = window.setInterval(() => { if (!document.hidden) void load(); }, 30000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [invitationId, revision]);
  return <><div ref={setHost} data-lovea-guestbook="true" style={{ '--guest-accent': 'var(--cl-wine, #800018)' } as React.CSSProperties} />
    {host && <InvitationGuestbook host={host} wishes={wishes} loadError={error} retry={() => setRevision(value => value + 1)} invitationId={invitationId} guestToken={guestToken} recipient={recipient} demo={!invitationId} onSent={() => setRevision(value => value + 1)} />}
    <FloatingInvitationWish wishes={wishes} demo={!invitationId} />
  </>;
}
