import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { SalePlanCode } from './billingService';

export interface PublicPlan {
  code: SalePlanCode; name: string; subtitle: string; priceVnd: number; currency: string; billingType: string;
  storageDuration: string; maxInvitations: number; maxGuests: number | null; publicFeatures: string[];
  active: boolean; displayOrder: number; recommended?: boolean; cta?: string;
  comparison?: Record<string, boolean | string | null>;
}
export interface PublicSettings {
  refundWindowDays?: number;
  brandName: string;
  tagline: string;
  publicDomain: string;
  supportPhone: string;
  supportEmail: string;
  zaloOaUrl: string;
  freeWatermarkText: string;
  maintenanceMode: boolean;
}
function usePublicResource<T>(path: string | null) {
  const [resource, setResource] = useState<{ path: string; revision: number; value: T | null; error: string } | null>(null);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    fetch(path, { signal: controller.signal, cache: 'no-store', credentials: 'omit' })
      .then(async response => {
        const body = await response.json();
        if (!response.ok || body.success !== true || body.data == null) throw new Error('Chưa tải được cấu hình hiện tại. Vui lòng thử lại.');
        if (!controller.signal.aborted) setResource({ path, revision, value: body.data as T, error: '' });
      }).catch(failure => {
        if (!controller.signal.aborted) setResource(previous => ({ path, revision, value: previous?.path === path ? previous.value : null, error: failure instanceof Error ? failure.message : 'Chưa kết nối được hệ thống.' }));
      });
    return () => controller.abort();
  }, [path, revision]);
  useEffect(() => { window.addEventListener('focus', reload); return () => window.removeEventListener('focus', reload); }, [reload]);
  useEffect(() => {
    if (!path?.endsWith('/branding')) return;
    const refresh = () => { if (!document.hidden) reload(); };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [path, reload]);
  const completed = resource?.path === path && resource?.revision === revision;
  return { data: resource?.path === path ? resource.value : null, loading: !!path && !completed, error: completed ? resource?.error || '' : '', reload };
}
export function usePublicPlans() {
  const result = usePublicResource<PublicPlan[]>('/api/v1/platform/plans');
  const valid = result.data == null || (Array.isArray(result.data) && result.data.length === 3
    && new Set(result.data.map(plan=>plan.code)).size === 3
    && result.data.every(plan=>['FREE','BASIC','VIP'].includes(plan.code)
      && typeof plan.name === 'string' && Number.isFinite(plan.priceVnd) && plan.priceVnd >= 0
      && Array.isArray(plan.publicFeatures) && plan.publicFeatures.every(feature=>typeof feature === 'string')));
  return { ...result, error: result.error || (!valid ? 'Bảng giá đang được cập nhật. Vui lòng thử lại sau.' : ''),
    plans: valid && Array.isArray(result.data) ? [...result.data].sort((a,b)=>a.displayOrder-b.displayOrder) : [] };
}
// Header, footer and contact sections share one public request per tab.
const listeners = new Set<() => void>();
let settings: { data: PublicSettings | null; loading: boolean; error: string } = {
  data: null, loading: true, error: '',
};
const snapshot = () => settings;
let pending: AbortController | undefined;
let timer: number | undefined;

async function reloadSettings() {
  if (pending || document.hidden) return;
  const controller = new AbortController();
  pending = controller;
  const timeout = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch('/api/v1/platform/config', {
      signal: controller.signal, cache: 'no-store', credentials: 'omit',
    });
    const body = await response.json();
    if (!response.ok || body.success !== true || !body.data) throw new Error();
    if (pending !== controller) return;
    settings = { data: body.data, loading: false, error: '' };
  } catch {
    if (pending !== controller) return;
    settings = { data: settings.data, loading: false, error: 'Chưa tải được cấu hình hiện tại.' };
  } finally {
    window.clearTimeout(timeout);
    if (pending === controller) pending = undefined;
  }
  listeners.forEach(notify => notify());
}

function subscribeSettings(notify: () => void) {
  listeners.add(notify);
  if (listeners.size === 1) {
    void reloadSettings();
    window.addEventListener('focus', reloadSettings);
    document.addEventListener('visibilitychange', reloadSettings);
    timer = window.setInterval(reloadSettings, 30000);
  }
  return () => {
    listeners.delete(notify);
    if (listeners.size) return;
    window.clearInterval(timer);
    window.removeEventListener('focus', reloadSettings);
    document.removeEventListener('visibilitychange', reloadSettings);
    pending?.abort();
    pending = undefined;
  };
}

export function usePublicSettings() {
  return { ...useSyncExternalStore(subscribeSettings, snapshot, snapshot), reload: reloadSettings };
}
export function usePublicInvitationBranding(slug?: string) {
  return usePublicResource<{ watermarkText: string }>(slug ? `/api/v1/invitations/public/${encodeURIComponent(slug)}/branding` : null);
}

/** Comparison uses the same current server values as the offer cards. */
export function currentPlanComparison(plans: PublicPlan[]): { label: string; values: (string | boolean)[] }[] {
  const rows = [
    { label: 'Thiệp được xuất bản', values: plans.map(plan => `${plan.maxInvitations} thiệp`) },
    { label: 'Thời gian sử dụng', values: plans.map(plan => plan.storageDuration) },
    { label: 'Số lượng khách mời', values: plans.map(plan => plan.maxGuests == null ? 'Không giới hạn' : `${plan.maxGuests} khách`) },
  ] as { label: string; values: (string | boolean)[] }[];
  for (const [key,label] of Object.entries({ allTemplates:'Tất cả mẫu thiệp', unlimitedEditing:'Chỉnh sửa và đổi mẫu không giới hạn', mediaEffects:'Hình ảnh, âm nhạc và hiệu ứng', guestManagement:'Quản lý khách mời', imageExport:'Tải thiệp dạng ảnh', removeLogo:'Loại bỏ logo Lovea', personalGuestLink:'Link riêng từng khách mời', advancedCustomization:'Cá nhân hóa nâng cao', technicalSupport:'Hỗ trợ kỹ thuật' })) {
    if (plans.every(plan => plan.comparison?.[key] != null)) rows.push({label,values:plans.map(plan=>plan.comparison![key] as boolean|string)});
  }
  return rows;
}
