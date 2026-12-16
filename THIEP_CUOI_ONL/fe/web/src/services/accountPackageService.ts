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
const packageRevisionKey = 'lovea-package-revision';

function packageRevision() {
  try {
    return localStorage.getItem(packageRevisionKey);
  } catch {
    return null;
  }
}

let cached: { revision: string | null; token: string; value?: AccountPackage; pending?: Promise<AccountPackage>; at: number } | undefined;
export const accountPackageService = {
  get(force = false): Promise<AccountPackage> {
    const token = getStoredToken();
    if (!token) return Promise.reject(new Error('Vui lòng đăng nhập để xem quyền lợi.'));
    // A tab may have had no mounted package subscribers during payment.
    const revision = packageRevision();
    if (cached?.revision !== revision) cached = undefined;
    if (!force && cached?.token === token && cached.value && Date.now() - cached.at < 15_000) return Promise.resolve(cached.value);
    if (cached?.token === token && cached.pending) return cached.pending;
    const entry = { token, revision, at: 0 } as NonNullable<typeof cached>;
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
  try {
    localStorage.setItem(packageRevisionKey, String(Date.now()));
  } catch {
    // Storage may be blocked. Keep the current tab up to date.
  }
  cached = undefined;
  window.dispatchEvent(new Event('lovea-package-change'));
}
export function useAccountPackage(enabled = true) {
  const [state, setState] = useState<{ package: AccountPackage | null; revision: number; error: string }>();
  const token = enabled ? getStoredToken() : null;
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => { cached = undefined; setRevision(value => value + 1); }, []);
  useEffect(() => {
    const changed = () => { cached = undefined; setState(undefined); setRevision(value => value + 1); };
    const storage = (event: StorageEvent) => { if (!event.key || event.key === 'tc_auth_token' || event.key === packageRevisionKey) changed(); };
    window.addEventListener('lovea-package-change', changed); window.addEventListener('lovea-auth-change', changed); window.addEventListener('lovea-session-change', changed); window.addEventListener('storage', storage);
    return () => { window.removeEventListener('lovea-package-change', changed); window.removeEventListener('lovea-auth-change', changed); window.removeEventListener('lovea-session-change', changed); window.removeEventListener('storage', storage); };
  }, [enabled]);
  useEffect(() => {
    if (!token) return;
    let active = true;
    accountPackageService.get().then(value => { if (active && token === getStoredToken()) setState({ package: value, revision, error: '' }); }).catch(error => { if (active && token === getStoredToken()) setState({ package: null, revision, error: error instanceof Error ? error.message : 'Chưa tải được quyền lợi.' }); });
    return () => { active = false; };
  }, [token, revision]);
  const loading = !!token && state?.revision !== revision;
  return {
    package: token ? state?.package ?? null : null,
    loading,
    error: !token || loading ? '' : state?.error ?? '',
    reload,
  };
}
