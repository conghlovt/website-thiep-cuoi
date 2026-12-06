import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { checkCatalogs, syncBackendCatalog, writeCatalogs } from '../../scripts/catalog-files.mjs'

const appRoot = fileURLToPath(new URL('../../', import.meta.url))
const frontend = 'fe/web/src/services/fullTemplateCatalog.json'
const backend = 'be/src/main/resources/data/fullTemplateCatalog.json'
const profileFiles = ['weddingCoverV5Profiles.json', 'portraitEntryProfiles.json', 'editorialEntryProfiles.json', 'folioEntryProfiles.json', 'experimentalEntryProfiles.json', 'illustratedEntryProfiles.json']

function withFixture(run) {
  const temporaryParent = fs.realpathSync(os.tmpdir())
  const directory = fs.mkdtempSync(path.join(temporaryParent, 'lovea-catalog-'))
  const write = (relative, content) => {
    const destination = path.join(directory, relative)
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.writeFileSync(destination, typeof content === 'string' ? content : JSON.stringify(content, null, 2))
  }
  try {
    write(frontend, [{ id: 'cl-thiep-cuoi-1', style: 'ARTISTIC', primaryColor: '#123456', subStyle: 'ART_CHIBI_CARTOON' }])
    write(backend, [{ id: 'cl-thiep-cuoi-1', style: 'ROMANTIC', primaryColor: '#ffffff' }])
    run({ directory, write, read: relative => fs.readFileSync(path.join(directory, relative)),
      cli: (...args) => spawnSync(process.execPath, ['scripts/build-full-catalog.mjs', ...args], { cwd: directory, encoding: 'utf8' }) })
  } finally {
    const resolved = fs.realpathSync(directory)
    const prefix = (temporaryParent + path.sep).toLowerCase()
    assert.ok(resolved.toLowerCase().startsWith(prefix) && path.basename(resolved).startsWith('lovea-catalog-'))
    fs.rmSync(resolved, { recursive: true, force: true })
  }
}

function installCli(fixture, withSource = false) {
  for (const file of ['build-full-catalog.mjs', 'catalog-files.mjs']) {
    fixture.write('scripts/' + file, fs.readFileSync(path.join(appRoot, 'scripts', file), 'utf8'))
  }
  if (!withSource) return
  fixture.write('fe/web/src/services/retiredTemplateSlugs.json', [])
  for (const file of profileFiles) fixture.write('fe/web/src/features/invitation/' + file, {})
}

test('drift check is read-only and catches a changed field on an existing ID', () => withFixture(({ directory, read }) => {
  const beforeFrontend = read(frontend), beforeBackend = read(backend)
  assert.deepEqual(checkCatalogs(directory), { count: 1, equal: false })
  assert.deepEqual(read(frontend), beforeFrontend)
  assert.deepEqual(read(backend), beforeBackend)
}))

test('sync preserves reviewed frontend bytes, including formatting, and is idempotent', () => withFixture(({ directory, write, read }) => {
  write(frontend, '[ { "id": "cl-thiep-cuoi-1", "hasMusic": false, "openingEffectLabel": null } ]\n')
  const original = read(frontend)
  assert.equal(syncBackendCatalog(directory), 1)
  assert.deepEqual(read(frontend), original)
  assert.deepEqual(read(backend), original)
  assert.deepEqual(checkCatalogs(directory), { count: 1, equal: true })
  const modifiedTime = fs.statSync(path.join(directory, backend)).mtimeMs
  syncBackendCatalog(directory)
  assert.equal(fs.statSync(path.join(directory, backend)).mtimeMs, modifiedTime)
}))

test('invalid or duplicate canonical IDs cannot overwrite backend or either builder output', () => withFixture(({ directory, write, read }) => {
  const originalBackend = read(backend)
  for (const invalid of [[], {}, [{ id: 'same' }, { id: 'same' }], [{ id: '' }]]) {
    write(frontend, invalid)
    const originalFrontend = read(frontend)
    assert.throws(() => syncBackendCatalog(directory))
    assert.deepEqual(read(backend), originalBackend)
    assert.throws(() => writeCatalogs(directory, invalid))
    assert.deepEqual(read(frontend), originalFrontend)
    assert.deepEqual(read(backend), originalBackend)
  }
}))

test('CLI check reports nonzero on drift without repairing or regenerating data', () => withFixture(fixture => {
  installCli(fixture)
  const beforeFrontend = fixture.read(frontend), beforeBackend = fixture.read(backend)
  const result = fixture.cli('--check-catalog')
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stdout, /catalogs differ/)
  assert.deepEqual(fixture.read(frontend), beforeFrontend)
  assert.deepEqual(fixture.read(backend), beforeBackend)
}))

test('CLI sync/check work without source HTML, cover profiles or retired-slug inputs', () => withFixture(fixture => {
  installCli(fixture)
  const beforeFrontend = fixture.read(frontend)
  assert.equal(fixture.cli('--sync-catalog').status, 0)
  assert.deepEqual(fixture.read(frontend), beforeFrontend)
  assert.deepEqual(fixture.read(backend), beforeFrontend)
  assert.equal(fixture.cli('--check-catalog').status, 0)
}))

test('cover synchronization uses frontend metadata and writes identical catalogs', () => withFixture(fixture => {
  installCli(fixture, true)
  fixture.write(frontend, [{ id: 'cl-thiep-cuoi-1', originalSlug: 'thiep-cuoi-1', source: 'CINELOVE', demoUrl: '/one/preview.html', style: 'ARTISTIC', subStyle: 'ART_CHIBI_CARTOON', primaryColor: '#123456', hasMusic: false }])
  fixture.write('fe/web/src/features/invitation/weddingCoverV5Profiles.json', { 'thiep-cuoi-1': { code: 'C1', effect: 'fold' } })
  fixture.write('fe/web/public/images/covers/v5/C1/preview.jpg', 'fixture asset presence only')
  const result = fixture.cli('--sync-covers')
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(fixture.read(backend), fixture.read(frontend))
  const [item] = JSON.parse(fixture.read(frontend))
  assert.equal(item.style, 'ARTISTIC')
  assert.equal(item.subStyle, 'ART_CHIBI_CARTOON')
  assert.equal(item.primaryColor, '#123456')
  assert.equal(item.hasMusic, false)
  assert.equal(item.thumbnailUrl, '/images/covers/v5/C1/preview.jpg')
  assert.equal(item.openingEffectType, 'ENVELOPE')
}))

test('default discovery preserves reviewed false/null values and taxonomy, and adds new source IDs', () => withFixture(fixture => {
  installCli(fixture, true)
  const reviewed = { id: 'cl-thiep-cuoi-1', name: 'Reviewed title', style: 'ARTISTIC', subStyle: 'ART_CHIBI_CARTOON', primaryColor: '#123456', hasMusic: false, hasQrGift: null, openingEffectLabel: null }
  fixture.write(frontend, [reviewed])
  for (const id of [1, 2]) {
    const source = 'fe/web/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-' + id
    fixture.write(source + '.html', '<script type="application/ld+json">' + JSON.stringify({ '@type': 'CreativeWork', name: 'Source title ' + id, identifier: 'CL-' + id, description: 'Source description' }) + '</script>')
    fixture.write(source + '/preview.html', '<main>Invitation fixture</main>')
  }
  const result = fixture.cli()
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(fixture.read(backend), fixture.read(frontend))
  const items = JSON.parse(fixture.read(frontend)), existing = items.find(item => item.id === reviewed.id), added = items.find(item => item.id === 'cl-thiep-cuoi-2')
  for (const [key, value] of Object.entries(reviewed)) assert.deepEqual(existing[key], value, key)
  assert.equal(items.length, 2)
  assert.equal(added.name, 'Source title 2')
  assert.equal(added.hasMusic, true)
  assert.equal(added.hasQrGift, true)
  assert.ok(!Object.hasOwn(added, 'subStyle'))
  assert.ok(!Object.hasOwn(added, 'openingEffectLabel'))
}))

test('conflicting CLI operations fail before writing either catalog', () => withFixture(fixture => {
  installCli(fixture)
  const beforeFrontend = fixture.read(frontend), beforeBackend = fixture.read(backend)
  const result = fixture.cli('--check-catalog', '--sync-catalog')
  assert.notEqual(result.status, 0)
  assert.deepEqual(fixture.read(frontend), beforeFrontend)
  assert.deepEqual(fixture.read(backend), beforeBackend)
}))
