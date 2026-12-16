import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { SubNavTabs } from '../../components/layout/SubNavTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';

const SETTINGS_TABS = [
  { to: '/admin/settings/general', label: 'Thương hiệu & Chung' },
  { to: '/admin/settings/payments', label: 'Kênh thanh toán' },
  { to: '/admin/settings/security', label: 'Bảo mật chủ sở hữu' },
];

export function SettingsPaymentsPage() {
  const { state, updatePaymentSettings } = useAdminStore();
  const [form, setForm] = useState(state.settings.payments);
  const [fee, setFee] = useState(String(state.settings.payments.gatewayFeePercent));
  const [days, setDays] = useState(String(state.settings.payments.refundWindowDays));
  const [reason, setReason] = useState('');

  useEffect(() => {
    setForm(state.settings.payments);
    setFee(String(state.settings.payments.gatewayFeePercent));
    setDays(String(state.settings.payments.refundWindowDays));
  }, [state.settings.payments]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void updatePaymentSettings({ ...form, gatewayFeePercent: Number(fee), refundWindowDays: Number(days), reason });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-bold leading-tight">Cài đặt kênh thanh toán</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
            Cấu hình tài khoản nhận VietQR, tự động đối soát SePay, phí cổng thanh toán và chính sách hoàn tiền.
          </p>
        </div>

        <SubNavTabs items={SETTINGS_TABS} />
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-5 sm:p-6 space-y-6 max-w-4xl">
        <label className="block text-xs font-semibold">Lý do thay đổi<input required value={reason} onChange={event => setReason(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2 text-sm" maxLength={500} /></label>
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold">Tài khoản nhận chuyển khoản VietQR</h2>
            <StatusBadge
              label={form.sepayEnabled ? 'Tiếp nhận webhook SePay đã cấu hình' : 'Đối soát thủ công'}
              tone={form.sepayEnabled ? 'success' : 'warning'}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-semibold">Mã BIN ngân hàng (6 số)<input pattern="[0-9]{6}" maxLength={6} required={form.sepayEnabled} value={form.bankBin || ''} onChange={event => setForm(previous => ({ ...previous, bankBin: event.target.value.replace(/\D/g, '') }))} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label>
            <div>
              <label htmlFor="field-settingspaymentspage-1" className="block text-xs font-semibold mb-1.5">Ngân hàng thụ hưởng</label>
              <input id="field-settingspaymentspage-1"
                type="text"
                value={form.bankName}
                onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="field-settingspaymentspage-2" className="block text-xs font-semibold mb-1.5">Số tài khoản</label>
              <input id="field-settingspaymentspage-2"
                type="text"
                value={form.accountNumber}
                onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm font-code tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="field-settingspaymentspage-3" className="block text-xs font-semibold mb-1.5">Tên chủ tài khoản</label>
              <input id="field-settingspaymentspage-3"
                type="text"
                value={form.accountHolder}
                onChange={(e) => setForm((f) => ({ ...f, accountHolder: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm uppercase"
              />
            </div>

            <div>
              <label htmlFor="field-settingspaymentspage-4" className="block text-xs font-semibold mb-1.5">Tiền tố nội dung chuyển khoản</label>
              <input id="field-settingspaymentspage-4"
                type="text"
                value={form.transferPrefix}
                onChange={(e) => setForm((f) => ({ ...f, transferPrefix: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm font-code"
              />
            </div>
          </div>
        </div>

        <div className="pt-5 border-t space-y-4" style={{ borderColor: 'var(--lg-hairline)' }}>
          <h2 className="text-lg font-semibold">Webhook tự động & Phí giao dịch</h2>
          <p className="text-sm">Để tạo đơn VietQR, hãy điền đủ mã BIN, ngân hàng, số tài khoản và chủ tài khoản. Khi tắt SePay, quản trị viên cần kiểm tra chứng từ để xác nhận đơn mới.</p>
          <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.sepayEnabled}
              onChange={(e) => setForm((f) => ({ ...f, sepayEnabled: e.target.checked }))}
              className="h-4 w-4 glass-check"
            />
            <span>Kích hoạt nhận thông báo biến động số dư tự động (SePay Webhook)</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="field-settingspaymentspage-5" className="block text-xs font-semibold mb-1.5">Đường dẫn Webhook nhận giao dịch</label>
              <input id="field-settingspaymentspage-5"
                type="url"
                value={form.webhookUrl}
                onChange={(e) => setForm((f) => ({ ...f, webhookUrl: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm font-code"
              />
            </div>

            <div>
              <label htmlFor="field-settingspaymentspage-6" className="block text-xs font-semibold mb-1.5">Phí cổng dự kiến (%)</label>
              <input id="field-settingspaymentspage-6"
                type="number"
                step="0.01"
                required
                min={0}
                max={10}
                value={fee}
                onChange={e => setFee(e.target.value)}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <p className="text-sm">Phí ước tính chỉ hiển thị trong quản trị. Đơn mới áp dụng tài khoản nhận, mức phí dự kiến và thời hạn hoàn tiền tại lúc tạo đơn.</p>
          <div className="max-w-xs">
            <label htmlFor="field-settingspaymentspage-7" className="block text-xs font-semibold mb-1.5">Thời hạn hỗ trợ hoàn tiền (ngày)</label>
            <input id="field-settingspaymentspage-7"
              type="number"
              min={1}
              max={365}
              required
              value={days}
              onChange={e => setDays(e.target.value)}
              className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="pt-4 border-t flex justify-end" style={{ borderColor: 'var(--lg-hairline)' }}>
          <button type="submit" className="glass-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-sm cursor-pointer">
            <Save className="h-4 w-4" />
            Lưu cấu hình thanh toán
          </button>
        </div>
      </form>
    </div>
  );
}
