import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../../THIEP_CUOI_ONL/fe/web/node_modules/vite/dist/node/index.js';

const checksDirectory = path.dirname(fileURLToPath(import.meta.url));
await build({
  configFile: false,
  root: path.resolve(checksDirectory, '../../../THIEP_CUOI_ONL/fe/web'),
  publicDir: false,
  logLevel: 'error',
  build: {
    outDir: path.join(checksDirectory, '.tmp-bundle'),
    emptyOutDir: false,
    copyPublicDir: false,
    minify: false,
    target: 'es2022',
    lib: { entry: path.join(checksDirectory, 'checks.mjs'), formats: ['es'], fileName: () => 'checks.mjs' },
    rollupOptions: { external: id => id.startsWith('node:') },
  },
});
await import('./.tmp-bundle/checks.mjs');
