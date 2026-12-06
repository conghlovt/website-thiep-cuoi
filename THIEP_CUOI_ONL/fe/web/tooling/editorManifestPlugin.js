import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

/** Public source-template contracts. Files contain no account/draft information. */
export function editorManifestPlugin(projectRoot) {
  const source = path.resolve(projectRoot, '../../shared/editor-manifests');
  return {
    name: 'editor-template-manifests',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url || '/', 'http://localhost').pathname;
        if (!pathname.startsWith('/editor-manifests/')) return next();
        const filename = pathname.slice('/editor-manifests/'.length);
        if (!/^[a-zA-Z0-9_-]+\.json$/.test(filename) || !['GET', 'HEAD'].includes(request.method || '')) { response.statusCode = 404; response.end(); return; }
        const file = path.join(source, filename);
        if (!existsSync(file)) { response.statusCode = 404; response.end(); return; }
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.setHeader('Cache-Control', 'no-cache');
        response.end(request.method === 'HEAD' ? undefined : readFileSync(file));
      });
    },
    writeBundle(options) {
      if (!existsSync(source)) return;
      const target = path.resolve(projectRoot, options.dir || 'dist', 'editor-manifests');
      mkdirSync(target, { recursive: true });
      for (const name of readdirSync(source)) if (/^[a-zA-Z0-9_-]+\.json$/.test(name)) copyFileSync(path.join(source, name), path.join(target, name));
    },
  };
}
