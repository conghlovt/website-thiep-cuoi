import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import type { AdminPlan } from '../../types/admin';

export function PlanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, updatePlan } = useAdminStore();

  const plan = state.plans.find((p) => p.code === id?.toUpperCase());
  const [draft, setDraft] = useState<AdminPlan | undefined>(() => (plan ? structuredClone(plan) : undefined));
  const [newFeature, setNewFeature] = useState('');

  useEffect(() => {
    if (plan) setDraft(structuredClone(plan));
  }, [plan]);

  if (!plan || !draft) {
    return (
      <div className="glass-panel p-8 text-center">
        <h1 className="text-xl font-bold">Không tìm thấy gói dịch vụ</h1>
        <Link to="/admin/plans" className="glass-btn-secondary mt-4 inline-flex px-4 py-2 text-sm">
          Quay về danh sách gói
        </Link>
      </div>
    );
  }

  const handleSave = () => {
    updatePlan(plan.code, draft);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/plans"
            aria-label="Quay về gói và giá"
            className="glass-btn-secondary h-9 w-9 inline-flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-[1.75rem] font-bold leading-snug break-words">Cấu hình {draft.name}</h1>
            <p className="mt-0.5 text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
              Mã gói: {draft.code}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="glass-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-sm cursor-pointer"
        >
          <Save className="h-4 w-4" />
          Lưu cấu hình gói
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 glass-panel p-5 sm:p-6 space-y-5">
          <h2 className="text-lg font-semibold">Thông số giá & Hạn mức tài nguyên</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Tên hiển thị gói</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((p) => (p ? { ...p, name: e.target.value } : p))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Nhãn nổi bật</label>
              <input
                type="text"
                value={draft.badge || ''}
                onChange={(e) => setDraft((p) => (p ? { ...p, badge: e.target.value } : p))}
                placeholder="Ví dụ: Phổ biến nhất"
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Giá bán thực tế (VND)</label>
              <input
                type="number"
                value={draft.priceVnd}
                onChange={(e) => setDraft((p) => (p ? { ...p, priceVnd: Number(e.target.value) || 0 } : p))}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Giá niêm yết gốc (VND)</label>
              <input
                type="number"
                value={draft.originalPriceVnd || 0}
                onChange={(e) =>
                  setDraft((p) => (p ? { ...p, originalPriceVnd: Number(e.target.value) || undefined } : p))
                }
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Thời hạn lưu trữ</label>
              <input
                type="text"
                value={draft.storageDuration}
                onChange={(e) => setDraft((p) => (p ? { ...p, storageDuration: e.target.value } : p))}
                className="glass-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Số ảnh tối đa</label>
              <input
                type="number"
                value={draft.maxPhotos}
                onChange={(e) => setDraft((p) => (p ? { ...p, maxPhotos: Number(e.target.value) || 0 } : p))}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Số thiệp tối đa</label>
              <input
                type="number"
                value={draft.maxInvitations}
                onChange={(e) => setDraft((p) => (p ? { ...p, maxInvitations: Number(e.target.value) || 1 } : p))}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Giới hạn lượt xem</label>
              <input
                type="number"
                value={draft.maxViews}
                onChange={(e) => setDraft((p) => (p ? { ...p, maxViews: Number(e.target.value) || 0 } : p))}
                className="glass-input w-full px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Mô tả ngắn</label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft((p) => (p ? { ...p, subtitle: e.target.value } : p))}
              className="glass-input w-full px-3.5 py-2 text-sm"
            />
          </div>

          <div className="pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ borderColor: 'var(--lg-hairline)' }}>
            {(
              [
                { key: 'isPopular', label: 'Đánh dấu gói phổ biến nhất' },
                { key: 'removeWatermark', label: 'Cho phép tắt watermark' },
                { key: 'customMusic', label: 'Hỗ trợ nhạc nền riêng' },
                { key: 'giftQrEnabled', label: 'Bật hộp mừng cưới VietQR' },
                { key: 'rsvpExport', label: 'Cho phép xuất danh sách RSVP' },
              ] as const
            ).map((toggle) => (
              <label key={toggle.key} className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(draft[toggle.key])}
                  onChange={(e) =>
                    setDraft((p) => (p ? { ...p, [toggle.key]: e.target.checked } : p))
                  }
                  className="h-4 w-4 glass-check"
                />
                <span>{toggle.label}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 glass-panel p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold">Danh sách quyền lợi hiển thị</h2>
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Nội dung quyền lợi mới"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              placeholder="Thêm dòng quyền lợi mới..."
              className="glass-input flex-1 px-3.5 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!newFeature.trim()) return;
                setDraft((p) => (p ? { ...p, features: [...p.features, newFeature.trim()] } : p));
                setNewFeature('');
              }}
              className="glass-btn-secondary inline-flex items-center gap-1 px-3.5 py-2 text-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm
            </button>
          </div>

          <ul className="glass-divide">
            {draft.features.map((feat, idx) => (
              <li key={idx} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <span>{feat}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) =>
                      p ? { ...p, features: p.features.filter((_, i) => i !== idx) } : p
                    )
                  }
                  className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Xóa quyền lợi"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
