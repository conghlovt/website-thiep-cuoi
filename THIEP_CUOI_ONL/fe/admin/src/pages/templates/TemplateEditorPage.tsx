import { useEffect, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ImagePlus,
  Save,
  Trash2,
} from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import {
  DEFAULT_LAYOUT_SECTIONS,
  OPENING_EFFECT_LABELS,
  SCROLL_EFFECT_LABELS,
} from '../../data/templateConstants';
import type {
  AdminTemplate,
  OpeningEffectType,
  ScrollEffectPreset,
  TemplateCoverLayout,
} from '../../types/admin';
import { slugifyVietnamese } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { GlassSegmented } from '../../components/ui/GlassSegmented';
import { LiveInvitationStage } from '../../components/preview/LiveInvitationStage';

type EditorTab = 'COVER' | 'IMAGES' | 'LAYOUT' | 'MOTION';

function createBlankTemplate(): AdminTemplate {
  return {
    id: '',
    code: '',
    slug: 'mau-thiep-moi',
    name: 'Mẫu thiệp mới',
    source: 'LOVEA',
    styleLabel: 'Lãng mạn & Thanh lịch',
    status: 'DRAFT',
    isFeatured: false,
    usageCount: 0,
    viewsCount: 0,
    cover: {
      layoutVariant: 'ARCH_STUDIO',
      primaryColor: '#c81e45',
      secondaryColor: '#e2a3b7',
      backgroundColor: '#fcf6f8',
      textColor: '#25171d',
      envelopeGreeting: 'Trân trọng kính mời bạn tới dự lễ thành hôn',
      badgeText: 'LỄ THÀNH HÔN',
      sampleGroom: 'Anh Tú',
      sampleBride: 'Hương Giang',
      sampleDate: 'Chủ Nhật · 24.01.2027',
      sampleVenue: 'Trung tâm Tiệc cưới White Palace, TP.HCM',
    },
    demoImages: [],
    layoutSections: DEFAULT_LAYOUT_SECTIONS.map((s) => ({ ...s })),
    openingEffect: {
      type: 'ENVELOPE',
      durationMs: 950,
      ctaLabel: 'Mở thiệp mời',
      autoPlayMusic: true,
    },
    scrollEffect: {
      preset: 'FADE_UP',
      durationMs: 650,
      staggerMs: 100,
      repeatOnScroll: false,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function TemplateEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const { state, saveTemplate, notify, uploadImage } = useAdminStore();
  const navigate = useNavigate();

  const existing = id ? state.templates.find((t) => t.id === id) : undefined;
  const [draft, setDraft] = useState<AdminTemplate>(() =>
    existing ? structuredClone(existing) : createBlankTemplate()
  );
  const [activeTab, setActiveTab] = useState<EditorTab>('COVER');
  const [newImageLabel, setNewImageLabel] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (isNew) {
      setDraft(createBlankTemplate());
    } else if (existing) {
      setDraft(structuredClone(existing));
    }
  // A workspace refresh (including an image upload) must not erase an unsaved draft.
  }, [id, isNew]);

  if (!isNew && !existing) {
    return (
      <div className="glass-panel p-8 text-center">
        <h1 className="text-xl font-bold">Không tìm thấy mẫu thiệp</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
          Mẫu thiệp có mã "{id}" không tồn tại hoặc đã bị xóa.
        </p>
        <Link to="/admin/templates" className="glass-btn-secondary mt-4 inline-flex px-4 py-2 text-sm">
          Quay về kho mẫu
        </Link>
      </div>
    );
  }

  const handleSave = async (nextStatus?: AdminTemplate['status']) => {
    if (!reason.trim()) { notify('Nhập lý do tạo hoặc thay đổi mẫu thiệp.', 'warning'); return; }
    const finalSlug = draft.slug.trim() || slugifyVietnamese(draft.name) || 'mau-thiep';
    const payload: AdminTemplate = {
      ...draft,
      slug: finalSlug,
      status: nextStatus ?? draft.status,
    };
    const saved = await saveTemplate(payload, isNew, reason);
    if (!saved) return;
    if (isNew) {
      navigate(`/admin/templates/${saved.id}`, { replace: true });
    } else {
      setDraft(saved);
    }
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const sorted = [...draft.layoutSections].sort((a, b) => a.order - b.order);
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[targetIdx];
    sorted[targetIdx] = temp;
    const reordered = sorted.map((sec, idx) => ({ ...sec, order: idx + 1 }));
    setDraft((prev) => ({ ...prev, layoutSections: reordered }));
  };

  const handleUploadLocalDemo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 8 * 1024 * 1024) { notify('Chọn ảnh JPEG hoặc PNG tối đa 8 MB.', 'warning'); event.target.value = ''; return; }
    const uploaded = await uploadImage(file); event.target.value = '';
    if (!uploaded) return;
    setDraft(previous => ({ ...previous, demoImages: [...previous.demoImages, { id: uploaded.id, label: file.name.replace(/\.[^.]+$/, ''), url: uploaded.url, palette: [previous.cover.primaryColor, previous.cover.secondaryColor], aspect: 'portrait' }] }));
  };

  const handleAddImageByUrl = () => {
    if (!/^https?:\/\//i.test(newImageUrl.trim())) { notify('Nhập URL ảnh http hoặc https hợp lệ.', 'warning'); return; }
    const label = newImageLabel.trim() || `Ảnh demo #${draft.demoImages.length + 1}`;
    setDraft((prev) => ({
      ...prev,
      demoImages: [
        ...prev.demoImages,
        {
          id: `img-${Date.now()}`,
          label,
          url: newImageUrl.trim() || undefined,
          palette: [prev.cover.primaryColor, prev.cover.secondaryColor],
          aspect: 'portrait',
        },
      ],
    }));
    setNewImageLabel('');
    setNewImageUrl('');
  };

  const sortedSections = [...draft.layoutSections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <label className="block text-sm font-semibold">Lý do thay đổi mẫu<input required maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label>
      {draft.sourceProtected && <p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>Mẫu nguồn cố định: có thể sửa thông tin trong kho mẫu. Tạo mẫu mới để thay ảnh, bố cục và hiệu ứng.</p>}
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/admin/templates"
            aria-label="Quay về kho mẫu"
            className="glass-btn-secondary p-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-[1.75rem] font-bold leading-snug break-words">
                {isNew ? 'Tạo mẫu thiệp mới' : draft.name}
              </h1>
              <StatusBadge
                label={
                  draft.status === 'PUBLISHED'
                    ? 'Đang xuất bản'
                    : draft.status === 'HIDDEN'
                      ? 'Đã ẩn'
                      : 'Bản nháp'
                }
                tone={
                  draft.status === 'PUBLISHED'
                    ? 'success'
                    : draft.status === 'HIDDEN'
                      ? 'neutral'
                      : 'warning'
                }
              />
            </div>
            <p className="mt-0.5 text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
              {draft.code} · /{draft.slug}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => { void handleSave(draft.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED'); }}
            className="glass-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer"
          >
            {draft.status === 'PUBLISHED' ? (
              <>
                <EyeOff className="h-4 w-4" /> Ẩn mẫu
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" /> Xuất bản mẫu
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => { void handleSave(); }}
            className="glass-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-sm cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Lưu thay đổi
          </button>
        </div>
      </div>

      {/* Studio Split: Left Config + Right Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 glass-panel p-5 sm:p-6 min-w-0">
          {/* Sub-tabs inside editor */}
          <div className="pb-4 glass-border-b">
            <GlassSegmented
              ariaLabel="Nhóm cấu hình mẫu thiệp"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { id: 'COVER', label: 'Thông tin & Bìa' },
                { id: 'IMAGES', label: `Ảnh demo (${draft.demoImages.length})` },
                { id: 'LAYOUT', label: 'Bố cục khối' },
                { id: 'MOTION', label: 'Mở bìa & Cuộn' },
              ]}
            />
          </div>

          <fieldset disabled={Boolean(draft.sourceProtected) && activeTab !== 'COVER'} className="min-w-0 border-0 p-0 m-0">
          {/* Tab 1: Cover & Metadata */}
          {activeTab === 'COVER' ? (
            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="field-templateeditorpage-1" className="block text-xs font-semibold mb-1.5">Tên mẫu thiệp</label>
                  <input id="field-templateeditorpage-1"
                    type="text"
                    value={draft.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        name: nextName,
                        slug: isNew ? slugifyVietnamese(nextName) : prev.slug,
                      }));
                    }}
                    className="glass-input w-full px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="field-templateeditorpage-2" className="block text-xs font-semibold mb-1.5">Mã mẫu</label>
                  <input id="field-templateeditorpage-2"
                    type="text"
                    value={draft.code}
                    onChange={(e) => setDraft((p) => ({ ...p, code: e.target.value }))}
                    className="glass-input w-full px-3.5 py-2 text-sm font-code"
                  />
                </div>

                <div>
                  <label htmlFor="field-templateeditorpage-3" className="block text-xs font-semibold mb-1.5">Đường dẫn (Slug)</label>
                  <input id="field-templateeditorpage-3"
                    type="text"
                    value={draft.slug}
                    onChange={(e) => setDraft((p) => ({ ...p, slug: e.target.value }))}
                    className="glass-input w-full px-3.5 py-2 text-sm font-code"
                  />
                </div>


                <div>
                  <label htmlFor="field-templateeditorpage-5" className="block text-xs font-semibold mb-1.5">Phong cách</label>
                  <input id="field-templateeditorpage-5"
                    type="text"
                    value={draft.styleLabel}
                    onChange={(e) => setDraft((p) => ({ ...p, styleLabel: e.target.value }))}
                    className="glass-input w-full px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="field-templateeditorpage-6" className="block text-xs font-semibold mb-1.5">Kiểu bố cục bìa</label>
                  <select id="field-templateeditorpage-6"
                    disabled={Boolean(draft.sourceProtected)}
                    value={draft.cover.layoutVariant}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        cover: { ...p.cover, layoutVariant: e.target.value as TemplateCoverLayout },
                      }))
                    }
                    className="glass-input w-full px-3.5 py-2 text-sm"
                  >
                    <option value="SONG_HY">Song Hỷ Á Đông</option>
                    <option value="ARCH_STUDIO">Khung Vòm Studio</option>
                    <option value="EDITORIAL">Tạp Chí Editorial</option>
                    <option value="MINIMAL_TYPE">Tối Giản Typography</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t grid grid-cols-2 sm:grid-cols-4 gap-4" style={{ borderColor: 'var(--lg-hairline)' }}>
                {(
                  [
                    { key: 'primaryColor', label: 'Màu chính bìa', value: draft.cover.primaryColor },
                    { key: 'secondaryColor', label: 'Màu điểm nhấn', value: draft.cover.secondaryColor },
                    { key: 'backgroundColor', label: 'Màu nền thiệp', value: draft.cover.backgroundColor },
                    { key: 'textColor', label: 'Màu chữ', value: draft.cover.textColor },
                  ] as const
                ).map((swatch) => (
                  <div key={swatch.key}>
                    <span className="block text-xs font-semibold mb-1.5">{swatch.label}</span>
                    <label className="glass-input flex items-center gap-2.5 px-3 py-2 cursor-pointer focus-within:outline-2 focus-within:outline-[var(--lg-ink)] focus-within:outline-offset-2">
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 rounded-full shrink-0 border"
                        style={{
                          backgroundColor: swatch.value,
                          borderColor: 'var(--lg-hairline-strong)',
                        }}
                      />
                      <input
                        type="color"
                        disabled={Boolean(draft.sourceProtected)}
                        aria-label={swatch.label}
                        value={swatch.value}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            cover: { ...p.cover, [swatch.key]: e.target.value },
                          }))
                        }
                        className="sr-only"
                      />
                      <span
                        className="text-xs font-code tabular-nums uppercase"
                        style={{ color: 'var(--lg-ink)' }}
                      >
                        {swatch.value}
                      </span>
                    </label>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--lg-hairline)' }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><label className="text-xs font-semibold">Ngày cưới mẫu<input disabled={Boolean(draft.sourceProtected)} maxLength={200} value={draft.cover.sampleDate} onChange={event => setDraft(previous => ({ ...previous, cover: { ...previous.cover, sampleDate: event.target.value } }))} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label><label className="text-xs font-semibold">Địa điểm mẫu<input disabled={Boolean(draft.sourceProtected)} maxLength={255} value={draft.cover.sampleVenue} onChange={event => setDraft(previous => ({ ...previous, cover: { ...previous.cover, sampleVenue: event.target.value } }))} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label><label className="text-xs font-semibold">Tiêu đề trên bìa<input disabled={Boolean(draft.sourceProtected)} maxLength={200} value={draft.cover.badgeText} onChange={event => setDraft(previous => ({ ...previous, cover: { ...previous.cover, badgeText: event.target.value } }))} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="field-templateeditorpage-7" className="block text-xs font-semibold mb-1.5">Tên chú rể mẫu</label>
                    <input id="field-templateeditorpage-7"
                      type="text"
                      disabled={Boolean(draft.sourceProtected)}
                      value={draft.cover.sampleGroom}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, cover: { ...p.cover, sampleGroom: e.target.value } }))
                      }
                      className="glass-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-templateeditorpage-8" className="block text-xs font-semibold mb-1.5">Tên cô dâu mẫu</label>
                    <input id="field-templateeditorpage-8"
                      type="text"
                      disabled={Boolean(draft.sourceProtected)}
                      value={draft.cover.sampleBride}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, cover: { ...p.cover, sampleBride: e.target.value } }))
                      }
                      className="glass-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="field-templateeditorpage-9" className="block text-xs font-semibold mb-1.5">Lời chào trên bìa mở màn</label>
                  <input id="field-templateeditorpage-9"
                    type="text"
                    disabled={Boolean(draft.sourceProtected)}
                    value={draft.cover.envelopeGreeting}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, cover: { ...p.cover, envelopeGreeting: e.target.value } }))
                    }
                    className="glass-input w-full px-3.5 py-2 text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isFeatured}
                    onChange={(e) => setDraft((p) => ({ ...p, isFeatured: e.target.checked }))}
                    className="h-4 w-4 glass-check"
                  />
                  <span>Ghim vào danh sách mẫu nổi bật trên trang chủ</span>
                </label>
              </div>
            </div>
          ) : null}

          {/* Tab 2: Demo Images */}
          {activeTab === 'IMAGES' ? (
            <div className="mt-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
                  Ảnh đầu tiên sẽ hiển thị làm ảnh bìa chính trong khung thiệp.
                </p>
                <label className="glass-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 text-xs cursor-pointer">
                  <ImagePlus className="h-4 w-4" />
                  Tải ảnh từ máy
                  <input type="file" accept="image/jpeg,image/png" onChange={handleUploadLocalDemo} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newImageLabel}
                  onChange={(e) => setNewImageLabel(e.target.value)}
                  placeholder="Nhãn ảnh (vd: Lễ gia tiên)"
                  className="glass-input px-3.5 py-2 text-sm"
                />
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Link ảnh (tùy chọn)"
                  className="glass-input px-3.5 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddImageByUrl}
                  className="glass-btn-primary px-4 py-2 text-sm cursor-pointer"
                >
                  Thêm ảnh demo
                </button>
              </div>

              <div className="glass-divide">
                {draft.demoImages.map((img, idx) => (
                  <div key={img.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-14 w-12 shrink-0 rounded-lg"
                        style={{
                          background: img.url
                            ? `url(${img.url}) center/cover`
                            : `linear-gradient(135deg, ${img.palette[0]}, ${img.palette[1]})`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{img.label}</div>
                        <div className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                          {idx === 0 ? 'Ảnh bìa chính' : `Ảnh thư viện #${idx + 1}`} ·{' '}
                          {img.aspect === 'portrait' ? 'Khổ dọc 9:16' : 'Khổ ngang'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Xóa ảnh ${img.label}`}
                      disabled={draft.demoImages.length <= 1}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          demoImages: prev.demoImages.filter((item) => item.id !== img.id),
                        }))
                      }
                      className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Tab 3: Layout Sections */}
          {activeTab === 'LAYOUT' ? (
            <div className="mt-5 space-y-4">
              <p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>
                Bật/tắt và điều chỉnh thứ tự xuất hiện của từng phần khi khách cuộn thiệp.
              </p>

              <div className="glass-divide">
                {sortedSections.map((sec, idx) => (
                  <div key={sec.id} className="py-3 flex items-center justify-between gap-3">
                    <label className="flex items-center gap-3 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={sec.enabled}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setDraft((prev) => ({
                            ...prev,
                            layoutSections: prev.layoutSections.map((item) =>
                              item.id === sec.id ? { ...item, enabled: checked } : item
                            ),
                          }));
                        }}
                        className="h-4 w-4 glass-check"
                      />
                      <span className="text-sm font-medium truncate">
                        <span className="tabular-nums mr-2" style={{ color: 'var(--lg-ink-muted)' }}>
                          {sec.order}.
                        </span>
                        {sec.label}
                      </span>
                    </label>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                        aria-label="Đưa lên"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedSections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        className="glass-btn-secondary h-8 w-8 inline-flex items-center justify-center cursor-pointer"
                        aria-label="Đưa xuống"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Tab 4: Opening & Scroll Effects */}
          {activeTab === 'MOTION' ? (
            <div className="mt-5 space-y-6">
              <div>
                <h2 className="text-base font-semibold mb-3">Hiệu ứng mở bìa</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="field-templateeditorpage-10" className="block text-xs font-semibold mb-1.5">Loại hiệu ứng mở màn</label>
                    <select id="field-templateeditorpage-10"
                      value={draft.openingEffect.type}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          openingEffect: { ...p.openingEffect, type: e.target.value as OpeningEffectType },
                        }))
                      }
                      className="glass-input w-full px-3.5 py-2 text-sm"
                    >
                      {(Object.keys(OPENING_EFFECT_LABELS) as OpeningEffectType[]).map((key) => (
                        <option key={key} value={key}>
                          {OPENING_EFFECT_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="field-templateeditorpage-11" className="block text-xs font-semibold mb-1.5">Nhãn nút mở thiệp</label>
                    <input id="field-templateeditorpage-11"
                      type="text"
                      value={draft.openingEffect.ctaLabel}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          openingEffect: { ...p.openingEffect, ctaLabel: e.target.value },
                        }))
                      }
                      className="glass-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span>Thời lượng chuyển cảnh mở bìa</span>
                    <span className="tabular-nums">{draft.openingEffect.durationMs} ms</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Thời lượng chuyển cảnh mở bìa"
                    min={500}
                    max={1800}
                    step={50}
                    value={draft.openingEffect.durationMs}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        openingEffect: { ...p.openingEffect, durationMs: Number(e.target.value) },
                      }))
                    }
                    className="w-full glass-range"
                  />
                </div>

                <label className="mt-3 inline-flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.openingEffect.autoPlayMusic}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        openingEffect: { ...p.openingEffect, autoPlayMusic: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 glass-check"
                  />
                  <span>Tự động phát nhạc nền ngay sau khi mở bìa</span>
                </label>
              </div>

              <div className="pt-5 border-t" style={{ borderColor: 'var(--lg-hairline)' }}>
                <h2 className="text-base font-semibold mb-3">Hiệu ứng cuộn trang</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="field-templateeditorpage-12" className="block text-xs font-semibold mb-1.5">Kiểu hiệu ứng cuộn</label>
                    <select id="field-templateeditorpage-12"
                      value={draft.scrollEffect.preset}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          scrollEffect: { ...p.scrollEffect, preset: e.target.value as ScrollEffectPreset },
                        }))
                      }
                      className="glass-input w-full px-3.5 py-2 text-sm"
                    >
                      {(Object.keys(SCROLL_EFFECT_LABELS) as ScrollEffectPreset[]).map((key) => (
                        <option key={key} value={key}>
                          {SCROLL_EFFECT_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span>Độ trễ nối tiếp giữa các khối</span>
                      <span className="tabular-nums">{draft.scrollEffect.staggerMs} ms</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Độ trễ nối tiếp giữa các khối"
                      min={40}
                      max={260}
                      step={20}
                      value={draft.scrollEffect.staggerMs}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          scrollEffect: { ...p.scrollEffect, staggerMs: Number(e.target.value) },
                        }))
                      }
                      className="w-full glass-range"
                    />
                  </div>
                </div>

                <label className="mt-3 inline-flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.scrollEffect.repeatOnScroll}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        scrollEffect: { ...p.scrollEffect, repeatOnScroll: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 glass-check"
                  />
                  <span>Lặp lại chuyển động khi khách cuộn ngược lên</span>
                </label>
              </div>
            </div>
          ) : null}
          </fieldset>
        </section>

        {/* Sticky Live Preview Stage */}
        <aside className="xl:col-span-5 py-2 xl:sticky xl:top-20">
          <div className="mb-4 text-center">
            <h2 className="text-lg font-semibold">Xem trước trực tiếp trên di động</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--lg-ink-secondary)' }}>
              Thay đổi ở bảng bên trái được phản ánh tức thì tại đây.
            </p>
          </div>
          <LiveInvitationStage template={draft} />
        </aside>
      </div>
    </div>
  );
}
