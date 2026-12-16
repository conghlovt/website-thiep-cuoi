import { useCallback } from 'react';
import { publicSiteOrigin } from '../utils/publicSiteUrl';
import { normalizePublicOrigin } from '../utils/siteOrigin';
import { usePublicSettings } from './usePublicPlatform';

export function usePublicSiteUrl() {
  const { data } = usePublicSettings();
  const domain = data?.publicDomain?.trim();
  const local = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/?$/i.test(domain || '');
  const scheme = local ? 'http://' : 'https://';
  const configured = domain && normalizePublicOrigin(domain.includes('://') ? domain : scheme + domain);
  const origin = configured || publicSiteOrigin();
  return useCallback((path: string) => new URL(path, origin).href, [origin]);
}
