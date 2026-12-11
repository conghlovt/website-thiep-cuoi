import { TablePager, useTablePage, exportRecordRows } from '../../components/ui/TablePager';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Search } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { InvitationStatus } from '../../types/admin';
import { formatNumber, formatShortDate, getInvitationStatusMeta } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlassSegmented } from '../../components/ui/GlassSegmented';
import { publicInvitationUrl } from '../../utils/adminBrand';

export function InvitationsListPage() {
  const { state, notify } = useAdminStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InvitationStatus>('ALL');

  const counts = useMemo(
    () => ({
      published: state.invitations.filter((i) => i.status === 'PUBLISHED').length,
      error: state.invitations.filter((i) => i.status === 'PUBLISH_ERROR').length,
      draft: state.invitations.filter((i) => i.status === 'DRAFT').length,
    }),
    [state.invitations]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.invitations.filter((inv) => {
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
      if (!q) return true;
      const customer = state.customers.find((c) => c.id === inv.customerId);
      return (
        inv.groomName.toLowerCase().includes(q) ||
        inv.brideName.toLowerCase().includes(q) ||
        inv.slug.toLowerCase().includes(q) ||
        (customer?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, state.customers, state.invitations, statusFilter]);

  const copyPublicUrl = async (slug: string) => {
    const fullUrl = publicInvitationUrl(state.settings.general.publicDomain, slug);
    try { await navigator.clipboard.writeText(fullUrl); notify(`Đã sao chép đường dẫn /${slug}`, 'info'); }
    catch { notify('Chưa sao chép được. Hãy sao chép đường dẫn thủ công.', 'warning'); }
  };

  const page = useTablePage(filtered, query + statusFilter);

  return (
    <div className="space-y-5">
      <h1 className="text-[1.75rem] font-bold leading-tight">Thiệp của khách</h1>

      <section className="glass-panel p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 glass-border-b">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--lg-ink-muted)' }}
            />
            <input
              type="text"
              aria-label="Tìm kiếm thiệp của khách"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên cặp đôi hoặc đường dẫn slug..."
              className="glass-input w-full pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <GlassSegmented
            ariaLabel="Lọc theo trạng thái thiệp"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { id: 'ALL', label: `Tất cả (${state.invitations.length})` },
              { id: 'PUBLISHED', label: `Đã xuất bản (${counts.published})` },
              { id: 'PUBLISH_ERROR', label: `Lỗi (${counts.error})` },
              { id: 'DRAFT', label: `Nháp (${counts.draft})` },
            ]}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Không có thiệp nào khớp bộ lọc"
            description="Thử xóa bộ lọc tìm kiếm để xem toàn bộ danh sách thiệp khách."
            actionLabel="Xóa bộ lọc"
            onAction={() => {
              setQuery('');
              setStatusFilter('ALL');
            }}
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6 mt-2">
            <table className="w-full min-w-[740px] text-left border-collapse text-sm">
              <thead>
                <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                  <th className="py-3 pr-4">Cặp đôi</th>
                  <th className="py-3 px-3">Đường dẫn</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3 text-right">Lượt xem / RSVP</th>
                  <th className="py-3 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="glass-divide">
                {page.items.map((inv) => {
                  const order = state.orders.find((o) => o.id === inv.orderId);
                  const { tone: statusTone, label: statusLabel } = getInvitationStatusMeta(inv.status);

                  return (
                    <tr key={inv.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4">
                        <Link to={`/admin/invitations/${inv.id}`} className="font-semibold hover:underline">
                          {inv.groomName} & {inv.brideName}
                        </Link>
                        <div className="mt-0.5 text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          {formatShortDate(inv.weddingDate)} · Gói {inv.planCode}
                          {order ? ` · ${order.orderCode}` : ''}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-code text-xs">/{inv.slug}</span>
                          <button
                            type="button"
                            onClick={() => copyPublicUrl(inv.slug)}
                            aria-label={`Sao chép đường dẫn ${inv.slug}`}
                            title="Sao chép đường dẫn"
                            className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center rounded-lg cursor-pointer shrink-0"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {inv.publishError ? (
                          <div className="mt-0.5 text-xs" style={{ color: 'var(--lg-danger)' }}>
                            {inv.publishError.message}
                          </div>
                        ) : null}
                      </td>

                      <td className="py-3.5 px-3">
                        <StatusBadge label={statusLabel} tone={statusTone} />
                      </td>

                      <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                        <div className="font-semibold">{formatNumber(inv.viewCount)} xem</div>
                        <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          {inv.rsvpCount} RSVP
                        </div>
                      </td>

                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/invitations/${inv.id}`}
                          className={
                            inv.status === 'PUBLISH_ERROR'
                              ? 'glass-btn-soft px-3 py-1.5 text-xs'
                              : 'glass-btn-secondary px-3 py-1.5 text-xs'
                          }
                        >
                          {inv.status === 'PUBLISH_ERROR' ? 'Khắc phục' : 'Chi tiết'}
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
      <TablePager page={page} fileName="lovea-InvitationsListPage" exportRows={exportRecordRows(filtered)} />
    </div>
  );
}
