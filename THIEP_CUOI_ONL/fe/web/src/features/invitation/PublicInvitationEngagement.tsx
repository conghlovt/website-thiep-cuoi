import { useEffect, useRef, useState, type RefObject } from 'react';
import { Check, MessageCircle, Share2, Users, X } from 'lucide-react';
import { ModalSurface } from '../../components/common/ModalSurface';
import { rsvpService, type PublicWishItem } from '../../services/rsvpService';
import type { CineLovePageSettings } from '../cinelove-editor/cineLoveTypes';
import { visibleWeddingEvents } from '../cinelove-editor/editorEvents';
import { waitForSourceOpeningComplete } from './sourceOpening';
import { stopMotionDemo } from './templateDomSync';
import { installPublishedEngagement } from './publishedEngagement';
import './public-engagement.css';

export function PublicInvitationEngagement({ settings, invitationId, guestToken, recipient, iframe, ready, demo = false }: {
  settings: CineLovePageSettings; invitationId?: string; guestToken?: string; recipient?: string;
  iframe: RefObject<HTMLIFrameElement | null>; ready: boolean; demo?: boolean;
}) {
  const [mode, setMode] = useState<'rsvp' | 'wish' | null>(null), [visible, setVisible] = useState(false);
  const [name, setName] = useState(''), [attendance, setAttendance] = useState('ATTENDING'), [count, setCount] = useState('1');
  const [eventId, setEventId] = useState(''), [message, setMessage] = useState(''), [note, setNote] = useState('');
  const [pending, setPending] = useState(false), [result, setResult] = useState(''), [error, setError] = useState('');
  const [wishes, setWishes] = useState<PublicWishItem[]>([]), [wishError, setWishError] = useState(''), [refresh, setRefresh] = useState(0), [wishLimit, setWishLimit] = useState(10);
  const request = useRef<AbortController | null>(null);
  const events = visibleWeddingEvents(settings.sharedData);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const doc = iframe.current?.contentDocument;
    if (!ready || !doc) return;
    const release = waitForSourceOpeningComplete(doc, () => setVisible(true));
    const cleanup = !demo && invitationId ? installPublishedEngagement(doc, invitationId, guestToken, settings, (value, message, wishOnly) => {
      stopMotionDemo(doc); setName(value || recipient || ''); setMessage(message || ''); setMode(wishOnly ? 'wish' : 'rsvp'); setResult(''); setError('');
    }) : () => {};
    return () => { release(); cleanup(); };
  }, [ready, iframe, invitationId, guestToken, demo, recipient, settings]);
  useEffect(() => {
    if (mode !== 'wish' || demo || !invitationId || settings.wishesEnabled === false) return;
    const controller = new AbortController();
    rsvpService.getPublicWishes(invitationId, controller.signal).then(items => { if (!controller.signal.aborted) { setWishes(items); setWishError(''); } }).catch(reason => { if (!controller.signal.aborted) setWishError(reason instanceof Error ? reason.message : 'Chưa tải được lời chúc.'); });
    return () => controller.abort();
  }, [mode, demo, invitationId, settings.wishesEnabled, refresh]);
  const open = (next: 'rsvp' | 'wish') => {
    const doc = iframe.current?.contentDocument; if (doc) stopMotionDemo(doc);
    setName(recipient || ''); setMode(next); setResult(''); setError(''); setMessage(''); setNote('');
    setEventId(events.some(event => event.id === settings.sharedData?.activeEventId) ? settings.sharedData!.activeEventId : '');
  };
  const close = () => { request.current?.abort(); setMode(null); setPending(false); };
  return <>
    {ready && visible && settings.showBottomToolbar !== false && <nav className="lovea-guest-tools" aria-label="Phản hồi thiệp cưới">
      {settings.rsvpEnabled !== false && <button type="button" onClick={() => open('rsvp')}><Users size={17} />Xác nhận</button>}
      {settings.wishesEnabled !== false && <button type="button" onClick={() => open('wish')}><MessageCircle size={17} />Lời chúc</button>}
      <button type="button" onClick={async () => { if (demo) { setResult('Xuất bản thiệp để có link chính thức gửi khách mời.'); return; } try { if (navigator.share) await navigator.share({ title: settings.pageName, url: window.location.href }); else { await navigator.clipboard.writeText(window.location.href); setResult('Đã sao chép link thiệp.'); } } catch { setResult('Chưa chia sẻ được. Bạn có thể sao chép địa chỉ trên trình duyệt.'); } }}><Share2 size={17} />Chia sẻ</button>
    </nav>}
    {result && !mode && <p className="lovea-guest-toast" role="status">{result}</p>}
    {mode && <ModalSurface name={mode === 'rsvp' ? 'Xác nhận tham dự' : settings.wishesTitle || 'Lời chúc đến hai bạn'} onDismiss={close} className="lovea-guest-dialog">
      <section><div className="lovea-guest-heading"><h2>{mode === 'rsvp' ? 'Xác nhận tham dự' : settings.wishesTitle || 'Lời chúc đến hai bạn'}</h2><button type="button" aria-label="Đóng phản hồi" onClick={close}><X size={21} /></button></div>
        {demo && <p className="lovea-guest-hint">Bản xem thử. Phản hồi không được lưu vào danh sách khách thật.</p>}
        {result ? <p className="lovea-guest-success" role="status"><Check size={20} />{result}</p> : <form onSubmit={async event => {
          event.preventDefault(); if (pending) return; setError('');
          if (demo) { setResult('Bạn đã thử gửi phản hồi. Không có dữ liệu thật được tạo.'); return; }
          if (!invitationId) { setError('Chưa tải được đúng thiệp. Vui lòng mở lại đường dẫn.'); return; }
          const controller = new AbortController(); request.current = controller; setPending(true);
          try {
            const response = await rsvpService.submitRsvp({ invitationId, guestToken, respondentName: name.trim(), attendanceStatus: mode === 'wish' ? 'NONE' : attendance === 'ATTENDING' ? 'ATTENDING' : 'DECLINED', attendeeCount: mode === 'wish' || attendance === 'DECLINED' ? 0 : Number(count), eventId: mode === 'rsvp' && events.some(item => item.id === eventId) ? eventId : undefined, wishOnly: mode === 'wish', wishMessage: message.trim() || undefined, dietaryNote: note.trim() || undefined }, controller.signal);
            if (!controller.signal.aborted) { setResult(response.wishStatus === 'PENDING' && message.trim() ? 'Đã gửi. Lời chúc sẽ hiển thị sau khi được duyệt.' : 'Đã gửi đến cô dâu và chú rể. Cảm ơn bạn!'); setRefresh(value => value + 1); }
          } catch (reason) { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Chưa gửi được. Vui lòng thử lại.'); }
          finally { if (!controller.signal.aborted) setPending(false); }
        }}>
          <label>Họ và tên<input name="respondentName" required maxLength={150} autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></label>
          {mode === 'rsvp' && <><fieldset><legend>Bạn có thể tham dự chứ?</legend><label><input type="radio" name="attendance" checked={attendance === 'ATTENDING'} onChange={() => setAttendance('ATTENDING')} />Tôi sẽ tham dự</label><label><input type="radio" name="attendance" checked={attendance === 'DECLINED'} onChange={() => setAttendance('DECLINED')} />Rất tiếc, tôi không thể đến</label></fieldset>
            {attendance === 'ATTENDING' && <label>Số người tham dự<select name="attendeeCount" value={count} onChange={event => setCount(event.target.value)}>{Array.from({ length: 10 }, (_, index) => <option key={index} value={index + 1}>{index + 1} người</option>)}</select></label>}
            {!!events.length && <label>Sự kiện<select name="eventId" value={eventId} onChange={event => setEventId(event.target.value)}><option value="">Không chọn sự kiện riêng</option>{events.map(item => <option key={item.id} value={item.id}>{item.title} · {item.date}</option>)}</select></label>}
            <label>Lời nhắn cho hai bạn<textarea name="dietaryNote" maxLength={255} value={note} onChange={event => setNote(event.target.value)} /></label>
            {settings.rsvpDeadline && <p className="lovea-guest-hint">Hạn xác nhận: {settings.rsvpDeadline}</p>}
          </>}
          {settings.wishesEnabled !== false && <label>{mode === 'wish' ? 'Lời chúc của bạn' : 'Gửi thêm lời chúc (không bắt buộc)'}<textarea name="wishMessage" required={mode === 'wish'} maxLength={1000} value={message} onChange={event => setMessage(event.target.value)} /></label>}
          {error && <p role="alert" className="lovea-guest-error">{error}</p>}
          <button className="lovea-guest-submit" type="submit" disabled={pending}>{pending ? 'Đang gửi…' : mode === 'wish' ? 'Gửi lời chúc' : 'Gửi xác nhận'}</button>
        </form>}
        {mode === 'wish' && !demo && <div className="lovea-public-wishes"><h3>Lời chúc từ người thương</h3>{wishError ? <p role="alert">{wishError}<button type="button" onClick={() => setRefresh(value => value + 1)}>Thử tải lại</button></p> : !wishes.length ? <p>Chưa có lời chúc được hiển thị.</p> : <ul>{wishes.slice(0, wishLimit).map(wish => <li key={wish.id}><strong>{wish.respondentName}</strong><p>{wish.wishMessage}</p></li>)}</ul>}{wishes.length > wishLimit && <button type="button" onClick={() => setWishLimit(value => value + 10)}>Xem thêm lời chúc</button>}</div>}
      </section>
    </ModalSurface>}
  </>;
}
