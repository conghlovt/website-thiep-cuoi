import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

test('live catalog hides selections, preserves source assets and refreshes generated versions', async () => {
  const originalFetch = globalThis.fetch;
  const source = { id: 'source-one', slug: 'source-one', code: 'CL001', name: 'Original',
    demoUrl: '/templates/source-one.html', originalSlug: 'source-one', source: 'LOVEA',
    openingEffectType: 'CURTAIN', thumbnailUrl: '/cover.jpg' };
  const templates = [source];
  globalThis.__loveaRegistryTestTemplates = templates;
  const text = (await readFile(new URL('../src/services/publicTemplateRegistry.ts', import.meta.url), 'utf8'))
    .replace("import { WEDDING_TEMPLATES } from './catalogData';", 'const WEDDING_TEMPLATES = globalThis.__loveaRegistryTestTemplates;');
  const code = stripTypeScriptTypes(text, { mode: 'strip' });
  const registry = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
  const base = { id: 'database-source-uuid', slug: 'source-one', code: 'CL001', original_slug: 'source-one',
    name: 'Source updated', description: '', style_category: 'Traditional', color_code: '#8b5e5e',
    color_label: '', tier: 'FREE', thumbnail_url: '/new-cover.jpg', preview_url: '/untrusted-replacement.html',
    is_new: false, is_featured: false, is_bilingual: true, usage_count: 0, admin_generated: false,
    admin_published_version: null, admin_status: 'PUBLISHED' };
  const generated = { ...base, id: 'generated-uuid', slug: 'generated', code: 'LV-GENERATED', original_slug: 'generated',
    admin_generated: true, preview_url: '/api/v1/templates/generated-uuid/document?version=1', admin_published_version: 1,
    config: { cover: { sampleBride: 'First bride' }, openingEffect: { type: 'ENVELOPE' } } };
  let rows = [base, generated];
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ success: true, data: rows }) });
  try {
    await registry.loadPublicTemplateCatalog(true);
    assert.equal(registry.publishedTemplates().length, 2);
    assert.equal(source.demoUrl, '/templates/source-one.html');
    assert.equal(source.openingEffectType, 'CURTAIN');
    assert.equal(source.name, 'Source updated');
    const created = templates.find(template => template.id === 'generated-uuid');
    assert.equal(created.demoUrl, generated.preview_url);
    rows = [{ ...base, admin_status: 'HIDDEN' }, { ...generated,
      preview_url: '/api/v1/templates/generated-uuid/document?version=2', admin_published_version: 2,
      config: { cover: { sampleBride: 'Second bride' }, openingEffect: { type: 'PHOTO_FRAME' } } }];
    await registry.loadPublicTemplateCatalog(true);
    assert.deepEqual(registry.publishedTemplates().map(template => template.id), ['generated-uuid']);
    assert.equal(templates[0], source, 'Hidden source remains resolvable for existing invitations');
    assert.equal(created.demoUrl, '/api/v1/templates/generated-uuid/document?version=2');
    assert.equal(created.sampleCouple.brideName, 'Second bride');
    assert.equal(created.openingEffectType, 'PHOTO_FRAME');
    rows = [{ ...base, code: 'LV-RENAMED', slug: 'renamed-original', editor_source_id: 'source-one' },
      { ...base, id: 'clone-uuid', code: 'LV-CLONE', slug: 'source-clone', editor_source_id: 'clone-uuid',
        preview_url: '/templates/source-one.html' }];
    await registry.loadPublicTemplateCatalog(true);
    assert.equal(templates.find(template => template.id === 'source-one'), source);
    assert.equal(source.slug, 'renamed-original');
    assert.equal(source.code, 'LV-RENAMED');
    assert.equal(source.demoUrl, '/templates/source-one.html');
    const clone = templates.find(template => template.id === 'clone-uuid');
    assert.notEqual(clone, source);
    assert.equal(clone.openingEffectType, 'CURTAIN');
    assert.equal(clone.demoUrl, '/templates/source-one.html');
    globalThis.fetch = async () => { throw new Error('offline'); };
    await assert.rejects(registry.loadPublicTemplateCatalog(true), /offline/);
    assert.equal(registry.publishedTemplates().length, 2, 'Failed refresh does not fabricate or erase confirmed metadata');
  } finally {
    globalThis.fetch = originalFetch;
    delete globalThis.__loveaRegistryTestTemplates;
  }
});
