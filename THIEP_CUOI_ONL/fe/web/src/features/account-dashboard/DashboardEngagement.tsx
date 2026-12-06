import { useState } from 'react';
import { MessageCircle, UsersRound } from 'lucide-react';
import type { DashboardResponse } from './useDashboardData';

interface Props {
  view: 'wishes' | 'rsvp';
  responses: DashboardResponse[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function responseDate(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? dateFormatter.format(date)
    : 'Chưa có ngày gửi';
}

const attendeeCount = (response: DashboardResponse) => response.attendanceStatus === 'ATTENDING' && Number.isFinite(response.attendeeCount)
  ? Math.max(0, response.attendeeCount) : 0;

export function DashboardEngagement({ view, responses, loading, error, onRetry }: Props) {
  const [invitation, setInvitation] = useState('all');
  const [attendance, setAttendance] = useState('all');
  const [display, setDisplay] = useState({ scope: '', limit: 20 });
  const wishes = view === 'wishes';
  const available = wishes ? responses.filter(item => item.wishMessage?.trim()) : responses.filter(item => item.responseKind !== 'WISH' && item.attendanceStatus !== 'NONE');
  const invitations = [...new Map(available.map(item => [item.invitationId, item.invitationTitle])).entries()];
  const filtered = available.filter(item => (invitation === 'all' || item.invitationId === invitation)
    && (attendance === 'all' || item.attendanceStatus === attendance));
  const scope = `${view}:${invitation}:${attendance}`;
  const limit = display.scope === scope ? display.limit : 20;
  const visible = filtered.slice(0, limit);
  const hasFilter = invitation !== 'all' || attendance !== 'all';
  const attending = filtered.filter(item => item.attendanceStatus === 'ATTENDING');
  const people = attending.reduce((sum, item) => sum + attendeeCount(item), 0);

  return <section className="dash-panel" aria-busy={loading} aria-labelledby="dash-engagement-title">
    <div className="dash-panel-heading">
      <div><h2 id="dash-engagement-title">{wishes ? 'Lời chúc từ người thương' : 'Phản hồi tham dự'}</h2><p className="dash-subtle">{wishes ? 'Những lời nhắn được gửi đến thiệp của bạn.' : 'Theo dõi xác nhận và chuẩn bị chu đáo cho khách mời.'}</p></div>
      {wishes ? <MessageCircle size={22} aria-hidden="true" /> : <UsersRound size={22} aria-hidden="true" />}
    </div>

    <div className="dash-section-grid">
      <label className="dash-field">Thiệp cưới<select value={invitation} onChange={event => setInvitation(event.target.value)} disabled={loading}>
        <option value="all">Tất cả thiệp</option>
        {invitations.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select></label>
      <label className="dash-field">Xác nhận tham dự<select value={attendance} onChange={event => setAttendance(event.target.value)} disabled={loading}>
        <option value="all">Tất cả phản hồi</option><option value="ATTENDING">Sẽ tham dự</option><option value="DECLINED">Không tham dự</option>
      </select></label>
    </div>

    {error && <div className="dash-empty" role="alert"><p>{error}</p><button type="button" className="dash-button dash-button-secondary" onClick={onRetry} disabled={loading}>Thử tải lại</button></div>}
    {loading ? <div className="dash-empty" role="status">Đang tải {wishes ? 'lời chúc' : 'phản hồi tham dự'}…</div> : <>
      {!wishes && filtered.length > 0 && <dl className="dash-stats-grid">
        <div><dt className="dash-subtle">Phản hồi{error ? ' đã tải' : ''}</dt><dd><strong>{filtered.length.toLocaleString('vi-VN')}</strong></dd></div>
        <div><dt className="dash-subtle">Số người đăng ký tham dự</dt><dd><strong>{people.toLocaleString('vi-VN')}</strong></dd></div>
        <div><dt className="dash-subtle">Không tham dự</dt><dd><strong>{filtered.filter(item => item.attendanceStatus === 'DECLINED').length.toLocaleString('vi-VN')}</strong></dd></div>
      </dl>}

      {visible.length === 0 ? !error && <div className="dash-empty">
        <h3>{hasFilter ? 'Chưa có kết quả phù hợp' : wishes ? 'Chưa có lời chúc' : 'Chưa có phản hồi tham dự'}</h3>
        <p>{hasFilter ? 'Thử chọn thiệp hoặc trạng thái khác.' : 'Chia sẻ thiệp đã xuất bản để người thân gửi lời chúc và xác nhận tham dự.'}</p>
        {hasFilter && <button type="button" className="dash-button dash-button-secondary" onClick={() => { setInvitation('all'); setAttendance('all'); }}>Xóa bộ lọc</button>}
      </div> : wishes ? <ul className="dash-rows">
        {visible.map(item => <li key={`${item.invitationId}:${item.id}`}>
          <article>
            <div className="dash-panel-heading"><strong>{item.respondentName || 'Khách mời'}</strong><time className="dash-subtle" dateTime={Number.isFinite(Date.parse(item.createdAt)) ? item.createdAt : undefined}>{responseDate(item.createdAt)}</time></div>
            <p>{item.wishMessage}</p><p className="dash-subtle">{item.invitationTitle}</p>
          </article>
        </li>)}
      </ul> : <div className="dash-table-scroll" role="region" aria-label="Danh sách phản hồi tham dự" tabIndex={0}>
        <table className="dash-table">
          <caption className="dash-subtle">{filtered.length.toLocaleString('vi-VN')} phản hồi{error ? ' đã tải' : ''}</caption>
          <thead><tr><th scope="col">Khách mời</th><th scope="col">Thiệp cưới</th><th scope="col">Xác nhận</th><th scope="col">Số người</th><th scope="col">Ghi chú</th><th scope="col">Gửi lúc</th></tr></thead>
          <tbody>{visible.map(item => <tr key={`${item.invitationId}:${item.id}`}>
            <th scope="row">{item.respondentName || 'Khách mời'}</th><td>{item.invitationTitle}</td>
            <td><span className="dash-status" data-status={item.attendanceStatus}>{item.attendanceStatus === 'ATTENDING' ? 'Sẽ tham dự' : 'Không tham dự'}</span></td>
            <td>{attendeeCount(item).toLocaleString('vi-VN')}</td>
            <td>{item.needsShuttle && <p>Cần xe đưa đón</p>}{item.dietaryNote && <p>Ăn uống: {item.dietaryNote}</p>}{item.songRequest && <p>Bài hát: {item.songRequest}</p>}{!item.needsShuttle && !item.dietaryNote && !item.songRequest && '—'}</td>
            <td><time dateTime={Number.isFinite(Date.parse(item.createdAt)) ? item.createdAt : undefined}>{responseDate(item.createdAt)}</time></td>
          </tr>)}</tbody>
        </table>
      </div>}
      {visible.length > 0 && <div className="dash-panel-heading"><p className="dash-subtle">Đang hiển thị {visible.length.toLocaleString('vi-VN')}/{filtered.length.toLocaleString('vi-VN')} {wishes ? 'lời chúc' : 'phản hồi'}</p>{visible.length < filtered.length && <button type="button" className="dash-button dash-button-secondary" onClick={() => setDisplay({ scope, limit: limit + 20 })}>Xem thêm</button>}</div>}
    </>}
  </section>;
}
