import { createServer, request as proxyRequest } from 'node:http';
import { request as secureProxyRequest } from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { invitationSharePlugin, injectPublicSiteOrigin } from './invitationSharePlugin.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const backend = process.env.LOVEA_API_INTERNAL_URL || 'http://127.0.0.1:8093';
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.woff':'font/woff', '.woff2':'font/woff2', '.wasm':'application/wasm', '.mp3':'audio/mpeg', '.mp4':'video/mp4' };
let share;
invitationSharePlugin(root).configurePreviewServer({ middlewares: { use(handler) { share = handler; } } });

async function serve(req, res) {
  if (/^\/(?:api\/|uploads\/|oauth2\/|login\/oauth2\/)/.test(req.url || '')) {
    const target = new URL(req.url, backend);
    const upstream = (target.protocol === 'https:' ? secureProxyRequest : proxyRequest)(target, { method:req.method, headers:req.headers }, response => {
      res.writeHead(response.statusCode || 502, response.headers); response.pipe(res);
    });
    upstream.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end('Backend unavailable'); });
    req.pipe(upstream); req.on('aborted', () => upstream.destroy()); return;
  }
  if (!['GET','HEAD'].includes(req.method || '')) { res.writeHead(405); res.end(); return; }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname); } catch { res.writeHead(400); res.end(); return; }
  let file = resolve(dist, '.' + pathname);
  if (file !== dist && !file.startsWith(dist + sep)) { res.writeHead(404); res.end(); return; }
  try { if (!(await stat(file)).isFile()) file = resolve(dist,'index.html'); }
  catch { if (extname(pathname)) { res.writeHead(404); res.end(); return; } file = resolve(dist,'index.html'); }
  let content = await readFile(file);
  if (extname(file) === '.html') content = Buffer.from(injectPublicSiteOrigin(content.toString('utf8'), process.env.LOVEA_PUBLIC_ORIGIN));
  res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control', extname(file) === '.html' ? 'no-store' : file.includes(sep+'assets'+sep) ? 'public,max-age=31536000,immutable' : 'public,max-age=3600');
  res.end(req.method === 'HEAD' ? undefined : content);
}

createServer((req,res) => { void share(req,res,() => { void serve(req,res).catch(() => { if (!res.headersSent) res.writeHead(500); res.end('Site unavailable'); }); }); })
  .listen(Number(process.env.PORT || 5183), process.env.HOST || '0.0.0.0', () => process.stdout.write('Lovea web server ready\n'));
