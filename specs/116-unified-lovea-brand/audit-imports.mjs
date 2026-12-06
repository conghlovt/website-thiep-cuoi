import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from '../../THIEP_CUOI_ONL/fe/web/node_modules/rolldown/dist/experimental-index.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const extensions = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.css', '.svg'];
const relative = file => path.relative(root, file).replaceAll('\\', '/');
const before = process.argv.includes('--before');
const archived = before ? JSON.parse(fs.readFileSync(path.join(here, '.tmp-archived-sources.json'), 'utf8')) : {};
function filesUnder(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? filesUnder(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
}
function resolveImport(file, specifier) {
  if (!specifier.startsWith('.')) return;
  const base = path.resolve(path.dirname(file), specifier.split('?')[0]);
  const candidates = [base, ...extensions.map(extension => base + extension), ...extensions.map(extension => path.join(base, 'index' + extension))];
  if (base.endsWith('.js')) candidates.push(base.slice(0, -3) + '.ts', base.slice(0, -3) + '.tsx');
  return candidates.find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}
const reports = [];
for (const app of ['web', 'admin']) {
  const base = path.join(root, 'THIEP_CUOI_ONL/fe', app);
  let files = filesUnder(path.join(base, 'src')).filter(file => extensions.includes(path.extname(file)));
  const tooling = path.join(base, 'tooling');
  if (fs.existsSync(tooling)) files.push(...filesUnder(tooling));
  const config = path.join(base, 'vite.config.ts'); files.push(config);
  if (before) {
    files.push(...Object.keys(archived).filter(file => file.startsWith(base + path.sep)));
    files = [...new Set(files)].filter(file => !file.endsWith(path.sep + 'preparedTemplateCache.ts'));
  }
  const graph = new Map(), externals = new Set(), parseErrors = [], dynamic = [], incoming = new Map();
  for (const file of files) {
    const specs = [], text = archived[file] ?? fs.readFileSync(file, 'utf8');
    if (/\.[cm]?[jt]sx?$/.test(file)) {
      const parsed = parseSync(file, text);
      if (parsed.errors.length) parseErrors.push({ file: relative(file), errors: parsed.errors });
      const visit = node => {
        if (!node || typeof node !== 'object') return;
        if (['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration'].includes(node.type) && node.source) specs.push(node.source.value);
        if (node.type === 'ImportExpression') {
          if (typeof node.source?.value === 'string') specs.push(node.source.value);
          else dynamic.push({ file: relative(file), start: node.start });
        }
        if (node.type === 'TSImportType') {
          const source = node.argument?.value ?? node.argument?.literal?.value;
          if (typeof source === 'string') specs.push(source);
        }
        for (const value of Object.values(node)) {
          if (Array.isArray(value)) value.forEach(visit);
          else if (value && typeof value === 'object') visit(value);
        }
      };
      visit(parsed.program);
    } else if (file.endsWith('.css')) {
      for (const match of text.matchAll(/@(?:import|reference)\s+['"]([^'"]+)['"]/g)) specs.push(match[1]);
    }
    const dependencies = specs.map(specifier => {
      if (!specifier.startsWith('.')) externals.add(specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]);
      return resolveImport(file, specifier);
    }).filter(Boolean);
    graph.set(file, dependencies);
    dependencies.forEach(dependency => incoming.set(dependency, [...(incoming.get(dependency) || []), relative(file)]));
  }
  const reachable = new Set();
  const visit = file => { if (reachable.has(file)) return; reachable.add(file); (graph.get(file) || []).forEach(visit); };
  visit(path.join(base, 'src/main.tsx')); visit(config);
  const pkgFile = before && app === 'web' ? path.join(here, 'baseline/package.json') : path.join(base, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
  reports.push({ app, total: files.length, reachable: reachable.size, parseErrors, dynamic,
    unusedDependencyCandidates: Object.keys(pkg.dependencies).filter(dependency => !externals.has(dependency)),
    unreachable: files.filter(file => !reachable.has(file)).map(file => ({ file: relative(file), bytes: archived[file] !== undefined ? Buffer.byteLength(archived[file]) : fs.statSync(file).size, importedBy: incoming.get(file) || [] })),
    imports: Object.fromEntries([...graph].map(([file, dependencies]) => [relative(file), dependencies.map(relative)])),
  });
}
fs.writeFileSync(path.join(here, before ? 'import-audit-before.json' : 'import-audit.json'), JSON.stringify(reports, null, 2));
console.log(JSON.stringify(reports.map(({ imports, ...report }) => report), null, 2));
