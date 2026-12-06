import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from '../../THIEP_CUOI_ONL/fe/web/node_modules/vite/dist/node/index.js'
const directory = path.dirname(fileURLToPath(import.meta.url))
await build({ configFile: false, root: path.resolve(directory, '../../THIEP_CUOI_ONL/fe/web'), publicDir: false, logLevel: 'error',
  build: { outDir: path.join(directory, '.tmp-alias-checks'), emptyOutDir: false, copyPublicDir: false, minify: false, target: 'es2023',
    lib: { entry: path.join(directory, 'template-alias-checks.mjs'), formats: ['es'], fileName: () => 'checks.mjs' },
    rolldownOptions: { external: id => id.startsWith('node:') } } })
await import('./.tmp-alias-checks/checks.mjs')
