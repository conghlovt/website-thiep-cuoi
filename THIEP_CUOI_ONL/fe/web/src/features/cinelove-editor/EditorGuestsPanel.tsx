import { useEffect, useRef, useState } from 'react';
import { Copy, Plus, Trash2, Users } from 'lucide-react';
import { guestService, invitationGuestUrl, type InvitationGuest } from '../../services/guestService';
import type { CineLovePageRecord } from './cineLoveTypes';

export function EditorGuestsPanel({ page, onSave }: { page: CineLovePageRecord; onSave: () => void }) {
  const [guests, setGuests] = useState<InvitationGuest[]>([]);
  const [name, setName] = useState(''), [salutation, setSalutation] = useState('Bạn'), [group, setGroup] = useState('');
  const [error, setError] = useState(''), [notice, setNotice] = useState(''), [pending, setPending] = useState(false), [retry, setRetry] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const scope = `${page.ownerId}:${page.backendId}`;
  const scopeRef = useRef(scope);
  useEffect(() => { scopeRef.current = scope; return () => { scopeRef.current = ''; }; }, [scope]);
  useEffect(() => {
    if (!page.backendId) return;
    const controller = new AbortController();
    guestService.list(page.backendId, controller.signal).then(setGuests).catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'Chưa tải được khách mời.'); });
    return () => controller.abort();
  }, [page.backendId, retry]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (!page.backendId || pending || !name.trim()) return;
    const requestScope = scope; setPending(true); setError('');
    try {
      const guest = await guestService.create(page.backendId, { guestName: name.trim(), salutation: salutation.trim(), groupName: group.trim() });
      if (scopeRef.current !== requestScope) return;
      setGuests(current => [...current, guest]); setName(''); setNotice('Đã tạo link riêng. Không tạo thêm bản sao thiệp.');
    } catch (error) { if (scopeRef.current === requestScope) setError(error instanceof Error ? error.message : 'Chưa thêm được khách mời.'); }
    finally { if (scopeRef.current === requestScope) setPending(false); }
  };
  const remove = async (id: string) => {
    if (!page.backendId || pending) return;
    const requestScope = scope; setPending(true); setError('');
    try { await guestService.remove(page.backendId, id); if (scopeRef.current === requestScope) { setGuests(current => current.filter(guest => guest.id !== id)); setConfirmDelete(null); setNotice('Đã xóa khách mời và thu hồi link riêng.'); } }
    catch (error) { if (scopeRef.current === requestScope) setError(error instanceof Error ? error.message : 'Chưa xóa được khách mời.'); }
    finally { if (scopeRef.current === requestScope) setPending(false); }
  };
  return <section className="editor-guided-panel editor-guests-panel"><h2>Khách mời</h2><p>Mỗi khách có link riêng dùng chung thiệp. Link chỉ chứa mã ngẫu nhiên; tên được lấy từ máy chủ.</p>
    {!page.backendId ? <><p>Lưu bản nháp vào tài khoản trước để quản lý khách mời.</p><button type="button" onClick={onSave}>Lưu vào tài khoản</button></> : <>
      <form onSubmit={event => { void submit(event); }}>
        <label>Tên khách mời<input required maxLength={150} value={name} onChange={event => setName(event.target.value)} /></label>
        <label>Xưng hô<input maxLength={80} value={salutation} onChange={event => setSalutation(event.target.value)} /></label>
        <label>Nhóm khách<input maxLength={100} value={group} onChange={event => setGroup(event.target.value)} placeholder="Gia đình, bạn bè…" /></label>
        <button type="submit" disabled={pending || !name.trim()}><Plus size={17} />{pending ? 'Đang xử lý…' : 'Thêm khách mời'}</button>
      </form>
      {page.settings.status !== 'published' && <p>Khách mở được link sau khi bạn xuất bản thiệp.</p>}
      {!guests.length && <p><Users size={18} /> Chưa có khách mời. Thêm người đầu tiên ở trên.</p>}
      <ul>{guests.map(guest => <li key={guest.id}><div><strong>{guest.salutation} {guest.guestName}</strong><span>{guest.groupName || 'Chưa phân nhóm'}</span></div>
        <div className="editor-guest-actions"><button type="button" aria-label={`Sao chép link của ${guest.guestName}`} onClick={() => { void navigator.clipboard.writeText(invitationGuestUrl(page.settings.customSlug, guest.inviteToken)).then(() => setNotice('Đã sao chép link khách mời.')).catch(() => setError('Trình duyệt chưa cho phép sao chép. Hãy thử trên localhost hoặc HTTPS.')); }}><Copy size={17} /></button><button type="button" disabled={pending} aria-label={`Xóa khách ${guest.guestName}`} onClick={() => setConfirmDelete(guest.id)}><Trash2 size={17} /></button></div>
        {confirmDelete === guest.id && <div className="editor-guest-confirm"><p>Xóa khách này và thu hồi link đã gửi?</p><button type="button" disabled={pending} onClick={() => { void remove(guest.id); }}>Xóa & thu hồi link</button><button type="button" onClick={() => setConfirmDelete(null)}>Giữ lại</button></div>}
      </li>)}</ul>
    </>}
    {error && <p role="alert" className="editor-media-error">{error}<button type="button" onClick={() => { setError(''); setRetry(value => value + 1); }}>Thử lại</button></p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
