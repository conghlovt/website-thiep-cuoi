import { Link } from 'react-router-dom';
import { Check, Minus, Settings2 } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatNumber, formatVnd } from '../../utils/formatters';

export function PlansListPage() {
  const { state } = useAdminStore();

  const countCustomersByPlan = (code: string) =>
    state.customers.filter((c) => c.currentPlan === code).length;

  return (
    <div className="space-y-6">
      <h1 className="text-[1.75rem] font-bold leading-tight">Gói & giá</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {state.plans.map((plan) => (
          <section key={plan.code} className="glass-panel p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{plan.name}</h2>
                <span className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                  {plan.badge || plan.code}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tabular-nums whitespace-nowrap">
                  {plan.priceVnd === 0 ? 'Miễn phí' : formatVnd(plan.priceVnd)}
                </span>
                {plan.originalPriceVnd ? (
                  <span className="text-sm line-through tabular-nums whitespace-nowrap" style={{ color: 'var(--lg-ink-muted)' }}>
                    {formatVnd(plan.originalPriceVnd)}
                  </span>
                ) : null}
              </div>

              <div className="mt-1 text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Lưu trữ {plan.storageDuration} · {countCustomersByPlan(plan.code)} khách đang dùng
              </div>

              <ul className="mt-4 pt-4 glass-border-t space-y-2 text-sm">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--lg-ink-muted)' }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 pt-4 glass-border-t flex justify-end">
              <Link
                to={`/admin/plans/${plan.code}`}
                className="glass-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Chỉnh sửa gói
              </Link>
            </div>
          </section>
        ))}
      </div>

      <section className="glass-panel p-5 sm:p-6">
        <h2 className="text-lg font-semibold mb-4">Bảng đối chiếu quyền lợi</h2>
        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full min-w-[660px] text-left border-collapse text-sm">
            <thead>
              <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                <th className="py-3 pr-4">Quyền lợi</th>
                {state.plans.map((p) => (
                  <th key={p.code} className="py-3 px-4 text-center">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="glass-divide">
              <tr>
                <td className="py-3 pr-4 font-medium">Số lượng ảnh tối đa</td>
                {state.plans.map((p) => (
                  <td key={p.code} className="py-3 px-4 text-center tabular-nums">
                    {formatNumber(p.maxPhotos)} ảnh
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Số thiệp tạo được</td>
                {state.plans.map((p) => (
                  <td key={p.code} className="py-3 px-4 text-center tabular-nums">
                    {p.maxInvitations} thiệp
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Lượt xem tối đa</td>
                {state.plans.map((p) => (
                  <td key={p.code} className="py-3 px-4 text-center tabular-nums">
                    {formatNumber(p.maxViews)} lượt
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Kho mẫu áp dụng</td>
                {state.plans.map((p) => (
                  <td key={p.code} className="py-3 px-4 text-center text-xs">
                    {p.templateAccess}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Tắt watermark</td>
                {state.plans.map((p) => (
                  <td key={p.code} className="py-3 px-4 text-center">
                    {p.removeWatermark ? (
                      <Check className="h-4 w-4 mx-auto" style={{ color: 'var(--lg-ink)' }} />
                    ) : (
                      <Minus className="h-4 w-4 mx-auto" style={{ color: 'var(--lg-ink-muted)' }} />
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium">Nhạc riêng & Hộp mừng cưới QR</td>
                {state.plans.map((p) => (
                  <td key={p.code} className="py-3 px-4 text-center">
                    {p.giftQrEnabled ? (
                      <Check className="h-4 w-4 mx-auto" style={{ color: 'var(--lg-ink)' }} />
                    ) : (
                      <Minus className="h-4 w-4 mx-auto" style={{ color: 'var(--lg-ink-muted)' }} />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
