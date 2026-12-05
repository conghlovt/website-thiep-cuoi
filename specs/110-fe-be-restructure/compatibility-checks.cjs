const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { resolveRecordedPath, appRoot } = require('../../THIEP_CUOI_ONL/scripts/workspace-paths.cjs');
const web = path.join(appRoot, 'fe/web');
const checks = [];
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const check = (name, passed) => { checks.push({ name, passed }); assert.ok(passed, name); };

(async () => {
  const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'prepared-before.json'), 'utf8'));
  const changed = Object.entries(before).filter(([file, hash]) => digest(fs.readFileSync(path.join(web, 'dist', file))) !== hash);
  check('All 157 prepared production templates preserve exact bytes', Object.keys(before).length === 157 && changed.length === 0);
  for (const old of ['frontend', 'frontend-admin', 'backend']) check('Old root absent: ' + old, !fs.existsSync(path.join(appRoot, old)));
  for (const target of ['fe/web/package-lock.json', 'fe/admin/package-lock.json', 'be/pom.xml']) check('New root: ' + target, fs.existsSync(path.join(appRoot, target)));
  check('Recorded old image path resolves to current public', resolveRecordedPath('THIEP_CUOI_ONL/frontend/public/favicon.svg') === path.join(web, 'public/favicon.svg'));
  assert.throws(() => resolveRecordedPath('../../outside'), /escapes/);
  check('Recorded paths cannot escape workspace', true);
  for (const [url, status] of [
    ['http://localhost:5183/', 200], ['http://localhost:5184/admin', 200],
    ['http://localhost:5183/favicon.svg', 200],
    ['http://localhost:5183/client_secret_canary.json', 403],
    ['http://localhost:5183/%2e%2e%2fbe%2fpom.xml', 403],
    ['http://localhost:5183/%FF', 400],
    ['http://localhost:5183/screenshots/lovea-account-setup.html', 410],
    ['http://localhost:5183/legacy/cinelove/cinelove.me/template/no-such-template/preview.html', 404],
  ]) check('HTTP ' + status + ': ' + new URL(url).pathname, (await fetch(url)).status === status);
  const previewPath = '/legacy/cinelove/cinelove.me/template/thiep-cuoi-122/preview.html';
  const preview = await fetch('http://localhost:5183' + previewPath);
  check('Dev template HTML matches prepared production bytes', digest(Buffer.from(await preview.arrayBuffer())) === before[previewPath.slice(1)]);
  const catalog = JSON.parse(fs.readFileSync(path.join(web, 'src/services/fullTemplateCatalog.json'), 'utf8'));
  const thumbnail = await fetch('http://localhost:5183' + catalog[0].thumbnailUrl);
  check('Curated catalog thumbnail is served as image', thumbnail.ok && thumbnail.headers.get('content-type').startsWith('image/'));
  const api = await fetch('http://localhost:8093/api/v1/templates?page=0&size=1');
  const direct = await api.json();
  const proxy = await fetch('http://localhost:5183/api/v1/templates?page=0&size=1');
  const proxied = await proxy.json();
  check('Backend/proxy read same template catalog', api.ok && proxy.ok && JSON.stringify(direct.data) === JSON.stringify(proxied.data));
  check('Unauthenticated account endpoint remains protected', (await fetch('http://localhost:5183/api/v1/auth/me')).status === 401);
})().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => {
  fs.writeFileSync(path.join(__dirname, 'compatibility-results.json'), JSON.stringify({ count: checks.length, allPassed: !process.exitCode && checks.every(c => c.passed), checks }, null, 2));
  console.log(JSON.stringify({ count: checks.length, passed: checks.filter(c => c.passed).length, failed: checks.filter(c => !c.passed) }));
});
