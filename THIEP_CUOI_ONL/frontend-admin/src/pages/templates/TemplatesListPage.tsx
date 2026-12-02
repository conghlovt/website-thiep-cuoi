import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Eye, EyeOff, LayoutGrid, List, Plus, Search } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { OPENING_EFFECT_LABELS } from '../../data/seedData';
import type { PlanCode, TemplateStatus } from '../../types/admin';
import { formatDateTime, formatNumber } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlassSegmented } from '../../components/ui/GlassSegmented';

export function TemplatesListPage() {
  const { state, toggleTemplateStatus, duplicateTemplate } = useAdminStore();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TemplateStatus>('ALL');
  const [tierFilter, setTierFilter] = useState<'ALL' | PlanCode>('ALL');
  const [viewMode, setViewMode] = useState<'TABLE' | 'GRID'>('TABLE');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.templates.filter((tpl) => {
      if (statusFilter !== 'ALL' && tpl.status !== statusFilter) return false;
      if (tierFilter !== 'ALL' && tpl.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.code.toLowerCase().includes(q) ||
        tpl.slug.toLowerCase().includes(q) ||
        tpl.styleLabel.toLowerCase().includes(q)
      );
    });
  }, [query, state.templates, statusFilter, tierFilter]);

  const statusCounts = useMemo(
    () => ({
      all: state.templates.length,
      published: state.templates.filter((t) => t.status === 'PUBLISHED').length,
      hidden: state.templates.filter((t) => t.status === 'HIDDEN').length,
      draft: state.templates.filter((t) => t.status === 'DRAFT').length,
    }),
    [state.templates]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.75rem] font-bold leading-tight">Mẫu thiệp</h1>

        <div className="flex flex-wrap items-center gap-2">
          <GlassSegmented
            ariaLabel="Chế độ hiển thị mẫu"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { id: 'TABLE', label: 'Bảng', icon: <List className="h-3.5 w-3.5" /> },
              { id: 'GRID', label: 'Lưới bìa', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
            ]}
          />

          <Link
            to="/admin/templates/new"
            className="glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Tạo mẫu mới
          </Link>
        </div>
      </div>

      {/* Unified Glass Sheet */}
      <section className="glass-panel p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 glass-border-b">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--lg-ink-muted)' }}
            />
            <input
              type="text"
              aria-label="Tìm kiếm mẫu thiệp"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên mẫu, mã CD-/CL- hoặc slug..."
              className="glass-input w-full pl-10 pr-4 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <GlassSegmented
              ariaLabel="Lọc theo trạng thái xuất bản"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { id: 'ALL', label: `Tất cả (${statusCounts.all})` },
                { id: 'PUBLISHED', label: `Đang bật (${statusCounts.published})` },
                { id: 'HIDDEN', label: `Đang ẩn (${statusCounts.hidden})` },
                { id: 'DRAFT', label: `Nháp (${statusCounts.draft})` },
              ]}
            />

            <select
              aria-label="Lọc theo hạng gói"
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as 'ALL' | PlanCode)}
              className="glass-input px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">Mọi hạng gói</option>
              <option value="FREE">FREE</option>
              <option value="BASIC">BASIC</option>
              <option value="PREMIUM">PREMIUM</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Không tìm thấy mẫu thiệp"
            description="Thử xóa bộ lọc hoặc tạo một mẫu thiệp mới."
            actionLabel="Xóa bộ lọc"
            onAction={() => {
              setQuery('');
              setStatusFilter('ALL');
              setTierFilter('ALL');
            }}
          />
        ) : viewMode === 'TABLE' ? (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6 mt-2">
            <table className="w-full min-w-[780px] text-left border-collapse text-sm">
              <thead>
                <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                  <th className="py-3 pr-4">Mẫu thiệp</th>
                  <th className="py-3 px-3">Hạng gói</th>
                  <th className="py-3 px-3">Hiệu ứng mở bìa</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3 text-right">Lượt dùng</th>
                  <th className="py-3 px-3">Cập nhật</th>
                  <th className="py-3 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="glass-divide">
                {filtered.map((tpl) => {
                  const statusTone =
                    tpl.status === 'PUBLISHED' ? 'success' : tpl.status === 'HIDDEN' ? 'neutral' : 'warning';
                  const statusLabel =
                    tpl.status === 'PUBLISHED' ? 'Đang xuất bản' : tpl.status === 'HIDDEN' ? 'Đã ẩn' : 'Bản nháp';

                  return (
                    <tr key={tpl.id} className="glass-row-hover">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 rounded-full shrink-0 border"
                            style={{ backgroundColor: tpl.cover.primaryColor, borderColor: 'var(--lg-hairline-strong)' }}
                          />
                          <div>
                            <Link to={`/admin/templates/${tpl.id}`} className="font-semibold hover:underline">
                              {tpl.name}
                            </Link>
                            <div className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                              {tpl.code} · {tpl.styleLabel}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-medium">{tpl.tier}</td>
                      <td className="py-3.5 px-3 text-xs" style={{ color: 'var(--lg-ink-secondary)' }}>
                        {OPENING_EFFECT_LABELS[tpl.openingEffect.type]}
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge label={statusLabel} tone={statusTone} />
                      </td>
                      <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                        <span className="font-semibold">{formatNumber(tpl.usageCount)}</span>
                      </td>
                      <td className="py-3.5 px-3 text-xs tabular-nums whitespace-nowrap" style={{ color: 'var(--lg-ink-muted)' }}>
                        {formatDateTime(tpl.updatedAt)}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link to={`/admin/templates/${tpl.id}`} className="glass-btn-secondary px-3 py-1.5 text-xs">
                            Sửa
                          </Link>
                          <button
                            type="button"
                            aria-label={tpl.status === 'PUBLISHED' ? `Ẩn mẫu ${tpl.name}` : `Xuất bản mẫu ${tpl.name}`}
                            title={tpl.status === 'PUBLISHED' ? 'Ẩn mẫu' : 'Xuất bản mẫu'}
                            onClick={() => toggleTemplateStatus(tpl.id)}
                            className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                          >
                            {tpl.status === 'PUBLISHED' ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={`Nhân bản mẫu ${tpl.name}`}
                            title="Nhân bản mẫu"
                            onClick={() => {
                              const copy = duplicateTemplate(tpl.id);
                              if (copy) navigate(`/admin/templates/${copy.id}`);
                            }}
                            className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((tpl) => {
              const statusTone =
                tpl.status === 'PUBLISHED' ? 'success' : tpl.status === 'HIDDEN' ? 'neutral' : 'warning';
              const statusLabel =
                tpl.status === 'PUBLISHED' ? 'Đang xuất bản' : tpl.status === 'HIDDEN' ? 'Đã ẩn' : 'Bản nháp';
              return (
                <div
                  key={tpl.id}
                  className="rounded-xl overflow-hidden flex flex-col justify-between"
                  style={{
                    border: '1px solid var(--lg-hairline-strong)',
                    backgroundColor: 'var(--lg-glass-surface-strong)',
                    boxShadow: 'inset 0 1px 0 var(--lg-specular-top)',
                  }}
                >
                  <Link
                    to={`/admin/templates/${tpl.id}`}
                    className="h-36 p-4 flex flex-col justify-between glass-border-b"
                    style={{ backgroundColor: tpl.cover.backgroundColor, color: tpl.cover.textColor }}
                  >
                    <div className="flex items-center justify-between text-xs font-code">
                      <span>{tpl.code}</span>
                      <span>{tpl.tier}</span>
                    </div>
                    <div className="text-center font-semibold text-base" style={{ color: tpl.cover.primaryColor }}>
                      {tpl.cover.sampleGroom} & {tpl.cover.sampleBride}
                    </div>
                  </Link>
                  <div className="p-4 space-y-3">
                    <div>
                      <Link to={`/admin/templates/${tpl.id}`} className="font-semibold text-sm hover:underline">
                        {tpl.name}
                      </Link>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <StatusBadge label={statusLabel} tone={statusTone} />
                        <span className="tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
                          {formatNumber(tpl.usageCount)} lượt
                        </span>
                      </div>
                    </div>
                    <div className="pt-2.5 glass-border-t flex items-center justify-between gap-2">
                      <Link to={`/admin/templates/${tpl.id}`} className="glass-btn-secondary px-3 py-1.5 text-xs">
                        Chỉnh sửa
                      </Link>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={tpl.status === 'PUBLISHED' ? `Ẩn mẫu ${tpl.name}` : `Xuất bản mẫu ${tpl.name}`}
                          onClick={() => toggleTemplateStatus(tpl.id)}
                          className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                        >
                          {tpl.status === 'PUBLISHED' ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={`Nhân bản mẫu ${tpl.name}`}
                          onClick={() => {
                            const copy = duplicateTemplate(tpl.id);
                            if (copy) navigate(`/admin/templates/${copy.id}`);
                          }}
                          className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
