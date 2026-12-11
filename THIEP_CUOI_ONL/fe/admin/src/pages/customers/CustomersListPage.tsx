import { TablePager, useTablePage, exportRecordRows } from '../../components/ui/TablePager';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { PlanCode } from '../../types/admin';
import { formatVnd } from '../../utils/formatters';
import { verifiedCustomerSpend } from '../../utils/customerPayments';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlassSegmented } from '../../components/ui/GlassSegmented';

export function CustomersListPage() {
  const { state } = useAdminStore();
  const [query, setQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'ALL' | PlanCode>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.customers.filter((cus) => {
      if (planFilter !== 'ALL' && cus.currentPlan !== planFilter) return false;
      if (!q) return true;
      return (
        cus.fullName.toLowerCase().includes(q) ||
        cus.phone.toLowerCase().includes(q) ||
        cus.email.toLowerCase().includes(q)
      );
    });
  }, [planFilter, query, state.customers]);

  const page = useTablePage(filtered, query + planFilter);

  return (
    <div className="space-y-5">
      <h1 className="text-[1.75rem] font-bold leading-tight">Khách hàng</h1>

      <section className="glass-panel p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 glass-border-b">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--lg-ink-muted)' }}
            />
            <input
              type="text"
              aria-label="Tìm kiếm khách hàng"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên khách, số điện thoại hoặc email..."
              className="glass-input w-full pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <GlassSegmented
            ariaLabel="Lọc theo hạng gói khách hàng"
            value={planFilter}
            onChange={setPlanFilter}
            options={[
              { id: 'ALL', label: `Tất cả (${state.customers.length})` },
              { id: 'PREMIUM', label: 'PREMIUM' },
              { id: 'BASIC', label: 'BASIC' },
              { id: 'FREE', label: 'FREE' },
            ]}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Không tìm thấy khách hàng"
            description="Thử xóa bộ lọc tìm kiếm để hiển thị lại toàn bộ danh sách khách hàng."
            actionLabel="Xóa bộ lọc"
            onAction={() => {
              setQuery('');
              setPlanFilter('ALL');
            }}
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6 mt-2">
            <table className="w-full min-w-[700px] text-left border-collapse text-sm">
              <thead>
                <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                  <th className="py-3 pr-4">Khách hàng</th>
                  <th className="py-3 px-3">Liên hệ</th>
                  <th className="py-3 px-3">Ngày cưới</th>
                  <th className="py-3 px-3">Gói & Số thiệp</th>
                  <th className="py-3 px-3 text-right">Tổng chi tiêu</th>
                  <th className="py-3 pl-3 text-right">Hồ sơ</th>
                </tr>
              </thead>
              <tbody className="glass-divide">
                {page.items.map((cus) => {
                  const cusInvitations = state.invitations.filter((i) => i.customerId === cus.id);
                  const totalSpent = verifiedCustomerSpend(state.orders.filter(order => order.customerId === cus.id));

                  return (
                    <tr key={cus.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4 font-semibold">
                        <Link to={`/admin/customers/${cus.id}`} className="hover:underline">
                          {cus.fullName}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="tabular-nums">{cus.phone}</div>
                        <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          {cus.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 tabular-nums" style={{ color: 'var(--lg-ink-secondary)' }}>
                        {cus.weddingDateLabel}
                      </td>
                      <td className="py-3.5 px-3 text-xs">
                        <span className="font-semibold">{cus.currentPlan}</span> · {cusInvitations.length} thiệp
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                        {formatVnd(totalSpent)}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <Link to={`/admin/customers/${cus.id}`} className="glass-btn-secondary px-3 py-1.5 text-xs">
                          Xem
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <TablePager page={page} fileName="lovea-CustomersListPage" exportRows={exportRecordRows(filtered)} />
    </div>
  );
}
