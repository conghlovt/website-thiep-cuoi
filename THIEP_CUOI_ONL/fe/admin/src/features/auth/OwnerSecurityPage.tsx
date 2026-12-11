import { useEffect, useState, type ReactNode } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { adminAuthApi, type OwnerSessionDevice } from './adminAuthApi';
import { OwnerAccountControls } from './OwnerAccountControls';
function ErrorText({ text }: { text: string }) { return text ? <p className="owner-error" role="alert">{text}</p> : null; }
function formattedDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Chưa xác định' : date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }); }
export function OwnerSecurityPage({ navigation }: { navigation?: ReactNode }) {
  const auth = useAdminAuth();
  const [sessions, setSessions] = useState<OwnerSessionDevice[] | null>(null), [error, setError] = useState(''), [message, setMessage] = useState(''), [retry, setRetry] = useState(0);
  const [pending, setPending] = useState(false), [confirm, setConfirm] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController(); setError('');
    adminAuthApi.sessions(controller.signal).then(value => { if (!controller.signal.aborted) setSessions(value); }).catch(async failure => { if (!controller.signal.aborted) { setError(failure instanceof Error ? failure.message : 'Chưa tải được danh sách phiên.'); await auth.handleFailure(failure); } });
    return () => controller.abort();
  }, [retry, auth.handleFailure]);
  async function revoke(id: string) {
    setPending(true); setError(''); setMessage('');
    try {
      if (id === 'all') await auth.signOut(true);
      else { await adminAuthApi.revoke(id, auth.session.csrfToken); const current = sessions?.some(item => item.id === id && item.current); if (current) await auth.refresh(); else { setRetry(value => value + 1); setMessage('Đã thu hồi phiên đăng nhập.'); } }
      setConfirm(null);
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Chưa thu hồi được phiên.'); await auth.handleFailure(failure); }
    finally { setPending(false); }
  }
  return <div className="owner-runtime-security"><header className="flex flex-wrap items-end justify-between gap-4"><div><h1>Bảo mật tài khoản</h1><p className="owner-intro">Xác thực hai bước đang được sử dụng cho phiên quản trị. Các phiên bị thu hồi sẽ mất quyền ở yêu cầu tiếp theo.</p></div>{navigation}</header><OwnerAccountControls />
    {message && <p className="owner-notice" role="status">{message}</p>}
    <ErrorText text={error} />{error && <button className="glass-btn-secondary owner-button" onClick={() => setRetry(value => value + 1)} disabled={pending}>Tải lại danh sách</button>}
    {sessions === null && !error ? <p role="status">Đang tải phiên đăng nhập…</p> : sessions?.length === 0 ? <p>Không có phiên đang hoạt động.</p> : <ul className="owner-session-list glass-panel">{sessions?.map(item => <li key={item.id}>
      <div><h2>{item.current ? 'Phiên hiện tại' : 'Phiên đăng nhập khác'}</h2><dl><div><dt>Đăng nhập</dt><dd>{formattedDate(item.createdAt)}</dd></div><div><dt>Hoạt động gần nhất</dt><dd>{formattedDate(item.lastSeenAt)}</dd></div><div><dt>Hết hạn</dt><dd>{formattedDate(item.expiresAt)}</dd></div></dl></div>
      <button className="glass-btn-secondary owner-button" type="button" disabled={pending} onClick={() => setConfirm(item.id)}>{item.current ? 'Đăng xuất phiên này' : 'Thu hồi phiên'}</button>
      {confirm === item.id && <div className="owner-confirm"><p>{item.current ? 'Đăng xuất khỏi trình duyệt này?' : 'Thu hồi quyền truy cập của phiên này?'}</p><div className="owner-action-row"><button className="glass-btn-primary owner-button" disabled={pending} onClick={() => { void revoke(item.id); }}>{pending ? 'Đang xử lý…' : 'Xác nhận thu hồi'}</button><button className="glass-btn-secondary owner-button" disabled={pending} onClick={() => setConfirm(null)}>Giữ phiên</button></div></div>}
    </li>)}</ul>}
    <section className="owner-all-sessions glass-panel"><h2>Đăng xuất mọi thiết bị</h2><p>Thao tác này kết thúc toàn bộ phiên quản trị, kể cả trình duyệt đang dùng.</p><button className="glass-btn-secondary owner-button" disabled={pending} onClick={() => setConfirm('all')}>Đăng xuất mọi thiết bị</button>{confirm === 'all' && <div className="owner-confirm"><p>Bạn sẽ cần đăng nhập và xác thực hai bước lại.</p><div className="owner-action-row"><button className="glass-btn-primary owner-button" disabled={pending} onClick={() => { void revoke('all'); }}>{pending ? 'Đang đăng xuất…' : 'Xác nhận đăng xuất tất cả'}</button><button className="glass-btn-secondary owner-button" disabled={pending} onClick={() => setConfirm(null)}>Giữ các phiên</button></div></div>}</section>
  </div>;
}

