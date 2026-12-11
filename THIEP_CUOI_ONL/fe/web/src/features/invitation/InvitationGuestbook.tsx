import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { BookHeart, Send, X } from 'lucide-react';
import { rsvpService, type PublicWishItem } from '../../services/rsvpService';

export function InvitationGuestbook({ host, wishes, loading, loadError, retry, invitationId, guestToken, recipient, title, demo, onSent }: {
  host: HTMLElement; wishes: PublicWishItem[]; loadError: string; retry: () => void;
  loading?: boolean;
  invitationId?: string; guestToken?: string; recipient?: string; title?: string; demo: boolean; onSent: () => void;
}) {
  const [name, setName] = useState(recipient || ''), [message, setMessage] = useState('');
  const [pending, setPending] = useState(false), [error, setError] = useState(''), [result, setResult] = useState('');
  const [limit, setLimit] = useState(30);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  return createPortal(<div className="invitation-guestbook">
    <header><BookHeart size={34} aria-hidden="true" /><h2>{title || 'Sổ Lưu Bút'}</h2><p>Cảm ơn bạn đã gửi những lời chúc tốt đẹp đến ngày vui của hai chúng mình.</p>{demo && <p className="guestbook-demo">Bản xem thử · Lời chúc minh họa, phản hồi không được lưu.</p>}</header>
    <div className="guestbook-columns"><form data-lovea-guestbook-form onSubmit={async event => {
      event.preventDefault(); if (job.current) return; setError(''); setResult('');
      if (!name.trim() || !message.trim()) { setError('Nhập tên và lời chúc của bạn.'); return; }
      if (demo) { setResult('Đã thử gửi lời chúc. Không có dữ liệu thật được tạo.'); return; }
      if (!invitationId) { setError('Chưa tải được thiệp. Vui lòng mở lại đường dẫn.'); return; }
      const controller = new AbortController(); job.current = controller; setPending(true);
      try {
        const response = await rsvpService.submitRsvp({ invitationId, guestToken, respondentName: name.trim(), wishMessage: message.trim(), wishOnly: true, attendanceStatus: 'NONE', attendeeCount: 0 }, controller.signal);
        if (!controller.signal.aborted) { setResult(response.wishStatus === 'PENDING' ? 'Đã gửi lời chúc. Nội dung sẽ hiển thị sau khi được duyệt.' : 'Đã gửi lời chúc đến hai bạn. Cảm ơn bạn!'); setMessage(''); onSent(); }
      } catch (reason) { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Chưa gửi được. Vui lòng thử lại.'); }
      finally { if (!controller.signal.aborted) { job.current = null; setPending(false); } }
    }}>
      <label>Tên của bạn <span aria-hidden="true">*</span><input name="guestbookName" required maxLength={150} autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></label>
      <label>Lời chúc của bạn <span aria-hidden="true">*</span><textarea name="guestbookMessage" required maxLength={1000} rows={6} value={message} onChange={event => setMessage(event.target.value)} /></label>
      {error && <p className="guestbook-error" role="alert">{error}</p>}{result && <p role="status">{result}</p>}
      <button type="submit" disabled={pending}><Send size={18} aria-hidden="true" />{pending ? 'Đang gửi…' : 'Gửi lời chúc'}</button>
    </form><div className="guestbook-messages" role="region" aria-label="Lời chúc từ người thương" tabIndex={0}>
      {loadError ? <p role="alert">{loadError}<button type="button" onClick={retry}>Thử tải lại</button></p> : !wishes.length ? <p className="guestbook-empty" role={loading ? 'status' : undefined}>{loading ? 'Đang tải lời chúc…' : 'Hãy để lại lời chúc đầu tiên cho hai chúng mình.'}</p> : <ul>{wishes.slice(0, limit).map(wish => <li key={wish.id}><strong>{wish.respondentName}</strong><p>{wish.wishMessage}</p></li>)}</ul>}
      {wishes.length > limit && <button type="button" onClick={() => setLimit(value => value + 30)}>Xem thêm lời chúc</button>}
    </div></div>
  </div>, host);
}

export function FloatingInvitationWish({ wishes, demo = false, accent, anchor }: { wishes: PublicWishItem[]; demo?: boolean; accent?: string; anchor?: RefObject<HTMLIFrameElement | null> }) {
  const [index, setIndex] = useState(0), [dismissed, setDismissed] = useState(false);
  const [anchorTop, setAnchorTop] = useState(() => (anchor?.current?.getBoundingClientRect().top || 0) + 12);
  useEffect(() => {
    const frame = anchor?.current; if (!frame) return;
    const measure = () => setAnchorTop(frame.getBoundingClientRect().top + 12);
    const observer = new ResizeObserver(measure); observer.observe(frame);
    window.addEventListener('resize', measure);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, [anchor]);
  useEffect(() => {
    if (dismissed || wishes.length < 2) return;
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') setIndex(value => value + 1); }, 7000);
    return () => window.clearInterval(timer);
  }, [dismissed, wishes.length]);
  const wish = wishes[index % wishes.length];
  if (dismissed || !wish) return null;
  return <aside className="lovea-floating-wish" style={{ '--guest-accent': accent || '#790c24', '--guest-anchor-top': `${anchorTop}px` } as CSSProperties} aria-label={demo ? 'Lời chúc minh họa' : 'Lời chúc từ khách mời'}>
    <BookHeart size={22} aria-hidden="true" /><div><strong>{wish.respondentName}{demo && <small> · Minh họa</small>}</strong><p>{wish.wishMessage}</p></div>
    <button type="button" aria-label="Ẩn lời chúc nổi" onClick={() => setDismissed(true)}><X size={18} /></button>
  </aside>;
}
