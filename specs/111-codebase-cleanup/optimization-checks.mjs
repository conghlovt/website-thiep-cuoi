import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PreparedTemplateCache } from '../../THIEP_CUOI_ONL/fe/web/tooling/preparedTemplateCache.ts';
import { legacyTemplatesMiddlewarePlugin } from '../../THIEP_CUOI_ONL/fe/web/tooling/legacyTemplatesPlugin.ts';
import { legacyTemplatesMiddlewarePlugin as originalPlugin } from './baseline/tooling/legacyTemplatesPlugin.ts';
import { findWeddingTemplate } from '../../THIEP_CUOI_ONL/fe/web/src/services/templateIdentity.ts';
import { WEDDING_TEMPLATES } from '../../THIEP_CUOI_ONL/fe/web/src/services/catalogData.ts';

const root = process.cwd();
const here = path.join(root, 'specs/111-codebase-cleanup');
const checks = [];
function check(name, run) { run(); checks.push({ name, passed: true }); }

check('Same version prepares once; source/config versions invalidate', () => {
  const cache = new PreparedTemplateCache(); let calls = 0;
  assert.equal(cache.getOrCreate('a', 'v1', () => String(++calls)), '1');
  assert.equal(cache.getOrCreate('a', 'v1', () => String(++calls)), '1');
  assert.equal(cache.getOrCreate('a', 'v2', () => String(++calls)), '2');
  assert.equal(cache.size, 1);
});
check('LRU evicts cold entries and retains actively reused entries', () => {
  const cache = new PreparedTemplateCache(2); let calls = 0;
  const read = key => cache.getOrCreate(key, 'v', () => key + ++calls);
  assert.equal(read('a'), 'a1'); assert.equal(read('b'), 'b2');
  assert.equal(read('a'), 'a1'); assert.equal(read('c'), 'c3');
  assert.equal(read('a'), 'a1'); assert.equal(read('b'), 'b4');
  assert.equal(cache.size, 2);
});
check('UTF-8 text budget, version cost and oversized bypass are enforced', () => {
  const cache = new PreparedTemplateCache(10, 20);
  cache.getOrCreate('a', 'version', () => 'ááá');
  assert.ok(cache.bytes <= 20);
  cache.getOrCreate('b', 'version', () => 'bbbbb');
  assert.ok(cache.bytes <= 20); assert.equal(cache.size, 1);
  cache.getOrCreate('large', 'version', () => 'x'.repeat(21));
  assert.equal(cache.size, 1); assert.ok(cache.bytes <= 20);
});
check('Preparation failures are not cached or replaced with stale content', () => {
  const cache = new PreparedTemplateCache();
  cache.getOrCreate('a', 'v1', () => 'old');
  assert.throws(() => cache.getOrCreate('a', 'v2', () => { throw Error('failed'); }));
  assert.equal(cache.size, 0); assert.equal(cache.bytes, 0);
  assert.equal(cache.getOrCreate('a', 'v2', () => 'recovered'), 'recovered');
});

const fixtureRoot = fs.mkdtempSync(path.join(here, '.tmp-plugin-'));
try {
  const publicRoot = path.join(fixtureRoot, 'public');
  const htmlFile = path.join(publicRoot, 'legacy/cinelove/cinelove.me/template/thiep-cuoi-122/preview.html');
  const sourceFile = path.join(publicRoot, 'legacy/cinelove/config/thiep-cuoi-122.json');
  fs.mkdirSync(path.dirname(htmlFile), { recursive: true }); fs.mkdirSync(path.dirname(sourceFile), { recursive: true });
  fs.writeFileSync(htmlFile, '<html><body><h1>Fixture baseline</h1></body></html>');
  const source = JSON.parse(fs.readFileSync(path.join(root, 'THIEP_CUOI_ONL/fe/web/public/legacy/cinelove/config/thiep-cuoi-122.json'), 'utf8'));
  source.media = { 'https://example.test/fixture.svg': '/images/fixture.svg' };
  fs.writeFileSync(sourceFile, JSON.stringify(source));
  let middleware;
  legacyTemplatesMiddlewarePlugin(fixtureRoot).configureServer({ middlewares: { use(handler) { middleware = handler; } } });
  const request = (url = '/legacy/cinelove/cinelove.me/template/thiep-cuoi-122/preview.html') => {
    const result = { statusCode: 200, body: '', setHeader() {}, end(body) { this.body = String(body || ''); } };
    middleware({ url }, result, () => { result.statusCode = 599; });
    return result;
  };
  const serializedSource = html => JSON.parse(html.match(/<script type="application\/json" id="cinelove-source-template">([\s\S]*?)<\/script>/)[1]);
  const first = request();
  check('Middleware cache preserves identical prepared HTML', () => { assert.equal(first.statusCode, 200); assert.equal(request().body, first.body); });
  check('Raw HTML changes invalidate a previously prepared response', () => {
    fs.writeFileSync(htmlFile, '<html><body><h1>Fixture edited</h1></body></html>');
    assert.match(request().body, /Fixture edited/);
  });
  check('Config content changes invalidate prepared source JSON', () => {
    source.__qaRevision = 'changed'; fs.writeFileSync(sourceFile, JSON.stringify(source));
    assert.equal(serializedSource(request().body).__qaRevision, 'changed');
  });
  check('Media availability changes invalidate cache without config edits', () => {
    assert.equal(Object.keys(serializedSource(request().body).media).length, 0);
    fs.mkdirSync(path.join(publicRoot, 'images'));
    fs.writeFileSync(path.join(publicRoot, 'images/fixture.svg'), '<svg/>');
    assert.equal(serializedSource(request().body).media['https://example.test/fixture.svg'], '/images/fixture.svg');
    fs.unlinkSync(path.join(publicRoot, 'images/fixture.svg'));
    assert.equal(Object.keys(serializedSource(request().body).media).length, 0);
  });
  check('Credentials and traversal guards still run with a warm cache', () => {
    assert.equal(request('/client_secret_canary.json').statusCode, 403);
    assert.equal(request('/%2e%2e%2foutside.svg').statusCode, 403);
  });
  check('Deleted template cannot be served from cached HTML', () => { fs.unlinkSync(htmlFile); assert.equal(request().statusCode, 404); });
} finally {
  // Cleanup is done by the explicit PowerShell fixture allowlist after checks.
  fs.writeFileSync(path.join(here, 'fixture-directory.json'), JSON.stringify({ path: fixtureRoot }));
}

const oldSource = fs.readFileSync(path.join(here, 'baseline/src/services/templateIdentity.ts'), 'utf8');
const oldFunction = oldSource.slice(oldSource.indexOf('export function findWeddingTemplate'), oldSource.indexOf('/** The public detail')).replace('export function', 'function');
const { transformSync } = await import(pathToFileURL(path.join(root, 'THIEP_CUOI_ONL/fe/web/node_modules/rolldown/dist/experimental-index.mjs')).href);
const oldCode = transformSync('before.ts', oldFunction).code;
const originalFind = new Function('WEDDING_TEMPLATES', oldCode + '; return findWeddingTemplate;')(WEDDING_TEMPLATES);
const identifiers = [undefined, '', '  ', 'unknown-template', 'c99999'];
for (const template of WEDDING_TEMPLATES) {
  for (const value of [template.id, template.slug, template.originalSlug, template.code, template.rawCode, template.referenceCode]) {
    if (value) identifiers.push(value, '  ' + value.toUpperCase() + '  ');
  }
  const number = template.originalSlug.replace('thiep-cuoi-', '');
  identifiers.push('CL-00' + number, 'cl00' + number, 'C00' + number);
}
let equivalent = 0;
check('Every real catalog alias/case/whitespace/code/source matches the original lookup', () => {
  for (const identifier of identifiers) for (const source of [undefined, 'CINELOVE', 'NO_SOURCE']) {
    assert.equal(findWeddingTemplate(identifier, source)?.id, originalFind(identifier, source)?.id, `${identifier} / ${source}`);
    equivalent++;
  }
});
const measure = fn => {
  let checksum = 0;
  const started = performance.now();
  for (let n = 0; n < 30000; n++) checksum += fn(identifiers[n % identifiers.length])?.id.length || 0;
  return { ms: performance.now() - started, checksum };
};
const original = measure(originalFind), indexed = measure(findWeddingTemplate);
check('Lookup benchmark consumes the same results', () => assert.equal(original.checksum, indexed.checksum));
const previewSamples = { original: [], cached: [] };
let originalHtml, cachedHtml;
const middlewareFor = factory => {
  let handler;
  factory(path.join(root, 'THIEP_CUOI_ONL/fe/web')).configureServer({ middlewares: { use(value) { handler = value; } } });
  return handler;
};
const oldMiddleware = middlewareFor(originalPlugin), newMiddleware = middlewareFor(legacyTemplatesMiddlewarePlugin);
// Same process/input, alternating order to avoid attributing disk/JIT warmup to the cache.
for (let round = 0; round < 2; round++) for (const [name, middleware] of round ? [['cached',newMiddleware],['original',oldMiddleware]] : [['original',oldMiddleware],['cached',newMiddleware]]) {
  for (let n = 0; n < 12; n++) {
    const response = { statusCode: 200, setHeader() {}, end(body) { this.body = body; } };
    const started = performance.now();
    middleware({ url: '/legacy/cinelove/cinelove.me/template/thiep-cuoi-122/preview.html' }, response, () => {});
    const elapsed = performance.now() - started;
    assert.equal(response.statusCode, 200);
    if (n > 1) previewSamples[name].push(elapsed);
    if (name === 'original') originalHtml = response.body; else cachedHtml = response.body;
  }
}
check('Controlled middleware benchmark preserves exact prepared output', () => assert.equal(cachedHtml, originalHtml));
const median = values => { const sorted = [...values].sort((a,b) => a-b); return (sorted[9]+sorted[10])/2; };
const preview = { samplesPerVersion: 20, originalMedianMs: median(previewSamples.original), cachedMedianMs: median(previewSamples.cached), samples: previewSamples };
const result = { count: checks.length, allPassed: true, equivalentCases: equivalent, lookup: { iterations: 30000, original, indexed }, preview, checks };
fs.writeFileSync(path.join(here, 'optimization-results.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ count: result.count, allPassed: result.allPassed, equivalentCases: equivalent, lookup: result.lookup, preview: { originalMedianMs: preview.originalMedianMs, cachedMedianMs: preview.cachedMedianMs } }));
