import type { AdminStoreState } from '../types/admin';

export const ADMIN_STORAGE_KEY = 'lovea_admin_store_v1';
export const ADMIN_THEME_KEY = 'lovea_admin_theme_v1';
const LEGACY_STORAGE_KEY = 'cdcl_admin_store_v1';
const LEGACY_THEME_KEY = 'cdcl_admin_theme_v1';
export const DEFAULT_PUBLIC_ORIGIN = import.meta.env?.VITE_PUBLIC_ORIGIN || 'http://localhost:5183';

/** Only known old defaults migrate; configured contacts and operational history stay intact. */
export function migrateAdminBrand(state: AdminStoreState): AdminStoreState {
  const next = structuredClone(state);
  next.templates = next.templates.map(template => ({ ...template, source: 'LOVEA' }));
  const { general, payments, security } = next.settings;
  if (/cinelove|chungdoi|chung\s+đôi/i.test(general.brandName)) general.brandName = 'Lovea';
  if (general.freeWatermarkText === 'Tạo bởi Chung Đôi × CineLove') general.freeWatermarkText = 'Tạo bởi Lovea';
  if (general.publicDomain === 'thiep.chungdoi-cinelove.vn') general.publicDomain = DEFAULT_PUBLIC_ORIGIN;
  if (general.supportEmail === 'hotro@chungdoi-cinelove.vn') general.supportEmail = '';
  if (general.zaloOaUrl === 'https://zalo.me/chungdoicinelove') general.zaloOaUrl = '';
  if (security.ownerEmail === 'admin@chungdoi-cinelove.vn') security.ownerEmail = '';
  if (payments.webhookUrl === 'https://api.chungdoi-cinelove.vn/api/v1/webhooks/sepay') {
    payments.webhookUrl = '';
    payments.sepayEnabled = false;
  }
  if (payments.transferPrefix === 'CDCL') payments.transferPrefix = 'LOVEA';
  return next;
}

export function loadAdminBrandState(storage: Pick<Storage, 'getItem'>, seed: AdminStoreState): AdminStoreState {
  for (const key of [ADMIN_STORAGE_KEY, LEGACY_STORAGE_KEY]) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<AdminStoreState>;
      if (!parsed || !Array.isArray(parsed.templates) || !Array.isArray(parsed.orders)) continue;
      return migrateAdminBrand({
        ...structuredClone(seed), ...parsed,
        settings: {
          general: { ...seed.settings.general, ...parsed.settings?.general },
          payments: { ...seed.settings.payments, ...parsed.settings?.payments },
          security: { ...seed.settings.security, ...parsed.settings?.security },
        },
      });
    } catch { /* Try the retained legacy backup if the canonical value cannot be read. */ }
  }
  return migrateAdminBrand(seed);
}

export function loadAdminBrandTheme(storage: Pick<Storage, 'getItem'>): 'light' | 'dark' {
  for (const key of [ADMIN_THEME_KEY, LEGACY_THEME_KEY]) {
    try {
      const value = storage.getItem(key);
      if (value === 'dark' || value === 'light') return value;
    } catch { /* Default theme remains usable when storage is unavailable. */ }
  }
  return 'light';
}

export function publicInvitationUrl(domain: string, slug: string): string {
  let base = DEFAULT_PUBLIC_ORIGIN;
  if (domain.trim()) {
    const input = domain.trim();
    const scheme = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/.test(input) ? 'http://' : 'https://';
    try {
      const parsed = new URL(input.includes('://') ? input : scheme + input);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') base = parsed.origin;
    } catch { /* An unfinished domain uses the configured, real public origin. */ }
  }
  return new URL('/thiep/' + encodeURIComponent(slug), base).href;
}
