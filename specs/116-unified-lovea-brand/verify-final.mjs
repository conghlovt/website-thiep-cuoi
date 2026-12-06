import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../..');
const app = path.join(root, 'THIEP_CUOI_ONL');
const read = file => fs.readFileSync(path.resolve(root, file), 'utf8');
const json = file => JSON.parse(read(file));
const before = json('specs/116-unified-lovea-brand/protected-before.json');
const changedProtectedFiles = Object.entries(before).filter(([file, hash]) =>
  !fs.existsSync(path.join(root, file)) || crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex') !== hash).map(([file]) => file);
const catalogPath = 'THIEP_CUOI_ONL/fe/web/src/services/fullTemplateCatalog.json';
const catalog = json(catalogPath);
const oldCatalog = json('specs/116-unified-lovea-brand/catalog-before.json');
const allowedFields = new Set(['source', 'demoUrl', 'detailUrl']);
const unexpectedCatalogChanges = [];
for (const [index, template] of catalog.entries()) {
  const old = oldCatalog[index];
  if (!old || Object.keys({ ...old, ...template }).some(key => !allowedFields.has(key) && JSON.stringify(old[key]) !== JSON.stringify(template[key]))) {
    unexpectedCatalogChanges.push(template.id);
  }
}
const catalogsEqual = read(catalogPath) === read('THIEP_CUOI_ONL/be/src/main/resources/data/fullTemplateCatalog.json');
const productionFailures = [];
for (const template of catalog) {
  const slug = new URL(template.demoUrl, 'http://localhost').pathname.split('/').at(-2);
  const output = path.join(app, 'fe/web/dist');
  const canonical = fs.readFileSync(path.join(output, 'templates/lovea', slug, 'preview.html'), 'utf8');
  const native = fs.readFileSync(path.join(output, 'legacy/cinelove/cinelove.me/template', slug, 'preview.html'), 'utf8');
  const head = canonical.slice(0, canonical.indexOf('</head>') + 7);
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)?.[1] || '';
  const body = html => html.slice(html.indexOf('<body'));
  const detail = fs.readFileSync(path.join(output, 'templates/lovea', slug + '.html'), 'utf8');
  const oldDetail = fs.readFileSync(path.join(output, 'legacy/cinelove/cinelove.me/template', slug + '.html'), 'utf8');
  const valid = template.source === 'LOVEA' && title.includes('Lovea') && !/cinelove|chungdoi/i.test(title)
    && head.includes('/media/lovea/lovea-mark.svg') && head.includes(`/templates/lovea/${slug}/preview.html`)
    && body(canonical) === body(native)
    && detail.includes(`./${slug}/preview.html`) && oldDetail.includes(`/templates/lovea/${slug}/preview.html`)
    && [detail, oldDetail].every(html => html.includes('+location.search+location.hash'));
  if (!valid) productionFailures.push(template.id);
}
const links = [];
for (const url of ['http://localhost:5183/', 'http://localhost:5183/mau-thiep', 'http://localhost:5184/admin/settings/general',
  'http://localhost:5183/legacy/cinelove/cinelove.me/template/thiep-cuoi-122.html?guest=BrandQA']) {
  const response = await fetch(url, { redirect: 'manual' });
  const location = response.headers.get('location');
  links.push({ url, status: response.status, location, passed: url.includes('/legacy/')
    ? response.status === 302 && location === '/templates/lovea/thiep-cuoi-122/preview.html?guest=BrandQA' : response.status === 200 });
  await response.arrayBuffer();
}
const inventory = {};
function walk(base) {
  return fs.readdirSync(base, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? walk(path.join(base, entry.name)) : [path.join(base, entry.name)]);
}
for (const scope of ['fe/web/src', 'fe/web/tooling', 'fe/admin/src', 'be/src/main/java', 'scripts']) {
  inventory[scope] = walk(path.join(app, scope)).filter(file => /\.(?:ts|tsx|js|mjs|cjs|css|java|ps1|py)$/.test(file)).flatMap(file => {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).flatMap((line, index) => /cinelove|chungdoi|cdcl_/i.test(line) ? [index + 1] : []);
    return lines.length ? [{ file: path.relative(app, file).replaceAll('\\', '/'), lines }] : [];
  });
}
fs.writeFileSync(path.join(directory, 'legacy-reference-inventory.json'), JSON.stringify(inventory, null, 2) + '\n');
const result = {
  unchangedProtectedFiles: Object.keys(before).length - changedProtectedFiles.length,
  changedProtectedFiles, templates: catalog.length, catalogsEqual, unexpectedCatalogChanges,
  production: { passed: catalog.length - productionFailures.length, total: catalog.length, failures: productionFailures }, links,
};
fs.writeFileSync(path.join(directory, 'final-verification.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (changedProtectedFiles.length || catalog.length !== oldCatalog.length || !catalogsEqual || unexpectedCatalogChanges.length || productionFailures.length || links.some(link => !link.passed)) process.exitCode = 1;
