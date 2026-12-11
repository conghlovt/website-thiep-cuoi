import { TablePager, useTablePage, exportRecordRows } from '../../components/ui/TablePager';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Search } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { OrderStatus } from '../../types/admin';
import { formatDateTime, formatVnd, getOrderStatusMeta } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlassSegmented } from '../../components/ui/GlassSegmented';

export function OrdersListPage() {
  const { state } = useAdminStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');

  const counts = useMemo(() => {
    const paid = state.orders.filter((o) => ['PAID', 'PARTIALLY_REFUNDED'].includes(o.paymentStatus)).length;
    const pending = state.orders.filter((o) => o.paymentStatus === 'PENDING').length;
    const refunded = state.orders.filter((o) => o.paymentStatus === 'REFUNDED').length;
    const cancelled = state.orders.filter((o) => o.paymentStatus === 'CANCELLED').length;
    return { paid, pending, refunded, cancelled };
  }, [state.orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((ord) => {
      if (statusFilter !== 'ALL' && ord.paymentStatus !== statusFilter && !(statusFilter === 'PAID' && ord.paymentStatus === 'PARTIALLY_REFUNDED')) return false;
      if (!q) return true;
      const customer = state.customers.find((c) => c.id === ord.customerId);
      return (
        ord.orderCode.toLowerCase().includes(q) ||
        ord.transferContent.toLowerCase().includes(q) ||
        ord.transactionRef.toLowerCase().includes(q) ||
        (customer?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, state.customers, state.orders, statusFilter]);

  const page = useTablePage(filtered, query + statusFilter);

  return (
    <div className="space-y-5">
      <h1 className="text-[1.75rem] font-bold leading-tight">Đơn hàng</h1>

      <section className="glass-panel p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 glass-border-b">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--lg-ink-muted)' }}
            />
            <input
              type="text"
              aria-label="Tìm kiếm đơn hàng"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm mã đơn ORD-, nội dung CK hoặc tên khách..."
              className="glass-input w-full pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <GlassSegmented
            ariaLabel="Lọc theo trạng thái đơn hàng"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { id: 'ALL', label: `Tất cả (${state.orders.length})` },
              { id: 'REVIEW_REQUIRED', label: 'Cần đối soát' },
              { id: 'EXPIRED', label: 'Hết hạn' },
              { id: 'FAILED', label: 'Không thành công' },
              { id: 'PENDING', label: `Chờ tiền (${counts.pending})` },
              { id: 'PAID', label: `Đã thu (${counts.paid})` },
              { id: 'REFUNDED', label: `Đã hoàn (${counts.refunded})` },
              ...(counts.cancelled > 0
                ? ([{ id: 'CANCELLED', label: `Đã hủy (${counts.cancelled})` }] as const)
                : []),
            ]}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Không tìm thấy đơn hàng nào"
            description="Thử xóa bộ lọc để xem toàn bộ lịch sử đơn hàng."
            actionLabel="Xóa bộ lọc"
            onAction={() => {
              setQuery('');
              setStatusFilter('ALL');
            }}
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6 mt-2">
            <table className="w-full min-w-[760px] text-left border-collapse text-sm">
              <thead>
                <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                  <th className="py-3 pr-4">Mã đơn & Thời gian</th>
                  <th className="py-3 px-3">Khách hàng & Gói</th>
                  <th className="py-3 px-3">Nội dung chuyển khoản</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3 text-right">Số tiền</th>
                  <th className="py-3 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="glass-divide">
                {page.items.map((ord) => {
                  const customer = state.customers.find((c) => c.id === ord.customerId);
                  const invitation = state.invitations.find((i) => i.id === ord.invitationId);
                  const { tone: statusTone, label: statusLabel } = getOrderStatusMeta(
                    ord.paymentStatus,
                    ord.refundRequested
                  );

                  return (
                    <tr key={ord.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4">
                        <Link to={`/admin/orders/${ord.id}`} className="font-code font-semibold hover:underline">
                          {ord.orderCode}
                        </Link>
                        <div className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
                          {formatDateTime(ord.createdAt)}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-medium">
                          {customer ? (
                            <Link to={`/admin/customers/${customer.id}`} className="hover:underline">
                              {customer.fullName}
                            </Link>
                          ) : (
                            '—'
                          )}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          Gói {ord.planCode}
                          {invitation ? ` · /${invitation.slug}` : ''}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs">
                        <div>{ord.bankName}</div>
                        <div className="font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                          {ord.transferContent}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <StatusBadge label={statusLabel} tone={statusTone} />
                      </td>

                      <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                        <div className="font-semibold">{formatVnd(ord.amountVnd)}</div>
                        {ord.refundedAmountVnd > 0 ? (
                          <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                            Hoàn {formatVnd(ord.refundedAmountVnd)}
                          </div>
                        ) : null}
                      </td>

                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {ord.paymentStatus === 'PENDING' ? (
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/orders/${ord.id}`)}
                              className="glass-btn-soft inline-flex items-center gap-1 px-3 py-1.5 text-xs cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Xác nhận thu
                            </button>
                          ) : null}
                          <Link to={`/admin/orders/${ord.id}`} className="glass-btn-secondary px-3 py-1.5 text-xs">
                            Chi tiết
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <TablePager page={page} fileName="lovea-OrdersListPage" exportRows={exportRecordRows(filtered)} />
    </div>
  );
}
