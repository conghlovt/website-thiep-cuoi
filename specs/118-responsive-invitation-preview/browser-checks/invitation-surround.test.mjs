import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Explicit root makes this runnable from either workspace root or fe/web.
const webRoot = fileURLToPath(new URL('../../../THIEP_CUOI_ONL/fe/web/', import.meta.url));
const { createServer } = await import(pathToFileURL(path.join(webRoot, 'node_modules/vite/dist/node/index.js')).href);
const server = await createServer({ root: webRoot, configFile: path.join(webRoot, 'vite.config.ts'),
  server: { middlewareMode: true }, appType: 'custom' });
const proof = { generatedAt: new Date().toISOString(), node: process.version, runner: 'Vite ssrLoadModule; no listening server',
  webRoot, testedSource: 'src/features/invitation/invitationSurround.ts',
  sourceSha256: createHash('sha256').update(fs.readFileSync(path.join(webRoot, 'src/features/invitation/invitationSurround.ts'))).digest('hex'), checks: [] };

function makeDoc({ entry, canvas, source } = {}) {
  const elements = new Map(), children = [];
  const computed = (style = {}) => ({ backgroundImage: 'none', backgroundColor: 'rgba(0, 0, 0, 0)', ...style,
    getPropertyValue(name) { return style[name] || ''; } });
  const entryElement = entry ? { computed: computed(entry) } : null;
  const doc = { children,
    getElementById(id) { return elements.get(id) || null; },
    querySelector(selector) { return selector.includes('data-v5-cover') ? entryElement : null; },
    defaultView: { getComputedStyle(element) { return element.computed; } },
    createElement(tagName) {
      return { tagName, id: '', attributes: new Map(), textContent: '',
        setAttribute(name, value) { this.attributes.set(name, value); },
        hasAttribute(name) { return this.attributes.has(name); },
        remove() { const index = children.indexOf(this); if (index >= 0) children.splice(index, 1);
          if (elements.get(this.id) === this) elements.delete(this.id); } };
    } };
  if (canvas) elements.set('root-page-container', { computed: computed(canvas) });
  if (source) elements.set('lovea-source-template', { textContent: JSON.stringify({ schemaVersion: 1,
    slug: 'no-reviewed-profile', nodes: { ROOT: {} }, canvas: source }) });
  doc.body = { appendChild(element) { children.push(element); elements.set(element.id, element); } };
  doc.head = { appendChild() { throw Error('Head insertion precedes the archived body background.'); } };
  return doc;
}

try {
  const { resolveInvitationSurround: resolve, installInvitationSurround: install,
    getInvitationSurroundForeground: foreground } = await server.ssrLoadModule('/src/features/invitation/invitationSurround.ts');
  function check(name, test) { test(); proof.checks.push({ name, status: 'passed' }); console.log('PASS:', name); }
  check('Deterministic neutral and catalog fallback; invalid catalog CSS cannot become a declaration', () => {
    assert.equal(resolve().source, 'fallback');
    assert.equal(resolve({ templateColor: '#123456' }).source, 'catalog');
    assert.equal(resolve({ templateColor: 'red; } body { display:none' }).source, 'fallback');
  });
  check('Reviewed palette takes precedence over catalog and archive-default white', () => {
    assert.equal(resolve({ templateSlug: 'thiep-cuoi-162', templateColor: '#123456' }).source, 'profile');
    const white = makeDoc({ canvas: { backgroundColor: 'rgb(255, 255, 255)' } });
    assert.equal(resolve({ doc: white, templateSlug: 'thiep-cuoi-162' }).source, 'profile');
  });
  check('A colored rendered canvas and source canvas take precedence over reviewed palette', () => {
    const colored = makeDoc({ canvas: { backgroundColor: 'rgb(33, 64, 54)' } });
    assert.deepEqual(resolve({ doc: colored, templateSlug: 'thiep-cuoi-162' }),
      { background: 'rgb(33, 64, 54)', accent: '#5C4325', source: 'canvas' });
    assert.equal(resolve({ doc: makeDoc({ source: { background: '#f9f1efff' } }) }).source, 'canvas');
  });
  const gradient = 'radial-gradient(circle at 50% 30%, rgb(249, 240, 224) 0%, rgb(220, 203, 176) 100%)';
  check('Loaded cover with nested rgb gradient wins over canvas and profile', () => {
    const cover = makeDoc({ entry: { backgroundImage: gradient, backgroundColor: 'rgb(255, 255, 255)' },
      canvas: { backgroundColor: 'rgb(33, 64, 54)' } });
    assert.equal(resolve({ doc: cover, templateSlug: 'thiep-cuoi-162' }).background, gradient);
  });
  check('Reject URLs, variable expressions, transparent colors, malformed stops and declaration injection', () => {
    for (const unsafe of ['url(https://example.test/private-photo.jpg)', 'linear-gradient(#fff, url(https://example.test/a))',
      'linear-gradient(#fff, #000); } * { display:none', 'var(--unknown)', 'rgba(0, 0, 0, 0)', 'linear-gradient(#fff, rgb(999, 0, 0))']) {
      assert.equal(resolve({ doc: makeDoc({ entry: { backgroundImage: unsafe } }), templateColor: '#123456' }).source, 'catalog', unsafe);
    }
  });
  check('Style targets desktop html/body only, appends after archived body CSS and cleans up safely across replacements', () => {
    const doc = makeDoc(), theme = { background: gradient, accent: '#790c24', source: 'rendered' };
    const disposeOld = install(doc, theme);
    assert.equal(doc.children.length, 1);
    assert.match(doc.children[0].textContent, /@media \(min-width: 601px\)/);
    assert.match(doc.children[0].textContent, /html, body \{ background:/);
    assert.doesNotMatch(doc.children[0].textContent, /root-page-container|data-node|data-cl-entry/);
    const disposeCurrent = install(doc, theme);
    assert.equal(doc.children.length, 1);
    disposeOld(); assert.equal(doc.children.length, 1);
    disposeCurrent(); disposeCurrent(); assert.equal(doc.children.length, 0);
    install(doc, { ...theme, background: 'url(https://example.test/private.jpg)' });
    assert.doesNotMatch(doc.children[0].textContent, /url\(/);
  });
  check('Foreground preserves readable light-palette labels and switches for dark rgb, shorthand hex and gradient stops', () => {
    assert.equal(foreground('#f8f1e7'), '#73645e');
    assert.equal(foreground('rgb(248, 241, 231)'), '#73645e');
    assert.equal(foreground('#111'), '#fff8ef');
    assert.equal(foreground('rgb(46, 16, 23)'), '#fff8ef');
    assert.equal(foreground('#bbb'), '#38221c');
    assert.equal(foreground('radial-gradient(circle at 50% 34%, #6e1721 0%, #430a12 62%, #240409 100%)'), '#fff8ef');
    assert.equal(foreground('linear-gradient(#f2ece4, #bbb)'), '#38221c');
    assert.equal(foreground('url(https://example.test/personal.jpg)'), '#73645e');
  });
  proof.status = 'passed';
} catch (error) {
  proof.status = 'failed'; proof.error = error.stack; throw error;
} finally {
  fs.writeFileSync(new URL('./invitation-surround-tests.json', import.meta.url), JSON.stringify(proof, null, 2));
  await server.close();
}
