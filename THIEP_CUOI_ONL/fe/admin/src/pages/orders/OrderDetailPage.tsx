import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatDateTime, formatVnd, getOrderStatusMeta } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmInline } from '../../components/ui/ConfirmInline';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, confirmOrderPayment, refundOrder, cancelOrder } = useAdminStore();

  const order = state.orders.find((o) => o.id === id);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState(order ? String(order.amountVnd) : '0');
  const [refundReason, setRefundReason] = useState(order?.refundReason || '');
  const [refundError, setRefundError] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (order) {
      setRefundAmount(String(order.amountVnd));
      setRefundReason(order.refundReason || '');
      setRefundError('');
    }
  }, [order]);

  if (!order) {
    return (
      <div className="glass-panel p-8 text-center">
        <h1 className="text-xl font-bold">Không tìm thấy đơn hàng</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
          Đơn hàng "{id}" không tồn tại.
        </p>
        <Link to="/admin/orders" className="glass-btn-secondary mt-4 inline-flex px-4 py-2 text-sm">
          Quay về danh sách đơn hàng
        </Link>
      </div>
    );
  }

  const customer = state.customers.find((c) => c.id === order.customerId);
  const invitation = state.invitations.find((i) => i.id === order.invitationId);
  const plan = state.plans.find((p) => p.code === order.planCode);
  const { tone: statusTone, label: statusLabel } = getOrderStatusMeta(
    order.paymentStatus,
    order.refundRequested
  );

  const handleRefundSubmit = () => {
    const num = Number(refundAmount);
    if (!Number.isFinite(num) || num <= 0 || num > order.amountVnd) {
      setRefundError(`Số tiền hoàn phải lớn hơn 0 và không vượt quá ${formatVnd(order.amountVnd)}.`);
      return;
    }
    if (!refundReason.trim()) {
      setRefundError('Vui lòng nhập lý do hoàn tiền để lưu sổ đối soát.');
      return;
    }
    setRefundError('');
    refundOrder(order.id, num, refundReason);
    setRefundOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/orders"
            aria-label="Quay về sổ đơn hàng"
            className="glass-btn-secondary h-9 w-9 inline-flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-[1.75rem] font-bold leading-snug font-code break-words">
                {order.orderCode}
              </h1>
              <StatusBadge label={statusLabel} tone={statusTone} />
            </div>
            <p className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
              Tạo lúc {formatDateTime(order.createdAt)} · Kênh {order.channel}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.paymentStatus === 'PENDING' ? (
            <>
              <button
                type="button"
                onClick={() => confirmOrderPayment(order.id)}
                className="glass-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Xác nhận đã thanh toán
              </button>
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer"
              >
                <XCircle className="h-4 w-4" />
                Hủy đơn
              </button>
            </>
          ) : null}

          {order.paymentStatus === 'PAID' ? (
            <button
              type="button"
              onClick={() => setRefundOpen((v) => !v)}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Xử lý hoàn tiền
            </button>
          ) : null}
        </div>
      </div>

      {confirmCancel && order.paymentStatus === 'PENDING' ? (
        <ConfirmInline
          danger
          message={`Xác nhận hủy đơn ${order.orderCode}? Đơn đã hủy sẽ không kích hoạt gói cho khách.`}
          confirmLabel="Xác nhận hủy đơn"
          onConfirm={() => {
            cancelOrder(order.id);
            setConfirmCancel(false);
          }}
          onCancel={() => setConfirmCancel(false)}
        />
      ) : null}

      {refundOpen && order.paymentStatus === 'PAID' ? (
        <section className="glass-panel p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold">Biểu mẫu hoàn tiền giao dịch</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Số tiền hoàn (VND)</label>
              <input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Lý do hoàn tiền</label>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Ví dụ: Khách dời lịch cưới / chuyển nhầm 2 lần..."
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          {refundError ? (
            <p className="text-sm font-medium" style={{ color: 'var(--lg-danger)' }}>
              {refundError}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefundSubmit}
              className="glass-btn-primary px-4 py-2 text-sm cursor-pointer"
            >
              Xác nhận hoàn tiền & Ghi sổ
            </button>
            <button
              type="button"
              onClick={() => setRefundOpen(false)}
              className="glass-btn-secondary px-4 py-2 text-sm cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </section>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 glass-panel p-5 sm:p-6 space-y-5">
          <h2 className="text-lg font-semibold">Chi tiết đối soát VietQR</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Giá trị đơn hàng
              </dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{formatVnd(order.amountVnd)}</dd>
            </div>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Phí thanh toán ({state.settings.payments.gatewayFeePercent}%)
              </dt>
              <dd className="mt-1 text-base font-semibold tabular-nums">{formatVnd(order.paymentFeeVnd)}</dd>
            </div>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Ngân hàng nhận
              </dt>
              <dd className="mt-1 font-medium">{order.bankName}</dd>
            </div>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Nội dung chuyển khoản
              </dt>
              <dd className="mt-1 font-code font-semibold">{order.transferContent}</dd>
            </div>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Mã tham chiếu ngân hàng
              </dt>
              <dd className="mt-1 font-code">{order.transactionRef}</dd>
            </div>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Thời điểm xác nhận thu
              </dt>
              <dd className="mt-1 tabular-nums">{order.paidAt ? formatDateTime(order.paidAt) : 'Chưa thu'}</dd>
            </div>
          </dl>

          {order.paymentStatus === 'REFUNDED' ? (
            <div className="pt-4 border-t text-sm" style={{ borderColor: 'var(--lg-hairline)' }}>
              <div className="font-semibold" style={{ color: 'var(--lg-info)' }}>
                Đã hoàn {formatVnd(order.refundedAmountVnd)} lúc {formatDateTime(order.refundedAt || '')}
              </div>
              <p className="mt-1" style={{ color: 'var(--lg-ink-secondary)' }}>
                Lý do: {order.refundReason}
              </p>
            </div>
          ) : null}
        </section>

        <section className="lg:col-span-5 glass-panel p-5 sm:p-6 space-y-5">
          <h2 className="text-lg font-semibold">Gói & Thiệp khách đã mua</h2>
          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Khách hàng
              </div>
              {customer ? (
                <Link
                  to={`/admin/customers/${customer.id}`}
                  className="mt-1 block font-semibold hover:underline"
                  style={{ color: 'var(--lg-accent-ink)' }}
                >
                  {customer.fullName} · {customer.phone}
                </Link>
              ) : (
                '—'
              )}
            </div>

            <div className="pt-3 border-t" style={{ borderColor: 'var(--lg-hairline)' }}>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Gói dịch vụ
              </div>
              <Link
                to={`/admin/plans/${order.planCode}`}
                className="mt-1 block font-semibold hover:underline"
                style={{ color: 'var(--lg-ink)' }}
              >
                {plan?.name || order.planCode} ({formatVnd(plan?.priceVnd ?? order.amountVnd)})
              </Link>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--lg-ink-secondary)' }}>
                {plan?.subtitle}
              </p>
            </div>

            <div className="pt-3 border-t" style={{ borderColor: 'var(--lg-hairline)' }}>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Thiệp cưới gắn với đơn
              </div>
              {invitation ? (
                <div className="mt-1">
                  <Link
                    to={`/admin/invitations/${invitation.id}`}
                    className="font-semibold hover:underline"
                    style={{ color: 'var(--lg-accent-ink)' }}
                  >
                    {invitation.groomName} & {invitation.brideName}
                  </Link>
                  <div className="mt-0.5 text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                    /{invitation.slug} · {invitation.status}
                  </div>
                </div>
              ) : (
                <div className="mt-1 text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                  Đơn nâng cấp gói chung của tài khoản khách hàng.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
