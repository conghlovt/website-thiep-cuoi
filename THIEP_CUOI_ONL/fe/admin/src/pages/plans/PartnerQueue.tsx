import { useEffect, useState } from 'react';
import { adminAuthApi, adminRequest } from '../../features/auth/adminAuthApi';
import { formatDateTime } from '../../utils/formatters';

interface Application {
  id: string; full_name: string; program: string; contact: string; message: string; created_at: string;
}
const path = '/api/v1/admin/packages/partners';

export function PartnerQueue() {
  const [items, setItems] = useState<Application[]>([]);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  function reload() {
    setError('');
    setLoading(true);
    setRevision(v => v+1);
  }
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    adminRequest<Application[]>(path, { signal }).then(rows => {
      if (!signal.aborted) setItems(rows);
    }).catch(() => {
      if (!signal.aborted) setError('Chưa tải được đăng ký đối tác.');
    }).finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  return <section className="glass-panel p-5 space-y-4">
    <h2 className="text-xl font-semibold">Đối tác chờ duyệt</h2>
    <button className="glass-btn-secondary px-3 py-2" disabled={loading || busy} onClick={reload}>Tải lại đăng ký</button>
    {error && <p role="alert">{error}</p>}
    {loading ? <p role="status">Đang tải…</p> : !items.length && !error && <p>Không có hồ sơ chờ duyệt.</p>}
    {items.map(item => <form className="space-y-3 break-words border-t pt-4" key={item.id} onSubmit={async event => {
      event.preventDefault();
      if (busy || loading) return;
      const fields = new FormData(event.currentTarget);
      setBusy(true);
      setError('');
      try {
        const session = await adminAuthApi.session();
        await adminRequest(path + '/' + item.id, {
          method: 'PATCH', csrf: session.csrfToken,
          body: { status: fields.get('status'), reply: fields.get('reply') },
        });
        reload();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Chưa lưu được quyết định.');
      } finally { setBusy(false); }
    }}>
      <strong>{item.full_name} · {item.program === 'STUDIO' ? 'Studio cưới' : 'Tiếp thị liên kết'}</strong>
      <p>{formatDateTime(item.created_at)} · Liên hệ {item.contact}</p>
      <p>{item.message}</p>
      <label className="block">Quyết định
        <select className="glass-input block w-full p-2" name="status" required defaultValue="">
          <option value="" disabled>Chọn trạng thái</option><option value="APPROVED">Duyệt</option><option value="REJECTED">Từ chối</option>
        </select>
      </label>
      <label className="block">Phản hồi hiển thị cho đối tác
        <textarea className="glass-input block w-full p-2" required name="reply" maxLength={500}/>
      </label>
      <button className="glass-btn-primary px-3 py-2" disabled={busy || loading}>Lưu quyết định</button>
    </form>)}
  </section>;
}
