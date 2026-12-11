import { TablePager, useTablePage, exportRecordRows } from '../../components/ui/TablePager';
import { useMemo, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { ExpenseCategory } from '../../types/admin';
import { formatShortDate, formatVnd } from '../../utils/formatters';
import { SubNavTabs } from '../../components/layout/SubNavTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ReasonAction } from '../../components/ui/ReasonAction';

const FINANCE_TABS = [
  { to: '/admin/finance', label: 'Tổng quan dòng tiền', end: true },
  { to: '/admin/finance/expenses', label: 'Chi phí vận hành' },
  { to: '/admin/finance/funding', label: 'Vốn đưa vào dự án' },
];

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  INFRASTRUCTURE: 'Hạ tầng & Server',
  DOMAIN_EMAIL: 'Tên miền & Email',
  MARKETING: 'Quảng cáo & Tiếp thị',
  LICENSE_MEDIA: 'Bản quyền font & nhạc',
  OTHER: 'Chi phí khác',
};

export function FinanceExpensesPage() {
  const { state, addExpense, toggleExpenseStatus, deleteExpense } = useAdminStore();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('INFRASTRUCTURE');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [note, setNote] = useState('');
  const [expenseStatus, setExpenseStatus] = useState<'PAID' | 'SCHEDULED'>('PAID');
  const [evidence, setEvidence] = useState(''), [reason, setReason] = useState(''), [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [formError, setFormError] = useState('');

  const totals = useMemo(() => {
    const paid = state.expenses.filter((e) => e.status === 'PAID').reduce((s, e) => s + e.amountVnd, 0);
    const scheduled = state.expenses
      .filter((e) => e.status === 'SCHEDULED')
      .reduce((s, e) => s + e.amountVnd, 0);
    return { paid, scheduled };
  }, [state.expenses]);

  const page = useTablePage(state.expenses, '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim()) {
      setFormError('Vui lòng nhập tên khoản chi phí.');
      return;
    }
    if (!Number.isSafeInteger(num) || num <= 0) {
      setFormError('Số tiền chi phí phải lớn hơn 0.');
      return;
    }
    setFormError('');
    const saved = await addExpense({
      title: title.trim(),
      category,
      amountVnd: num,
      date,
      status: expenseStatus,
      note: note.trim() || 'Ghi nhận từ cổng quản trị',
      evidence, reason, requestId,
    });
    if (!saved) return;
    setEvidence(''); setReason(''); setRequestId(crypto.randomUUID());
    setTitle('');
    setAmount('');
    setNote('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.75rem] font-bold leading-tight">Chi phí vận hành</h1>
        <SubNavTabs items={FINANCE_TABS} />
      </div>

      <section className="glass-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 glass-border-b">
          <div className="flex flex-wrap items-baseline gap-8">
            <div>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Đã thanh toán
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
                {formatVnd(totals.paid)}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Dự kiến sắp chi
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
                {formatVnd(totals.scheduled)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm cursor-pointer"
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? 'Đóng' : 'Thêm khoản chi'}
          </button>
        </div>

        {showForm ? (
          <form onSubmit={handleSubmit} className="pb-5 glass-border-b grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <label className="text-xs font-semibold">Trạng thái chi<select value={expenseStatus} onChange={event => setExpenseStatus(event.target.value as 'PAID' | 'SCHEDULED')} className="glass-input block w-full mt-1 px-3 py-2 text-sm"><option value="PAID">Đã chi</option><option value="SCHEDULED">Dự kiến</option></select></label>
            <label className="text-xs font-semibold">Chứng từ chi phí<input required={expenseStatus === 'PAID'} maxLength={2000} value={evidence} onChange={event => setEvidence(event.target.value)} className="glass-input block w-full mt-1 px-3 py-2 text-sm" /></label>
            <label className="text-xs font-semibold">Lý do ghi nhận<input required maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} className="glass-input block w-full mt-1 px-3 py-2 text-sm" /></label>
            <div className="lg:col-span-2">
              <label htmlFor="field-financeexpensespage-1" className="block text-xs font-medium mb-1">Tên khoản chi</label>
              <input id="field-financeexpensespage-1"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Vd: Gia hạn SSL & Server backup"
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="field-financeexpensespage-2" className="block text-xs font-medium mb-1">Danh mục</label>
              <select id="field-financeexpensespage-2"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="glass-input w-full px-3 py-2 text-sm"
              >
                {(Object.keys(CATEGORY_LABELS) as ExpenseCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="field-financeexpensespage-3" className="block text-xs font-medium mb-1">Số tiền (VND)</label>
              <input id="field-financeexpensespage-3"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500000"
                className="glass-input w-full px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Ngày chi"
                className="glass-input flex-1 px-3 py-2 text-sm tabular-nums"
              />
              <button type="submit" className="glass-btn-primary px-4 py-2 text-sm cursor-pointer whitespace-nowrap">
                Lưu
              </button>
            </div>

            <div className="sm:col-span-2 lg:col-span-5">
              <input
                type="text"
                aria-label="Ghi chú khoản chi"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú (tùy chọn)..."
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
              {formError ? (
                <p className="mt-1.5 text-xs font-medium" style={{ color: 'var(--lg-danger)' }}>
                  {formError}
                </p>
              ) : null}
            </div>
          </form>
        ) : null}

        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full min-w-[660px] text-left border-collapse text-sm">
            <thead>
              <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                <th className="py-3 pr-4">Khoản chi</th>
                <th className="py-3 px-3">Danh mục</th>
                <th className="py-3 px-3">Ngày</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-3 text-right">Số tiền</th>
                <th className="py-3 pl-3 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="glass-divide">
              {page.items.map((exp) => (
                <tr key={exp.id} className="glass-row-hover">
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold">{exp.title}</div>
                    <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                      {exp.note}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-xs">{CATEGORY_LABELS[exp.category]}</td>
                  <td className="py-3.5 px-3 text-xs tabular-nums whitespace-nowrap" style={{ color: 'var(--lg-ink-muted)' }}>
                    {formatShortDate(exp.date)}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge label={exp.status === 'PAID' ? 'Đã chi' : 'Dự kiến'} tone={exp.status === 'PAID' ? 'success' : 'warning'} />{exp.status === 'SCHEDULED' && <ReasonAction label="Ghi nhận đã chi" requireEvidence onConfirm={(reason, evidence) => toggleExpenseStatus(exp.id, reason, evidence)} />}
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                    {formatVnd(exp.amountVnd)}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <ReasonAction label={exp.status === 'PAID' ? 'Đảo khoản chi' : 'Hủy dự kiến'} onConfirm={reason => deleteExpense(exp.id, reason)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <TablePager page={page} fileName="lovea-FinanceExpensesPage" exportRows={exportRecordRows(state.expenses)} />
    </div>
  );
}
