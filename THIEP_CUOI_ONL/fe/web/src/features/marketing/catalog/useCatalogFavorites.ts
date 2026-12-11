import { useEffect, useState } from 'react';
import { getStoredToken, requestApi } from '../../../services/apiClient';

export function useCatalogFavorites() {
  const [token, setToken] = useState(getStoredToken), [attempt, setAttempt] = useState(0);
  const [record, setRecord] = useState<{ token: string; slugs: string[] } | null>(null), [error, setError] = useState('');
  useEffect(() => {
    const changed = () => setToken(getStoredToken());
    const refresh = () => setAttempt(value => value + 1);
    window.addEventListener('lovea-auth-change', changed); window.addEventListener('storage', changed);
    window.addEventListener('lovea-saved-templates-change', refresh);
    return () => { window.removeEventListener('lovea-auth-change', changed); window.removeEventListener('storage', changed); window.removeEventListener('lovea-saved-templates-change', refresh); };
  }, []);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    requestApi<{ slug: string; original_slug: string }[]>('/api/v1/account/saved-templates', { signal: controller.signal }).then(items => {
      if (!controller.signal.aborted && getStoredToken() === token) { setRecord({ token, slugs: items.map(item => item.original_slug || item.slug) }); setError(''); }
    }).catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Chưa tải được mẫu yêu thích.'); });
    return () => controller.abort();
  }, [token, attempt]);
  return { signedIn: !!token, slugs: record?.token === token ? record.slugs : [], error: token ? error : '', retry: () => setAttempt(value => value + 1), change: (slug: string, saved: boolean) => {
    if (token !== getStoredToken() || !token) return;
    setRecord(previous => ({ token, slugs: [...new Set([...(previous?.token === token ? previous.slugs : []).filter(item => item !== slug), ...(saved ? [slug] : [])])] }));
  } };
}
