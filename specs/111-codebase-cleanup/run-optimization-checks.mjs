import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../THIEP_CUOI_ONL/fe/web/node_modules/vite/dist/node/index.js';
const directory = path.dirname(fileURLToPath(import.meta.url));
await build({ configFile: false, root: path.resolve(directory, '../../THIEP_CUOI_ONL/fe/web'), publicDir: false, logLevel: 'error',
  plugins: [{ name: 'archived-plugin-imports', resolveId(source, importer) {
    if (importer?.replaceAll('\\','/').endsWith('/baseline/tooling/legacyTemplatesPlugin.ts') && source.startsWith('../src/')) {
      return path.resolve(directory, '../../THIEP_CUOI_ONL/fe/web', source.slice(3).replace(/\.js$/, '.ts'));
    }
  } }],
  build: { outDir: path.join(directory, '.tmp-checks'), emptyOutDir: false, copyPublicDir: false, minify: false, target: 'es2023',
    lib: { entry: path.join(directory, 'optimization-checks.mjs'), formats: ['es'], fileName: () => 'checks.mjs' },
    rolldownOptions: { external: id => id.startsWith('node:') } } });
await import('./.tmp-checks/checks.mjs');
