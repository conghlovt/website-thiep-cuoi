import { TablePager, useTablePage, exportRecordRows } from '../../components/ui/TablePager';
import { useMemo, useState } from 'react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatDateTime, formatVnd } from '../../utils/formatters';
import { SubNavTabs } from '../../components/layout/SubNavTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { GlassSegmented } from '../../components/ui/GlassSegmented';
import type { FinanceLedgerEntry } from '../../types/admin';

const FINANCE_TABS = [
  { to: '/admin/finance', label: 'Tổng quan dòng tiền', end: true },
  { to: '/admin/finance/expenses', label: 'Chi phí vận hành' },
  { to: '/admin/finance/funding', label: 'Vốn đưa vào dự án' },
];

export function FinanceOverviewPage() {
  const { state } = useAdminStore();
  const [ledgerType, setLedgerType] = useState<'ALL' | FinanceLedgerEntry['type']>('ALL');

  const summary = useMemo(() => {
    const collectedRevenue = state.ledgerEntries
      .filter((e) => e.type === 'REVENUE')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const totalRefunds = state.ledgerEntries
      .filter((e) => e.type === 'REFUND')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const totalPaymentFees = state.ledgerEntries
      .filter((e) => e.type === 'PAYMENT_FEE')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const paidExpenses = state.expenses
      .filter((e) => e.status === 'PAID')
      .reduce((sum, e) => sum + e.amountVnd, 0);
    const capitalIn = state.fundings
      .filter((f) => f.type === 'CAPITAL_IN')
      .reduce((sum, f) => sum + f.amountVnd, 0);
    const capitalReturn = state.fundings
      .filter((f) => f.type === 'CAPITAL_RETURN')
      .reduce((sum, f) => sum + f.amountVnd, 0);

    const netOperatingProfit = collectedRevenue - totalRefunds - totalPaymentFees - paidExpenses;
    const netOwnerCapital = capitalIn - capitalReturn;
    const actualCashBalance = netOperatingProfit + netOwnerCapital;

    return {
      collectedRevenue,
      totalRefunds,
      totalPaymentFees,
      paidExpenses,
      netOwnerCapital,
      netOperatingProfit,
      actualCashBalance,
    };
  }, [state.expenses, state.fundings, state.ledgerEntries]);

  const filteredLedger = useMemo(() => {
    if (ledgerType === 'ALL') return state.ledgerEntries;
    return state.ledgerEntries.filter((e) => e.type === ledgerType);
  }, [ledgerType, state.ledgerEntries]);

  const page = useTablePage(filteredLedger, ledgerType);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[1.75rem] font-bold leading-tight">Tài chính</h1>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
            Sổ thu chi từ dữ liệu đã ghi nhận
          </p>
        </div>

        <SubNavTabs items={FINANCE_TABS} />
      </div>

      {/* Clean 6-item Accounting Summary Strip */}
      <section className="glass-panel p-5 sm:p-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
          <div>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Tiền bán hàng đã thu
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
              {formatVnd(summary.collectedRevenue)}
            </div>
          </div>

          <div>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Hoàn tiền & Phí cổng thanh toán
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
              -{formatVnd(summary.totalRefunds + summary.totalPaymentFees)}
            </div>
            <div className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
              Hoàn {formatVnd(summary.totalRefunds)} · Phí {formatVnd(summary.totalPaymentFees)}
            </div>
          </div>

          <div>
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Chi phí vận hành đã chi
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
              -{formatVnd(summary.paidExpenses)}
            </div>
          </div>

          <div className="pt-4 glass-border-t">
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Lãi ròng vận hành
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
              {formatVnd(summary.netOperatingProfit)}
            </div>
          </div>

          <div className="pt-4 glass-border-t">
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Vốn chủ sở hữu còn trong dự án
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
              {formatVnd(summary.netOwnerCapital)}
            </div>
          </div>

          <div className="pt-4 glass-border-t">
            <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
              Số dư quỹ thực tế hiện có
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
              {formatVnd(summary.actualCashBalance)}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Ledger Table */}
      <section className="glass-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 glass-border-b">
          <h2 className="text-lg font-semibold">Sổ cái giao dịch ({filteredLedger.length})</h2>
          <GlassSegmented
            ariaLabel="Lọc sổ cái giao dịch"
            value={ledgerType}
            onChange={setLedgerType}
            options={[
              { id: 'ALL', label: 'Tất cả' },
              { id: 'REVENUE', label: 'Tiền thu' },
              { id: 'REFUND', label: 'Hoàn tiền' },
              { id: 'PAYMENT_FEE', label: 'Phí thanh toán' },
              { id: 'EXPENSE', label: 'Chi phí' },
              { id: 'CAPITAL_IN', label: 'Góp vốn' },
              { id: 'CAPITAL_RETURN', label: 'Hoàn vốn' },
              { id: 'REVERSAL', label: 'Đảo bút toán' },
            ]}
          />
        </div>

        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6 mt-2">
          <table className="w-full min-w-[660px] text-left border-collapse text-sm">
            <thead>
              <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                <th className="py-3 pr-4">Diễn giải & Tham chiếu</th>
                <th className="py-3 px-3">Loại</th>
                <th className="py-3 px-3">Thời gian</th>
                <th className="py-3 pl-3 text-right">Số tiền</th>
              </tr>
            </thead>
            <tbody className="glass-divide">
              {page.items.map((entry) => {
                const isCredit = entry.cashDirection !== undefined ? entry.cashDirection > 0 : ['REVENUE', 'CAPITAL_IN'].includes(entry.type);
                return (
                  <tr key={entry.id} className="glass-row-hover">
                    <td className="py-3.5 pr-4">
                      <div className="font-medium">{entry.label}</div>
                      <div className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                        {entry.reference}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge
                        label={
                          entry.type === 'REVENUE'
                            ? 'Thu bán hàng'
                            : entry.type === 'REFUND'
                              ? 'Hoàn tiền'
                              : entry.type === 'PAYMENT_FEE' ? 'Phí thanh toán' : entry.type === 'EXPENSE' ? 'Chi phí' : entry.type === 'CAPITAL_IN' ? 'Góp vốn' : entry.type === 'CAPITAL_RETURN' ? 'Hoàn vốn' : 'Đảo bản ghi'
                        }
                        tone={entry.type === 'REVENUE' ? 'success' : entry.type === 'REFUND' ? 'danger' : 'warning'}
                      />
                    </td>
                    <td className="py-3.5 px-3 text-xs tabular-nums whitespace-nowrap" style={{ color: 'var(--lg-ink-muted)' }}>
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td
                      className="py-3.5 pl-3 text-right font-semibold tabular-nums whitespace-nowrap"
                      style={{ color: isCredit ? 'var(--lg-ink)' : 'var(--lg-ink-secondary)' }}
                    >
                      {isCredit ? '+' : '-'}
                      {formatVnd(entry.amountVnd)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <TablePager page={page} fileName="lovea-FinanceOverviewPage" exportRows={exportRecordRows(filteredLedger)} />
    </div>
  );
}
