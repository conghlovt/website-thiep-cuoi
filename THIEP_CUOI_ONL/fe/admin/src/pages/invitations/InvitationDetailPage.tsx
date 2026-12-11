import { publicInvitationUrl } from '../../utils/adminBrand';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Copy, CheckCircle2, Wrench } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { InvitationStatus } from '../../types/admin';
import {
  formatDateTime,
  formatNumber,
  formatShortDate,
  formatVnd,
  getInvitationStatusMeta,
} from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LiveInvitationStage } from '../../components/preview/LiveInvitationStage';

export function InvitationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, updateInvitation, fixAndRepublishInvitation, notify } = useAdminStore();

  const invitation = state.invitations.find((inv) => inv.id === id);
  const [slugInput, setSlugInput] = useState(invitation?.slug || '');
  const [statusInput, setStatusInput] = useState<InvitationStatus>(invitation?.status || 'DRAFT');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (invitation) {
      setSlugInput(invitation.slug);
      setStatusInput(invitation.status);
    }
  }, [invitation]);

  if (!invitation) {
    return (
      <div className="glass-panel p-8 text-center">
        <h1 className="text-xl font-bold">Không tìm thấy thiệp của khách</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
          Mã thiệp "{id}" không tồn tại.
        </p>
        <Link to="/admin/invitations" className="glass-btn-secondary mt-4 inline-flex px-4 py-2 text-sm">
          Quay về danh sách thiệp
        </Link>
      </div>
    );
  }

  const customer = state.customers.find((c) => c.id === invitation.customerId);
  const template = state.templates.find((t) => t.id === invitation.templateId);
  const order = state.orders.find((o) => o.id === invitation.orderId);

  const publicUrl = publicInvitationUrl(state.settings.general.publicDomain, invitation.slug);
  const { tone: statusTone, label: statusLabel } = getInvitationStatusMeta(invitation.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/admin/invitations"
            aria-label="Quay về danh sách"
            className="glass-btn-secondary h-9 w-9 inline-flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-[1.75rem] font-bold leading-snug break-words">
                {invitation.groomName} & {invitation.brideName}
              </h1>
              <StatusBadge label={statusLabel} tone={statusTone} />
            </div>
            <p className="mt-0.5 text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
              {invitation.id} · Cập nhật {formatDateTime(invitation.updatedAt)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            try { await navigator.clipboard.writeText(publicUrl); notify('Đã sao chép đường dẫn công khai của thiệp', 'info'); }
            catch { notify('Chưa sao chép được. Hãy sao chép đường dẫn thủ công.', 'warning'); }
          }}
          className="glass-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer"
        >
          <Copy className="h-4 w-4" />
          Sao chép link thiệp
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 glass-panel p-5 sm:p-6 space-y-6">
          {/* Publish Error Banner if applicable */}
          {invitation.publishError ? (
            <div
              className="rounded-xl p-4 space-y-3"
              style={{ backgroundColor: 'var(--lg-danger-tint)', color: 'var(--lg-ink)' }}
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: 'var(--lg-danger)' }} />
                <div>
                  <div className="font-semibold text-sm" style={{ color: 'var(--lg-danger)' }}>
                    Lỗi xuất bản ({invitation.publishError.code})
                  </div>
                  <p className="mt-1 text-sm">{invitation.publishError.message}</p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--lg-ink-secondary)' }}>
                    Đề xuất xử lý: {invitation.publishError.suggestion}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => { if (!reason.trim()) { notify('Nhập lý do hỗ trợ trước khi xuất bản lại.', 'warning'); return; } void fixAndRepublishInvitation(invitation.id, slugInput, reason); }}
                  className="glass-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Khắc phục & Xuất bản lại ngay
                </button>
              </div>
            </div>
          ) : invitation.status === 'PUBLISHED' ? (
            <div
              className="rounded-xl p-4 flex items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--lg-success-tint)' }}
            >
              <div className="flex items-center gap-2.5 text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--lg-success)' }} />
                <div>
                  <span className="font-semibold">Đường dẫn hoạt động: </span>
                  <span className="font-code text-xs">{publicUrl}</span>
                </div>
              </div>
            </div>
          ) : null}

          {/* Edit slug & status */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Đường dẫn & Trạng thái xuất bản</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field-invitationdetailpage-1" className="block text-xs font-semibold mb-1.5">Đường dẫn (Slug)</label>
                <input id="field-invitationdetailpage-1"
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  className="glass-input w-full px-3.5 py-2 text-sm font-code"
                />
              </div>
              <div>
                <label htmlFor="field-invitationdetailpage-2" className="block text-xs font-semibold mb-1.5">Trạng thái thiệp</label>
                <select id="field-invitationdetailpage-2"
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value as InvitationStatus)}
                  className="glass-input w-full px-3.5 py-2 text-sm"
                >
                  <option value="PUBLISHED">Đã xuất bản</option>
                  <option value="DRAFT">Bản nháp</option>
                  <option value="ARCHIVED">Đã lưu trữ</option>
                </select>
              </div>
            </div>
            <label className="block mt-4 text-xs font-semibold">Lý do hỗ trợ/thay đổi<input className="glass-input block w-full mt-2 px-3 py-2 text-sm" required value={reason} onChange={event => setReason(event.target.value)} maxLength={1000} /></label>
            <div className="mt-4">
              <button
                type="button"
                onClick={() =>
                  updateInvitation(invitation.id, {
                    reason,
                    slug: slugInput.trim() || invitation.slug,
                    status: statusInput,
                    publishError: statusInput === 'PUBLISHED' ? undefined : invitation.publishError,
                  })
                }
                className="glass-btn-primary px-4 py-2 text-sm cursor-pointer"
              >
                Lưu cấu hình thiệp
              </button>
            </div>
          </div>

          {/* Linked Records */}
          <div className="pt-5 border-t space-y-4" style={{ borderColor: 'var(--lg-hairline)' }}>
            <h2 className="text-lg font-semibold">Thông tin liên kết & Tương tác</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Khách hàng sở hữu
                </dt>
                <dd className="mt-1 font-semibold">
                  {customer ? (
                    <Link to={`/admin/customers/${customer.id}`} className="hover:underline" style={{ color: 'var(--lg-accent-ink)' }}>
                      {customer.fullName} · {customer.phone}
                    </Link>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Đơn hàng liên quan
                </dt>
                <dd className="mt-1 font-semibold">
                  {order ? (
                    <Link to={`/admin/orders/${order.id}`} className="font-code hover:underline" style={{ color: 'var(--lg-accent-ink)' }}>
                      {order.orderCode} ({formatVnd(order.amountVnd)})
                    </Link>
                  ) : (
                    'Dùng gói Miễn phí'
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Mẫu thiệp áp dụng
                </dt>
                <dd className="mt-1 font-semibold">
                  {template ? <Link to={`/admin/templates/${template.id}`} className="hover:underline" style={{ color: 'var(--lg-ink)' }}>
                    {template.name} ({template.code})
                  </Link> : 'Không có mẫu liên kết'}
                </dd>
              </div>

              <div>
                <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Ngày cưới & Địa điểm
                </dt>
                <dd className="mt-1 font-medium">
                  {formatShortDate(invitation.weddingDate)} · {invitation.venueName}
                </dd>
              </div>
            </dl>

            <div className="pt-3 grid grid-cols-3 gap-4 border-t tabular-nums" style={{ borderColor: 'var(--lg-hairline)' }}>
              <div>
                <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Lượt mở thiệp
                </div>
                <div className="mt-1 text-xl font-bold">{formatNumber(invitation.viewCount)}</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Xác nhận RSVP
                </div>
                <div className="mt-1 text-xl font-bold">{formatNumber(invitation.rsvpCount)}</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Lời chúc mừng
                </div>
                <div className="mt-1 text-xl font-bold">{formatNumber(invitation.wishesCount)}</div>
              </div>
            </div>
          </div>
        </section>

        <aside className="xl:col-span-5 py-2">
          <div className="mb-4 text-center">
            <h2 className="text-lg font-semibold">Xem trước thiệp khách</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--lg-ink-secondary)' }}>
              Hiển thị theo dữ liệu cặp đôi và mẫu đang chọn.
            </p>
          </div>
          {template ? <LiveInvitationStage
            template={template}
            overrideCouple={{
              groomName: invitation.groomName,
              brideName: invitation.brideName,
              weddingDate: formatShortDate(invitation.weddingDate),
              venueName: invitation.venueName,
            }}
          /> : <p className="text-sm text-center" style={{ color: 'var(--lg-ink-muted)' }}>Không có mẫu liên kết để xem trước.</p>}
        </aside>
      </div>
    </div>
  );
}
