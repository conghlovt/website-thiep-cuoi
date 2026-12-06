import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { Writable } from 'node:stream'
import { legacyTemplatesMiddlewarePlugin } from '../../THIEP_CUOI_ONL/fe/web/tooling/legacyTemplatesPlugin.ts'
import { createLoveaDetailRedirect, resolveLoveaTemplatePath, withArchivedTemplateBase } from '../../THIEP_CUOI_ONL/fe/web/tooling/templateUrlAliases.ts'

const root = process.cwd(), directory = path.join(root, 'specs/116-unified-lovea-brand')
const fixture = fs.mkdtempSync(path.join(directory, '.tmp-alias-fixture-'))
const publicDir = path.join(fixture, 'public'), slug = 'qa-template', nativePrefix = '/legacy/cinelove/cinelove.me/template/'
const slot = path.join(publicDir, nativePrefix, slug), source = path.join(slot, 'preview.html')
const checks = []
const check = async (name, run) => { await run(); checks.push({ name, passed: true }) }
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, value) }
try {
  write(source, '<html><head><title>Lovea QA</title></head><body><h1>Original fixture</h1><img src="../../_next/qa.png"></body></html>')
  const outerDetail = path.join(publicDir, nativePrefix, slug + '.html')
  write(outerDetail, '<html><head><title>CineLove outer source</title></head><body><footer>Archived vendor contact and footer</footer></body></html>')
  write(path.join(publicDir, 'legacy/cinelove/config', slug + '.json'), JSON.stringify({ schemaVersion: 1, slug, rootId: 'ROOT', canvas: { width: 500, height: 1000 }, nodes: {}, media: {}, fonts: [], metadata: {}, assets: [], provenance: {} }))
  write(path.join(slot, 'photo.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><title>Fixture asset</title></svg>')
  write(path.join(slot, 'client_secret_canary.json'), '{"fixture":"not a real credential"}')
  const outside = path.join(fixture, 'outside-public'); write(path.join(outside, 'preview.html'), 'Outside fixture')
  fs.symlinkSync(outside, path.join(slot, 'escape'), 'junction')
  const plugin = legacyTemplatesMiddlewarePlugin(fixture)
  let middleware
  plugin.configureServer({ middlewares: { use(handler) { middleware = handler } } })
  const request = url => new Promise((resolve, reject) => {
    const chunks = [], headers = {}
    const response = new Writable({ write(chunk, _encoding, next) { chunks.push(Buffer.from(chunk)); next() } })
    response.statusCode = 200; response.setHeader = (key, value) => { headers[key] = value }
    response.on('finish', () => resolve({ status: response.statusCode, body: Buffer.concat(chunks).toString(), headers }))
    response.on('error', reject)
    middleware({ url }, response, () => { response.statusCode = 599; response.end() })
  })
  await check('Canonical and saved legacy previews are prepared from the same original', async () => {
    const old = await request(nativePrefix + slug + '/preview.html'), current = await request('/templates/lovea/' + slug + '/preview.html?cover=reviewed')
    assert.equal(old.status, 200); assert.equal(current.status, 200)
    assert.match(old.body, /Original fixture/); assert.match(current.body, /Original fixture/)
    assert.ok(!old.body.includes('<base ')); assert.match(current.body, /<base href="\/legacy\/cinelove\/cinelove.me\/template\/qa-template\/">/)
    assert.equal(current.body.replace(/<base[^>]+>/, ''), old.body)
  })
  await check('Relative resources return original bytes and MIME', async () => {
    const response = await request('/templates/lovea/' + slug + '/photo.svg')
    assert.equal(response.status, 200); assert.equal(response.headers['Content-Type'], 'image/svg+xml')
    assert.equal(response.body, fs.readFileSync(path.join(slot, 'photo.svg'), 'utf8'))
  })
  await check('Canonical detail aliases show the prepared wedding rather than the raw vendor wrapper', async () => {
    const response = await request('/templates/lovea/' + slug + '.html?cover=reviewed')
    assert.equal(response.status, 200); assert.match(response.headers['Content-Type'], /text\/html/)
    assert.match(response.body, /Original fixture/); assert.match(response.body, /<base href=/)
    assert.ok(!response.body.includes('CineLove outer source')); assert.ok(!response.body.includes('Archived vendor contact and footer'))
    assert.match(fs.readFileSync(outerDetail, 'utf8'), /CineLove outer source/)
    assert.equal((await request('/templates/lovea/missing-detail.html')).status, 404)
  })
  await check('Saved native detail bookmarks redirect only to a verified canonical wedding', async () => {
    const response = await request(nativePrefix + slug + '.html?cover=reviewed&guest=qa')
    assert.equal(response.status, 302)
    assert.equal(response.headers.Location, '/templates/lovea/qa-template/preview.html?cover=reviewed&guest=qa')
    assert.equal(response.headers['Cache-Control'], 'no-store'); assert.equal(response.body, '')
    assert.equal((await request(nativePrefix + 'missing-detail.html')).status, 404)
    assert.equal((await request(nativePrefix + 'x%00.html')).status, 404)
    assert.equal((await request(nativePrefix + 'x%5c.html')).status, 404)
    assert.equal((await request(nativePrefix + '..html')).status, 404)
    assert.equal((await request(nativePrefix + '...html')).status, 404)
    assert.match(fs.readFileSync(outerDetail, 'utf8'), /CineLove outer source/)
  })
  await check('Missing canonical resources do not become SPA HTML or transparent image placeholders', async () => {
    for (const suffix of ['missing.png', 'missing.css', 'unknown/preview.html']) {
      const response = await request('/templates/lovea/' + slug + '/' + suffix)
      assert.equal(response.status, 404); assert.match(response.headers['Content-Type'], /text\/plain/)
    }
  })
  await check('Alias and legacy credential paths are denied', async () => {
    for (const prefix of ['/templates/lovea/', nativePrefix]) {
      assert.equal((await request(prefix + slug + '/client_secret_canary.json')).status, 403)
    }
  })
  await check('Raw, encoded and Windows traversal aliases are rejected before normalization', async () => {
    for (const suffix of ['../outside', '%2e%2e%2foutside', '%2e%2e/outside', 'x/../../outside', '%2e%2e%5coutside', 'x%00/preview.html', '..html', '...html']) {
      const response = await request('/templates/lovea/' + suffix)
      assert.ok(response.status === 400 || response.status === 403, suffix + ': ' + response.status)
    }
  })
  await check('Alias cannot follow an archived link outside public', async () => {
    assert.equal((await request('/templates/lovea/' + slug + '/escape/preview.html')).status, 404)
  })
  await check('Warm cache does not hide a deleted source preview', async () => {
    fs.unlinkSync(source)
    assert.equal((await request('/templates/lovea/' + slug + '/preview.html')).status, 404)
    write(source, '<html><head><title>Lovea</title></head><body>Original fixture</body></html>')
  })
  await check('Build emits two prepared HTML paths while keeping the source tree intact', async () => {
    const before = fs.readFileSync(source), beforeOuter = fs.readFileSync(outerDetail), output = path.join(fixture, 'output')
    plugin.writeBundle({ dir: output })
    const old = fs.readFileSync(path.join(output, nativePrefix, slug, 'preview.html'), 'utf8')
    const current = fs.readFileSync(path.join(output, 'templates/lovea', slug, 'preview.html'), 'utf8')
    assert.equal(current.replace(/<base[^>]+>/, ''), old)
    assert.deepEqual(fs.readFileSync(source), before)
    assert.ok(!fs.existsSync(path.join(output, 'templates/lovea', slug, 'photo.svg')))
    assert.equal(fs.readFileSync(path.join(output, 'templates/lovea', slug + '.html'), 'utf8'), createLoveaDetailRedirect(slug))
    assert.equal(fs.readFileSync(path.join(output, nativePrefix, slug + '.html'), 'utf8'), createLoveaDetailRedirect(slug, true))
    assert.deepEqual(fs.readFileSync(outerDetail), beforeOuter)
  })
  await check('Static detail navigation preserves query and hash without activating the wedding cover', () => {
    const html = createLoveaDetailRedirect(slug), script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
    let target
    new Function('location', script)({ search: '?cover=reviewed&guest=qa', hash: '#rsvp', replace(value) { target = value } })
    assert.equal(target, './qa-template/preview.html?cover=reviewed&guest=qa#rsvp')
    assert.match(html, /<title>Thiệp cưới Lovea<\/title>/); assert.match(html, /<noscript>/)
    assert.ok(!/http-equiv|\.click\(|dispatchEvent|openEnvelope/.test(html))
    assert.match(html, /href="\.\/qa-template\/preview.html"/)
    const nativeHtml = createLoveaDetailRedirect(slug, true), nativeScript = nativeHtml.match(/<script>([\s\S]*?)<\/script>/)[1]
    new Function('location', nativeScript)({ search: '?cover=reviewed', hash: '#rsvp', replace(value) { target = value } })
    assert.equal(target, '/templates/lovea/qa-template/preview.html?cover=reviewed#rsvp')
    assert.match(nativeHtml, /href="\/templates\/lovea\/qa-template\/preview.html"/)
  })
  await check('Alias prefix matching and base insertion are exact and idempotent', () => {
    assert.equal(resolveLoveaTemplatePath('/templates/lovea-other/qa/preview.html'), undefined)
    assert.equal(resolveLoveaTemplatePath('/templates/lovea/qa/preview.html'), nativePrefix + 'qa/preview.html')
    assert.equal(resolveLoveaTemplatePath('/templates/lovea/qa.html'), nativePrefix + 'qa/preview.html')
    assert.equal(resolveLoveaTemplatePath('/templates/lovea/preview.html'), nativePrefix + 'preview.html')
    const html = withArchivedTemplateBase('<html><head></head><body>QA</body></html>', slug)
    assert.equal(withArchivedTemplateBase(html, slug), html)
  })
  fs.writeFileSync(path.join(directory, 'template-alias-checks.json'), JSON.stringify({ passed: checks.length, total: checks.length, checks }, null, 2))
  console.log(JSON.stringify({ passed: checks.length, total: checks.length }))
} finally {
  const resolved = fs.realpathSync(fixture), expected = fs.realpathSync(directory) + path.sep
  assert.ok(resolved.startsWith(expected) && path.basename(resolved).startsWith('.tmp-alias-fixture-'))
  fs.rmSync(resolved, { recursive: true, force: true })
}
