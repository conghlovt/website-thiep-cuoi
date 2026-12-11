import { useCallback, useEffect, useState } from 'react';
import { getStoredToken, requestApi } from './apiClient';

export interface AccountPackage {
  planCode: string;
  name: string;
  status: string;
  activatedAt?: string | null;
  firstPublishedAt?: string | null;
  expiresAt?: string | null;
  legacyTerms?: boolean;
  usage: { invitations: number; maxInvitations: number; remainingInvitations: number };
  limits: { maxGuests: number | null };
  features: Record<string, boolean>;
}
let cached: { token: string; value?: AccountPackage; pending?: Promise<AccountPackage>; at: number } | undefined;
export const accountPackageService = {
  get(force = false): Promise<AccountPackage> {
    const token = getStoredToken();
    if (!token) return Promise.reject(new Error('Vui lòng đăng nhập để xem quyền lợi.'));
    if (!force && cached?.token === token && cached.value && Date.now() - cached.at < 15_000) return Promise.resolve(cached.value);
    if (cached?.token === token && cached.pending) return cached.pending;
    const entry = { token, at: 0 } as NonNullable<typeof cached>;
    entry.pending = requestApi<AccountPackage>('/api/v1/account/package').then(value => {
      if (!value || !value.usage || !value.features || !value.limits) throw new Error('Chưa tải được quyền lợi hiện tại.');
      if (getStoredToken() === token && cached === entry) { entry.value = value; entry.at = Date.now(); }
      return value;
    }).finally(() => { entry.pending = undefined; });
    cached = entry;
    return entry.pending;
  },
};
export function canFeature(value: AccountPackage | null | undefined, feature: string): boolean {
  return !!value && !['EXPIRED', 'REVOKED', 'SUSPENDED'].includes(value.status) && value.features[feature] === true;
}
export function refreshAccountPackage() {
  cached = undefined;
  window.dispatchEvent(new Event('lovea-package-change'));
}
export function useAccountPackage(enabled = true) {
  const [state, setState] = useState<{ package: AccountPackage | null; loading: boolean; error: string }>({ package: null, loading: enabled && !!getStoredToken(), error: '' });
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => { cached = undefined; setRevision(value => value + 1); }, []);
  useEffect(() => {
    const changed = () => { cached = undefined; setState({ package: null, loading: enabled && !!getStoredToken(), error: '' }); setRevision(value => value + 1); };
    const storage = (event: StorageEvent) => { if (!event.key || event.key === 'tc_auth_token') changed(); };
    window.addEventListener('lovea-package-change', changed); window.addEventListener('lovea-auth-change', changed); window.addEventListener('lovea-session-change', changed); window.addEventListener('storage', storage);
    return () => { window.removeEventListener('lovea-package-change', changed); window.removeEventListener('lovea-auth-change', changed); window.removeEventListener('lovea-session-change', changed); window.removeEventListener('storage', storage); };
  }, [enabled]);
  useEffect(() => {
    let active = true; const token = getStoredToken();
    if (!enabled || !token) { setState({ package: null, loading: false, error: '' }); return; }
    setState(previous => ({ ...previous, loading: true, error: '' }));
    accountPackageService.get().then(value => { if (active && token === getStoredToken()) setState({ package: value, loading: false, error: '' }); }).catch(error => { if (active && token === getStoredToken()) setState({ package: null, loading: false, error: error instanceof Error ? error.message : 'Chưa tải được quyền lợi.' }); });
    return () => { active = false; };
  }, [enabled, revision]);
  return { ...state, reload };
}
