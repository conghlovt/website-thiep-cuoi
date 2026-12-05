import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Plus, RefreshCw, Wrench } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatVnd } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlassSegmented } from '../../components/ui/GlassSegmented';

type TriageFilter = 'ALL' | 'PAYMENT' | 'PUBLISH_ERROR' | 'REFUND';

export function OverviewPage() {
  const { state, confirmOrderPayment, fixAndRepublishInvitation } = useAdminStore();
  const navigate = useNavigate();
  const [triageFilter, setTriageFilter] = useState<TriageFilter>('ALL');

  const pendingOrders = useMemo(
    () => state.orders.filter((o) => o.paymentStatus === 'PENDING'),
    [state.orders]
  );
  const errorInvitations = useMemo(
    () => state.invitations.filter((i) => i.status === 'PUBLISH_ERROR'),
    [state.invitations]
  );
  const refundRequests = useMemo(
    () => state.orders.filter((o) => o.paymentStatus === 'PAID' && o.refundRequested),
    [state.orders]
  );

  const metrics = useMemo(() => {
    const grossRevenue = state.ledgerEntries
      .filter((e) => e.type === 'REVENUE')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const refunds = state.ledgerEntries
      .filter((e) => e.type === 'REFUND')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const fees = state.ledgerEntries
      .filter((e) => e.type === 'PAYMENT_FEE')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const pendingValue = pendingOrders.reduce((sum, o) => sum + o.amountVnd, 0);
    const publishedInvitations = state.invitations.filter((i) => i.status === 'PUBLISHED').length;
    const publishedTemplates = state.templates.filter((t) => t.status === 'PUBLISHED').length;

    return {
      netRevenue: grossRevenue - refunds - fees,
      pendingValue,
      publishedInvitations,
      publishedTemplates,
    };
  }, [pendingOrders, state.invitations, state.ledgerEntries, state.templates]);

  const totalTriage = pendingOrders.length + errorInvitations.length + refundRequests.length;

  const getCustomerName = (customerId: string) =>
    state.customers.find((c) => c.id === customerId)?.fullName || 'Khách hàng';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[1.75rem] font-bold leading-tight">Tổng quan</h1>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
            Dữ liệu mẫu lưu cục bộ trên trình duyệt
          </p>
        </div>

        <Link
          id="admin-primary-action"
          to="/admin/templates/new"
          className="glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Tạo mẫu mới
        </Link>
      </div>

      {/* Compact 4-Metric Information Strip */}
      <section className="glass-panel p-4 sm:p-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="lg:border-r lg:pr-5" style={{ borderColor: 'var(--lg-hairline)' }}>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Doanh thu ròng tháng
            </div>
            <div className="mt-1 text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap">
              {formatVnd(metrics.netRevenue)}
            </div>
          </div>

          <div className="lg:border-r lg:pr-5" style={{ borderColor: 'var(--lg-hairline)' }}>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Đơn chờ thanh toán
            </div>
            <div className="mt-1 text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap">
              {pendingOrders.length} đơn · {formatVnd(metrics.pendingValue)}
            </div>
          </div>

          <div className="lg:border-r lg:pr-5" style={{ borderColor: 'var(--lg-hairline)' }}>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Lỗi xuất bản thiệp
            </div>
            <div className="mt-1 text-lg sm:text-xl font-bold tabular-nums">
              {errorInvitations.length} thiệp
            </div>
          </div>

          <div>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Đang hoạt động
            </div>
            <div className="mt-1 text-lg sm:text-xl font-bold tabular-nums">
              {metrics.publishedInvitations} thiệp · {metrics.publishedTemplates} mẫu
            </div>
          </div>
        </div>
      </section>

      {/* Primary Information Sheet: Triage Queue */}
      <section id="overview-triage-hub" className="glass-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 glass-border-b">
          <h2 className="text-lg font-semibold">Việc cần xử lý ({totalTriage})</h2>

          <GlassSegmented
            ariaLabel="Lọc việc cần xử lý"
            value={triageFilter}
            onChange={setTriageFilter}
            options={[
              { id: 'ALL', label: 'Tất cả' },
              { id: 'PAYMENT', label: `Chờ tiền (${pendingOrders.length})` },
              { id: 'PUBLISH_ERROR', label: `Lỗi thiệp (${errorInvitations.length})` },
              { id: 'REFUND', label: `Hoàn tiền (${refundRequests.length})` },
            ]}
          />
        </div>

        {totalTriage === 0 ? (
          <EmptyState
            title="Không còn việc tồn đọng"
            description="Tất cả đơn VietQR đã đối soát và mọi thiệp khách đang hoạt động bình thường."
            actionLabel="Mở danh sách mẫu thiệp"
            onAction={() => navigate('/admin/templates')}
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6 mt-2">
            <table className="w-full min-w-[700px] text-left border-collapse text-sm">
              <thead>
                <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                  <th className="py-3 pr-4">Loại việc</th>
                  <th className="py-3 px-3">Đối tượng</th>
                  <th className="py-3 px-3">Chi tiết cần xử lý</th>
                  <th className="py-3 px-3 text-right">Giá trị</th>
                  <th className="py-3 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="glass-divide">
                {(triageFilter === 'ALL' || triageFilter === 'PAYMENT') &&
                  pendingOrders.map((order) => (
                    <tr key={order.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4">
                        <StatusBadge label="Chờ thanh toán" tone="warning" />
                      </td>
                      <td className="py-3.5 px-3">
                        <Link to={`/admin/orders/${order.id}`} className="font-code font-semibold hover:underline">
                          {order.orderCode}
                        </Link>
                        <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          {getCustomerName(order.customerId)}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs" style={{ color: 'var(--lg-ink-secondary)' }}>
                        {order.bankName} · <span className="font-code">{order.transferContent}</span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                        {formatVnd(order.amountVnd)}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => confirmOrderPayment(order.id)}
                          className="glass-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Xác nhận thu
                        </button>
                      </td>
                    </tr>
                  ))}

                {(triageFilter === 'ALL' || triageFilter === 'PUBLISH_ERROR') &&
                  errorInvitations.map((inv) => (
                    <tr key={inv.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4">
                        <StatusBadge label="Lỗi xuất bản" tone="danger" />
                      </td>
                      <td className="py-3.5 px-3">
                        <Link to={`/admin/invitations/${inv.id}`} className="font-semibold hover:underline">
                          {inv.groomName} & {inv.brideName}
                        </Link>
                        <div className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                          /{inv.slug}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs max-w-xs truncate" style={{ color: 'var(--lg-ink-secondary)' }}>
                        {inv.publishError?.message}
                      </td>
                      <td className="py-3.5 px-3 text-right text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                        Gói {inv.planCode}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            fixAndRepublishInvitation(
                              inv.id,
                              inv.publishError?.code === 'ERR_SLUG_CONFLICT' ? `${inv.slug}-2027` : undefined
                            )
                          }
                          className="glass-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Sửa & Xuất bản
                        </button>
                      </td>
                    </tr>
                  ))}

                {(triageFilter === 'ALL' || triageFilter === 'REFUND') &&
                  refundRequests.map((order) => (
                    <tr key={order.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4">
                        <StatusBadge label="Xin hoàn tiền" tone="info" />
                      </td>
                      <td className="py-3.5 px-3">
                        <Link to={`/admin/orders/${order.id}`} className="font-code font-semibold hover:underline">
                          {order.orderCode}
                        </Link>
                        <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          {getCustomerName(order.customerId)}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs max-w-xs truncate" style={{ color: 'var(--lg-ink-secondary)' }}>
                        {order.refundReason}
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                        {formatVnd(order.amountVnd)}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="glass-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Xử lý
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
