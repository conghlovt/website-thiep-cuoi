import { TablePager, useTablePage, exportRecordRows } from '../../components/ui/TablePager';
import { useMemo, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { formatShortDate, formatVnd } from '../../utils/formatters';
import { SubNavTabs } from '../../components/layout/SubNavTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ReasonAction } from '../../components/ui/ReasonAction';

const FINANCE_TABS = [
  { to: '/admin/finance', label: 'Tổng quan dòng tiền', end: true },
  { to: '/admin/finance/expenses', label: 'Chi phí vận hành' },
  { to: '/admin/finance/funding', label: 'Vốn đưa vào dự án' },
];

export function FinanceFundingPage() {
  const { state, addFunding, deleteFunding } = useAdminStore();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'CAPITAL_IN' | 'CAPITAL_RETURN'>('CAPITAL_IN');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [source, setSource] = useState('Tài khoản cá nhân — Chủ sở hữu');
  const [note, setNote] = useState('');
  const [evidence, setEvidence] = useState(''), [reason, setReason] = useState(''), [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [formError, setFormError] = useState('');

  const summary = useMemo(() => {
    const totalIn = state.fundings
      .filter((f) => f.type === 'CAPITAL_IN')
      .reduce((s, f) => s + f.amountVnd, 0);
    const totalReturn = state.fundings
      .filter((f) => f.type === 'CAPITAL_RETURN')
      .reduce((s, f) => s + f.amountVnd, 0);
    const remainingCapital = totalIn - totalReturn;
    return { totalIn, totalReturn, remainingCapital };
  }, [state.fundings]);

  const page = useTablePage(state.fundings, '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim()) {
      setFormError('Vui lòng nhập nội dung đợt góp hoặc hoàn vốn.');
      return;
    }
    if (!Number.isSafeInteger(num) || num <= 0) {
      setFormError('Số tiền phải lớn hơn 0.');
      return;
    }
    setFormError('');
    const saved = await addFunding({
      title: title.trim(),
      type,
      amountVnd: num,
      date,
      source: source.trim() || 'Chủ sở hữu',
      note: note.trim() || 'Ghi nhận thủ công',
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
        <h1 className="text-[1.75rem] font-bold leading-tight">Vốn đưa vào dự án</h1>
        <SubNavTabs items={FINANCE_TABS} />
      </div>

      <section className="glass-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 glass-border-b">
          <div className="flex flex-wrap items-baseline gap-8">
            <div>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Tổng vốn đã đưa vào
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
                {formatVnd(summary.totalIn)}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Đã thu hồi về cá nhân
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
                {formatVnd(summary.totalReturn)}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Vốn ròng còn trong dự án
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums whitespace-nowrap">
                {formatVnd(summary.remainingCapital)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm cursor-pointer shrink-0"
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? 'Đóng' : 'Thêm đợt vốn'}
          </button>
        </div>

        {showForm ? (
          <form onSubmit={handleSubmit} className="pb-5 glass-border-b grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <label className="text-xs font-semibold">Chứng từ nguồn vốn<input required maxLength={2000} value={evidence} onChange={event => setEvidence(event.target.value)} className="glass-input block w-full mt-1 px-3 py-2 text-sm" /></label>
            <label className="text-xs font-semibold">Lý do ghi nhận<input required maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} className="glass-input block w-full mt-1 px-3 py-2 text-sm" /></label>
            <div>
              <label htmlFor="field-financefundingpage-1" className="block text-xs font-medium mb-1">Loại giao dịch</label>
              <select id="field-financefundingpage-1"
                value={type}
                onChange={(e) => setType(e.target.value as 'CAPITAL_IN' | 'CAPITAL_RETURN')}
                className="glass-input w-full px-3 py-2 text-sm"
              >
                <option value="CAPITAL_IN">Đưa thêm vốn vào</option>
                <option value="CAPITAL_RETURN">Rút / Hoàn vốn</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="field-financefundingpage-2" className="block text-xs font-medium mb-1">Tiêu đề đợt vốn</label>
              <input id="field-financefundingpage-2"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Vd: Bổ sung vốn chạy Tết 2027"
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="field-financefundingpage-3" className="block text-xs font-medium mb-1">Số tiền (VND)</label>
              <input id="field-financefundingpage-3"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="5000000"
                className="glass-input w-full px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Ngày thực hiện"
                className="glass-input flex-1 px-3 py-2 text-sm tabular-nums"
              />
              <button type="submit" className="glass-btn-primary px-4 py-2 text-sm cursor-pointer whitespace-nowrap">
                Lưu
              </button>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <input
                type="text"
                aria-label="Nguồn tiền"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Nguồn tiền..."
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <input
                type="text"
                aria-label="Ghi chú đợt vốn"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú (tùy chọn)..."
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            {formError ? (
              <p className="sm:col-span-2 lg:col-span-5 text-xs font-medium" style={{ color: 'var(--lg-danger)' }}>
                {formError}
              </p>
            ) : null}
          </form>
        ) : null}

        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full min-w-[660px] text-left border-collapse text-sm">
            <thead>
              <tr className="glass-border-b text-xs font-medium" style={{ color: 'var(--lg-ink-muted)' }}>
                <th className="py-3 pr-4">Nội dung & Nguồn vốn</th>
                <th className="py-3 px-3">Loại</th>
                <th className="py-3 px-3">Ngày</th>
                <th className="py-3 px-3 text-right">Số tiền</th>
                <th className="py-3 pl-3 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="glass-divide">
              {page.items.map((fun) => (
                <tr key={fun.id} className="glass-row-hover">
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold">{fun.title}</div>
                    <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                      {fun.source} · {fun.note}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge
                      label={fun.type === 'CAPITAL_IN' ? 'Đưa vốn vào' : 'Hoàn vốn'}
                      tone={fun.type === 'CAPITAL_IN' ? 'info' : 'success'}
                    />
                  </td>
                  <td className="py-3.5 px-3 text-xs tabular-nums whitespace-nowrap" style={{ color: 'var(--lg-ink-muted)' }}>
                    {formatShortDate(fun.date)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                    {fun.type === 'CAPITAL_IN' ? '+' : '-'}
                    {formatVnd(fun.amountVnd)}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <ReasonAction label="Đảo bản ghi vốn" onConfirm={reason => deleteFunding(fun.id, reason)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <TablePager page={page} fileName="lovea-FinanceFundingPage" exportRows={exportRecordRows(state.fundings)} />
    </div>
  );
}
