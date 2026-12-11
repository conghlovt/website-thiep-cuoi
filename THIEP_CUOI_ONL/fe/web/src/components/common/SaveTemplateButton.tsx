import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { getStoredToken, requestApi } from '../../services/apiClient';
import type { WeddingTemplate } from '../../types/domain';

export function SaveTemplateButton({ template, saved: controlledSaved, onSavedChange }: { template: WeddingTemplate; saved?: boolean; onSavedChange?: (saved: boolean) => void }) {
  const [state, setState] = useState({ saved: false, busy: false, message: '' });
  useEffect(() => {
    if (!getStoredToken() || controlledSaved !== undefined) return;
    const controller = new AbortController();
    requestApi<{ slug: string; original_slug: string }[]>('/api/v1/account/saved-templates', { signal: controller.signal })
      .then(items => { if (!controller.signal.aborted) setState(previous => ({ ...previous, saved: items.some(item => item.original_slug === template.originalSlug || item.slug === template.slug) })); })
      .catch(() => { /* Saving exposes its own actionable server error. */ });
    return () => controller.abort();
  }, [template.originalSlug, template.slug, controlledSaved]);
  const saved = controlledSaved ?? state.saved;
  const toggle = async () => {
    const token = getStoredToken();
    if (!token) { setState(previous => ({ ...previous, message: 'Đăng nhập để lưu mẫu vào tài khoản.' })); return; }
    setState(previous => ({ ...previous, busy: true, message: '' }));
    try {
      await requestApi(`/api/v1/account/saved-templates/${encodeURIComponent(template.originalSlug || template.slug)}`, { method: saved ? 'DELETE' : 'PUT' });
      if (getStoredToken() !== token) { setState({ saved: false, busy: false, message: 'Phiên đăng nhập đã thay đổi. Hãy mở lại mẫu trong tài khoản của bạn.' }); return; }
      setState({ saved: !saved, busy: false, message: saved ? 'Đã bỏ lưu mẫu.' : 'Đã lưu mẫu vào tài khoản.' });
      onSavedChange?.(!saved);
      window.dispatchEvent(new Event('lovea-saved-templates-change'));
    } catch (error) { setState(previous => ({ ...previous, busy: false, message: error instanceof Error ? error.message : 'Chưa lưu được mẫu. Hãy thử lại.' })); }
  };
  return <div className="mt-3 text-xs text-gray-700">
    <button type="button" aria-pressed={saved} disabled={state.busy} onClick={() => { void toggle(); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-3 font-semibold disabled:opacity-60">
      <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{state.busy ? 'Đang lưu…' : saved ? 'Đã yêu thích' : 'Yêu thích'}
    </button>
    {state.message && <p role="status" className="mt-1">{state.message}</p>}
  </div>;
}
