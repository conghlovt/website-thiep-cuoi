import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin, Connect } from 'vite';
import { normalizePublicOrigin } from '../src/utils/siteOrigin.ts';

export function injectPublicSiteOrigin(html: string, value?: string): string {
  const origin = normalizePublicOrigin(value);
  if (!origin) return html;
  return html.replace(/<meta\b[^>]*name=["']lovea-public-origin["'][^>]*>/gi, '')
    .replace('</head>', `<meta name="lovea-public-origin" content="${origin}"></head>`);
}

export function injectInvitationMetadata(html: string, metadata: Record<string,string>, origin: string) {
  const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[character]!);
  const absolute = (value: string) => new URL(value, origin).href;
  const title = metadata.title || 'Thiệp cưới';
  const image = metadata.image ? absolute(metadata.image) : '';
  const entries = { 'og:type':'website', 'og:locale':'vi_VN', 'og:title':title, 'og:description':metadata.description || '', 'og:url':absolute(metadata.path), 'og:site_name':'Lovea', 'twitter:card':'summary_large_image', 'twitter:title':title, 'twitter:description':metadata.description || '', ...(image ? { 'og:image':image, ...(image.startsWith('https:') ? { 'og:image:secure_url':image } : {}), 'og:image:alt':title, 'twitter:image':image, 'twitter:image:alt':title } : {}) };
  html = html.replace(/<title>[\s\S]*?<\/title>/gi, '').replace(/<meta\b[^>]*(?:property|name)=["'](?:og:[^"']+|twitter:[^"']+|description)["'][^>]*>/gi, '').replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, '');
  const head = `<title>${escape(title)}</title><meta name="description" content="${escape(metadata.description || '')}"><link rel="canonical" href="${escape(absolute(metadata.path))}">` + Object.entries(entries).map(([key,value]) => `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`).join('');
  return html.replace('</head>', head + '</head>');
}

/** Metadata is in the first HTML response for browsers and non-JavaScript crawlers alike. */
export function invitationSharePlugin(root: string, initialPublicOrigin = ''): Plugin {
  const configuredOrigin = () => normalizePublicOrigin(process.env.LOVEA_PUBLIC_ORIGIN) || normalizePublicOrigin(initialPublicOrigin);
  const middleware = (built: boolean, transform?: (url: string, html: string) => Promise<string>): Connect.NextHandleFunction => async (req, res, next) => {
    const path = (req.url || '').split('?')[0], match = /^\/thiep\/([^/]+)\/?$/.exec(path);
    if (!match || !['GET','HEAD'].includes(req.method || '')) return next();
    try {
      const backend = process.env.LOVEA_API_INTERNAL_URL || 'http://127.0.0.1:8093';
      const response = await fetch(`${backend}/api/v1/invitations/public/${encodeURIComponent(decodeURIComponent(match[1]))}/share-metadata`, { signal: AbortSignal.timeout(8000) });
      let html = await readFile(join(root, built ? 'dist/index.html' : 'index.html'), 'utf8');
      if (response.ok) {
        const data = await response.json();
        const forwarded = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
        const protocol = forwarded === 'https' ? 'https' : 'http';
        const origin = configuredOrigin() || `${protocol}://${req.headers.host || 'localhost:5183'}`;
        html = injectPublicSiteOrigin(injectInvitationMetadata(html, data.data, origin), configuredOrigin() || undefined);
      }
      if (transform) html = await transform(req.url!, html);
      res.statusCode = response.status;
      res.setHeader('Content-Type','text/html; charset=utf-8'); res.setHeader('Cache-Control','no-store');
      res.end(req.method === 'HEAD' ? '' : html);
    } catch { next(); }
  };
  return { name:'invitation-share-metadata', transformIndexHtml(html) { return injectPublicSiteOrigin(html, configuredOrigin() || undefined); }, configureServer(server) { server.middlewares.use(middleware(false, server.transformIndexHtml.bind(server))); }, configurePreviewServer(server) { server.middlewares.use(middleware(true)); } };
}
