import { PublicContacts } from '../../components/common/ContactLinks';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Share2 } from 'lucide-react';
import { requestApi } from '../../services/apiClient';

const programs = [
  { code: 'STUDIO', title: 'Studio cưới', description: 'Dành cho studio và đơn vị tổ chức cưới muốn cung cấp thiệp online cho khách hàng.', icon: Camera },
  { code: 'AFFILIATE', title: 'Tiếp thị liên kết', description: 'Dành cho người sáng tạo nội dung và cộng tác viên giới thiệu Lovea đến các cặp đôi.', icon: Share2 },
];
const labels = { PENDING: 'Chờ xét duyệt', APPROVED: 'Đã được duyệt', REJECTED: 'Chưa được duyệt' };
interface Application { program: string; status: keyof typeof labels; reply?: string; contact: string }
const path = '/api/v1/account/partners';

export function DashboardPartners({ email }: { email: string }) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  function reload() {
    setError('');
    setLoading(true);
    setRevision(v => v+1);
  }
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    requestApi<Application[]>(path, { signal }).then(items => {
      if (!signal.aborted) setApplications(items);
    }).catch(() => {
      if (!signal.aborted) setError('Chưa tải được hồ sơ đối tác.');
    }).finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  return <div className="partner-space">
    {notice && <p role="status">{notice}</p>}
    {loading && <p role="status">Đang tải hồ sơ…</p>}
    {error && !selected && <p role="alert">{error} <button className="underline" onClick={reload}>Tải lại</button></p>}
    {programs.map(({code, title, description, icon: Icon}) => {
      const item = applications.find(a => a.program === code);
      return <section key={code} className="dash-panel">
        <Icon size={26} aria-hidden="true"/>
        <h2>{title}</h2><p>{description}</p>
        {item && <><strong>{labels[item.status]}</strong><p>{item.contact}</p>{item.reply && <p>Lovea phản hồi · {item.reply}</p>}</>}
        {!loading && (!error || selected === code) && (!item || item.status === 'REJECTED') &&
          <button className="dash-button" disabled={busy} aria-expanded={selected === code}
            onClick={() => {setSelected(selected === code ? '' : code); setNotice(''); setError('');}}>
            {selected === code ? 'Đóng biểu mẫu' : item ? 'Đăng ký lại' : 'Đăng ký ' + title}
          </button>}
      </section>;
    })}
    {selected && <form className="dash-panel" key={selected} onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      const fields = new FormData(event.currentTarget);
      setBusy(true);
      setError('');
      try {
        await requestApi(path, { method: 'POST', body: JSON.stringify({
          program: selected, contact: fields.get('contact'), message: fields.get('message'), consent: fields.has('consent'),
        }) });
        setSelected('');
        setNotice('Đã gửi đăng ký. Bạn có thể theo dõi phản hồi tại đây.');
        reload();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Chưa gửi được đăng ký.');
      } finally { setBusy(false); }
    }}>
      {error && <p role="alert">{error}</p>}
      <h2>Đăng ký {programs.find(p => p.code === selected)?.title}</h2>
      <label>Email, điện thoại hoặc Zalo<input autoFocus required name="contact" defaultValue={email} minLength={5} maxLength={160}/></label>
      <label>Giới thiệu về bạn và nhu cầu hợp tác<textarea name="message" rows={3} required maxLength={1000}/></label>
      <label><input type="checkbox" required name="consent"/> Tôi đồng ý để Lovea liên hệ với tôi về chương trình này.</label>
      <button className="dash-button" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi đăng ký'}</button>
    </form>}
    <section className="dash-panel">
      <h2>Liên hệ hợp tác</h2>
      <p>Bạn có thể đăng ký cả hai chương trình. Lovea sẽ liên hệ để trao đổi điều kiện và quyền lợi trước khi hợp tác.</p>
      <PublicContacts />
      <Link className="underline" to="/ho-tro">Liên hệ Lovea</Link>
      <button className="underline" disabled={busy || loading} onClick={reload}>Cập nhật trạng thái</button>
    </section>
  </div>;
}
