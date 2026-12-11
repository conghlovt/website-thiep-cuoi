import { normalizePublicOrigin } from './siteOrigin.ts';

export function publicSiteOrigin(): string {
  const declared = typeof document !== 'undefined' ? document.querySelector('meta[name="lovea-public-origin"]')?.getAttribute('content') : null;
  return normalizePublicOrigin(declared) || normalizePublicOrigin(import.meta.env?.VITE_PUBLIC_ORIGIN)
    || (typeof location !== 'undefined' ? location.origin : 'http://localhost:5183');
}

export function publicSiteUrl(path: string): string { return new URL(path, publicSiteOrigin()).href; }
