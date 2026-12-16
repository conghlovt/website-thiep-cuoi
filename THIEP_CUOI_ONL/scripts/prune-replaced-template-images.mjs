import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { resolveCleanTemplateImageUrl } from '../fe/web/src/features/invitation/templateCleanImages.ts';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = fs.realpathSync(path.join(app, 'fe/web/public'));
const archive = fs.realpathSync(path.join(publicDir, 'legacy/cinelove'));
const manifestFile = path.join(app, 'fe/web/src/features/invitation/retiredTemplateImages.json');
const restored = JSON.parse(fs.readFileSync(path.join(app, 'fe/web/src/features/invitation/restoredTemplateAssets.json'), 'utf8'));
const cleaned = JSON.parse(fs.readFileSync(path.join(app, 'fe/web/src/features/invitation/cleanedTemplateAssets.json'), 'utf8'));
const protectedUrls = new Set(Object.values(cleaned).flatMap(asset => [asset.url, ...Object.values(asset.crops)]));
const retired = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const removed = [];
const modified = new Set(execFileSync('git', ['diff', 'HEAD', '--name-only', '--', archive], { cwd: app, encoding: 'utf8' }).trim().split(/\r?\n/));
const repository = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: app, encoding: 'utf8' }).trim();
const inside = (root, file) => { const relative = path.relative(root, file); return relative && !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep); };
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) { walk(file); continue; }
    if (!/\.(?:png|jpe?g|webp|jfif|svg|gif|avif)$/i.test(entry.name)) continue;
    const url = '/' + path.relative(publicDir, file).replaceAll('\\', '/');
    const replacement = resolveCleanTemplateImageUrl(url, restored);
    const logo = /logo[-_]?cinelove|logo[-_]?zenlove|cinelove[-_]?logo/i.test(entry.name)
      || /\/(?:_external\/)?cinelove\.me\/(?:favicon-(?:16x16|32x32)|apple-touch-icon)\.png$/.test(url)
      || url === '/legacy/cinelove/_external/assets.cinelove.me/assets/logos/v2/logo-symbol.svg';
    if (!logo && replacement === url) continue;
    if (protectedUrls.has(url)) throw Error('Refusing to delete a reviewed replacement: ' + url);
    if (!inside(archive, fs.realpathSync(file))) throw Error('Path outside archive: ' + file);
    if (modified.has(path.relative(repository, file).replaceAll('\\', '/'))) throw Error('Locally modified image: ' + file);
    if (!logo) {
      const target = path.resolve(publicDir, replacement.replace(/^\/+/, ''));
      if (!replacement.startsWith('/') || !fs.existsSync(target) || !inside(publicDir, fs.realpathSync(target)) || !fs.statSync(target).isFile()) throw Error('Missing replacement: ' + replacement);
    }
    const bytes = fs.readFileSync(file);
    removed.push({ url, replacement: logo ? null : replacement, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  }
}
walk(archive);
const candidates = new Set(removed.map(item => item.url));
for (const item of removed) if (candidates.has(item.replacement)) throw Error('Replacement is also scheduled for deletion: ' + item.replacement);
if (process.argv.includes('--apply') && removed.length) {
  for (const item of removed) if (item.replacement) retired[item.url] = item.replacement;
  fs.writeFileSync(manifestFile, JSON.stringify(retired, null, 2) + '\n');
  fs.mkdirSync(path.join(app, 'reports'), { recursive: true });
  const reportFile = path.join(app, 'reports/retired-template-images.json');
  const previous = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')).removed : [];
  fs.writeFileSync(reportFile, JSON.stringify({ removed: [...previous, ...removed] }, null, 2) + '\n');
  for (const item of removed) fs.unlinkSync(path.join(publicDir, item.url));
}
console.log(JSON.stringify({ applied: process.argv.includes('--apply'), images: removed.filter(item => item.replacement).length, logos: removed.filter(item => !item.replacement).length, bytes: removed.reduce((sum, item) => sum + item.bytes, 0) }));
