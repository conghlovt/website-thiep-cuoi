import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import { SubNavTabs } from '../../components/layout/SubNavTabs';

const SETTINGS_TABS = [
  { to: '/admin/settings/general', label: 'Thương hiệu & Chung' },
  { to: '/admin/settings/payments', label: 'Kênh thanh toán' },
  { to: '/admin/settings/security', label: 'Bảo mật chủ sở hữu' },
];

export function SettingsGeneralPage() {
  const { state, updateGeneralSettings } = useAdminStore();
  const [form, setForm] = useState(state.settings.general);

  useEffect(() => {
    setForm(state.settings.general);
  }, [state.settings.general]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateGeneralSettings(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-bold leading-tight">Cài đặt thương hiệu & Chung</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
            Quản lý tên hiển thị thương hiệu, tên miền xuất bản thiệp và kênh hỗ trợ khách hàng.
          </p>
        </div>

        <SubNavTabs items={SETTINGS_TABS} />
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-5 sm:p-6 space-y-6 max-w-4xl">
        <div>
          <h2 className="text-lg font-semibold mb-4">Nhận diện & Tên miền xuất bản</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Tên thương hiệu</label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Tên miền xuất bản thiệp mặc định</label>
              <input
                type="text"
                value={form.publicDomain}
                onChange={(e) => setForm((f) => ({ ...f, publicDomain: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm font-code"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Khẩu hiệu (Tagline)</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="pt-5 border-t" style={{ borderColor: 'var(--lg-hairline)' }}>
          <h2 className="text-lg font-semibold mb-4">Kênh hỗ trợ & Watermark</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Hotline / Zalo hỗ trợ</label>
              <input
                type="text"
                value={form.supportPhone}
                onChange={(e) => setForm((f) => ({ ...f, supportPhone: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Email chăm sóc khách hàng</label>
              <input
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm((f) => ({ ...f, supportEmail: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Liên kết Zalo OA</label>
              <input
                type="url"
                value={form.zaloOaUrl}
                onChange={(e) => setForm((f) => ({ ...f, zaloOaUrl: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Nội dung watermark gói Miễn phí</label>
              <input
                type="text"
                value={form.freeWatermarkText}
                onChange={(e) => setForm((f) => ({ ...f, freeWatermarkText: e.target.value }))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <label className="mt-5 inline-flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.maintenanceMode}
              onChange={(e) => setForm((f) => ({ ...f, maintenanceMode: e.target.checked }))}
              className="h-4 w-4 glass-check"
            />
            <span>Bật chế độ bảo trì trang tạo thiệp công khai (giữ nguyên thiệp đã xuất bản)</span>
          </label>
        </div>

        <div className="pt-4 border-t flex justify-end" style={{ borderColor: 'var(--lg-hairline)' }}>
          <button type="submit" className="glass-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-sm cursor-pointer">
            <Save className="h-4 w-4" />
            Lưu cài đặt chung
          </button>
        </div>
      </form>
    </div>
  );
}
