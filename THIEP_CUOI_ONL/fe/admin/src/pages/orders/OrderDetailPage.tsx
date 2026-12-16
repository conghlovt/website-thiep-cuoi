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
  const [cancelReason, setCancelReason] = useState('');
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const canReconcile = !!order && ['PENDING', 'REVIEW_REQUIRED'].includes(order.paymentStatus);
  const [received, setReceived] = useState(''), [receiver, setReceiver] = useState(''), [transaction, setTransaction] = useState(''), [evidence, setEvidence] = useState(''), [paymentReason, setPaymentReason] = useState('');
  const [refundRef, setRefundRef] = useState(''), [refundEvidence, setRefundEvidence] = useState('');
  useEffect(() => { setRefundOpen(false); }, [order?.refundedAmountVnd]);
  useEffect(() => { if (!['PENDING', 'REVIEW_REQUIRED'].includes(order?.paymentStatus || '')) setPaymentOpen(false); setReviewConfirmed(false); }, [order?.paymentStatus]);

  useEffect(() => {
    if (order) {
      setRefundAmount(String(order.amountVnd - order.refundedAmountVnd));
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
  const plan = order.planSnapshot || undefined;
  const { tone: statusTone, label: statusLabel } = getOrderStatusMeta(
    order.paymentStatus,
    order.refundRequested
  );

  const handleRefundSubmit = async () => {
    const num = Number(refundAmount);
    if (!Number.isSafeInteger(num) || num <= 0 || num > order.amountVnd - order.refundedAmountVnd) {
      setRefundError(`Số tiền hoàn phải lớn hơn 0 và không vượt phần còn lại ${formatVnd(order.amountVnd - order.refundedAmountVnd)}.`);
      return;
    }
    if (!refundReason.trim()) {
      setRefundError('Vui lòng nhập lý do hoàn tiền để lưu sổ đối soát.');
      return;
    }
    setRefundError('');
    if (!refundRef.trim() || !refundEvidence.trim()) { setRefundError('Nhập mã giao dịch và chứng từ hoàn tiền thực tế.'); return; }
    if (await refundOrder(order.id, { amountVnd: num, reason: refundReason, transactionRef: refundRef, evidence: refundEvidence })) { setRefundOpen(false); setRefundRef(''); setRefundEvidence(''); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/admin/orders"
            aria-label="Quay về sổ đơn hàng"
            className="glass-btn-secondary h-9 w-9 inline-flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-[1.75rem] font-bold leading-snug font-code break-all">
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
          {canReconcile ? (
            <>
              <button
                type="button"
                onClick={() => setPaymentOpen(value => !value)}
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

          {['PAID', 'PARTIALLY_REFUNDED'].includes(order.paymentStatus) ? (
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

      {paymentOpen && canReconcile && <form className="glass-panel p-5 sm:p-6 space-y-4" onSubmit={async event => { event.preventDefault(); if (order.paymentStatus === 'REVIEW_REQUIRED' && !reviewConfirmed) return; if (await confirmOrderPayment(order.id, { transactionRef: transaction, receivedAmountVnd: Number(received), receiverAccount: receiver, evidence, reason: paymentReason, resolveReview: order.paymentStatus === 'REVIEW_REQUIRED' && reviewConfirmed })) setPaymentOpen(false); }}><h2 className="text-lg font-semibold">Đối soát chứng từ thanh toán</h2><p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>Đối chiếu giao dịch đã nhận tại ngân hàng. Tài khoản cấu hình: {state.settings.payments.accountNumber || 'Chưa cấu hình'}. Đơn hàng: {formatVnd(order.amountVnd)}. Việc ghi nhận không tự xuất bản thiệp.</p><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><label className="text-sm">Mã giao dịch ngân hàng<input required maxLength={200} value={transaction} onChange={event => setTransaction(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label><label className="text-sm">Số tiền thực nhận (VND)<input required type="number" min="1" step="1" value={received} onChange={event => setReceived(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label><label className="text-sm">Tài khoản thực nhận<input required value={receiver} onChange={event => setReceiver(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label><label className="text-sm">Chứng từ / tham chiếu đối soát<input required maxLength={2000} value={evidence} onChange={event => setEvidence(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label><label className="text-sm sm:col-span-2">Lý do ghi nhận<input required maxLength={1000} value={paymentReason} onChange={event => setPaymentReason(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label></div>{order.paymentStatus === 'REVIEW_REQUIRED' && <label className="block text-sm"><input type="checkbox" checked={reviewConfirmed} onChange={event => setReviewConfirmed(event.target.checked)}/> Tôi đã kiểm tra giao dịch bất thường và xác nhận giải quyết đối soát cho đơn này.</label>}<button disabled={order.paymentStatus === 'REVIEW_REQUIRED' && !reviewConfirmed} className="glass-btn-primary owner-button">Xác nhận chứng từ & Ghi nhận thanh toán</button><button type="button" className="glass-btn-secondary owner-button ml-2" onClick={() => setPaymentOpen(false)}>Đóng</button></form>}
      {confirmCancel && order.paymentStatus === 'PENDING' && <label className="block text-sm">Lý do hủy đơn<input required maxLength={1000} value={cancelReason} onChange={event => setCancelReason(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label>}
      {confirmCancel && order.paymentStatus === 'PENDING' ? (
        <ConfirmInline
          danger
          message={`Xác nhận hủy đơn ${order.orderCode}? Đơn đã hủy sẽ không kích hoạt gói cho khách.`}
          confirmLabel="Xác nhận hủy đơn"
          onConfirm={async () => {
            if (!cancelReason.trim()) return;
            if (await cancelOrder(order.id, cancelReason)) setConfirmCancel(false);
          }}
          onCancel={() => setConfirmCancel(false)}
        />
      ) : null}

      {refundOpen && ['PAID', 'PARTIALLY_REFUNDED'].includes(order.paymentStatus) ? (
        <section className="glass-panel p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold">Biểu mẫu hoàn tiền giao dịch</h2>
          <p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>Chỉ ghi nhận khoản đã hoàn qua ngân hàng; hệ thống không chuyển tiền. Còn có thể hoàn: {formatVnd(order.amountVnd - order.refundedAmountVnd)}.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><label className="text-sm">Mã giao dịch hoàn tiền<input required maxLength={200} value={refundRef} onChange={event => setRefundRef(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label><label className="text-sm">Chứng từ hoàn tiền<input required maxLength={2000} value={refundEvidence} onChange={event => setRefundEvidence(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2" /></label></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="field-orderdetailpage-1" className="block text-xs font-semibold mb-1.5">Số tiền hoàn (VND)</label>
              <input id="field-orderdetailpage-1"
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="field-orderdetailpage-2" className="block text-xs font-semibold mb-1.5">Lý do hoàn tiền</label>
              <input id="field-orderdetailpage-2"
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
        {!plan && <p className="lg:col-span-12 text-sm" style={{ color: 'var(--lg-ink-muted)' }}>Đơn cũ chưa có bản chụp quyền lợi lịch sử. Hiển thị mã gói {order.planCode} và số tiền lưu trên đơn.</p>}
        {!!order.refunds?.length && <section className="lg:col-span-12 glass-panel p-5 sm:p-6"><h2 className="text-lg font-semibold">Chứng từ hoàn tiền đã ghi nhận</h2><ul className="glass-divide mt-3">{order.refunds.map(refund => <li key={refund.id} className="py-3 text-sm"><div className="font-semibold tabular-nums">{formatVnd(refund.amountVnd)} · {refund.transactionRef}</div><p className="mt-1">{refund.reason}</p><p className="mt-1 text-xs" style={{ color: 'var(--lg-ink-secondary)' }}>{refund.evidence} · {formatDateTime(refund.createdAt)}</p></li>)}</ul></section>}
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
                Phí thanh toán thực tế đã ghi nhận
              </dt>
              <dd className="mt-1 text-base font-semibold tabular-nums">{formatVnd(order.paymentFeeVnd)}</dd>
              {order.estimatedFeeVnd != null && <><dt className="mt-2 text-xs">Phí cổng ước tính khi tạo đơn</dt>
                <dd className="tabular-nums">{formatVnd(order.estimatedFeeVnd)}</dd></>}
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
              <dd className="mt-1 tabular-nums">{order.paidAt ? formatDateTime(order.paidAt) : ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.paymentStatus) ? 'Đơn lịch sử — chưa có chứng từ đối soát' : 'Chưa ghi nhận thu'}</dd>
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
                {plan?.name || order.planCode} ({formatVnd(order.amountVnd)})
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
