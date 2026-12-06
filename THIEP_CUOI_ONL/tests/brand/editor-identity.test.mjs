import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LOVEA_CANVAS_ENGINE,
  LEGACY_EDITOR_PAGES_KEY,
  getLoveaSourceTemplateElement,
  isLoveaCanvasEngine,
  isLoveaTemplateSource,
  sameLoveaTemplateSource,
} from '../../fe/web/src/utils/loveaIdentity.ts';

test('new documents use the canonical Lovea engine', () => {
  assert.equal(LOVEA_CANVAS_ENGINE, 'LOVEA_CANVAS_V1');
});

for (const value of ['LOVEA_CANVAS_V1', 'CINELOVE_CANVAS_V1']) {
  test(`existing documents remain readable: ${value}`, () => {
    assert.equal(isLoveaCanvasEngine(value), true);
  });
}

for (const value of ['LOVEA_CANVAS_V2', 'CINELOVE_CANVAS_V2', '', null, {}]) {
  test(`unsupported engine remains unsupported: ${JSON.stringify(value)}`, () => {
    assert.equal(isLoveaCanvasEngine(value), false);
  });
}

for (const value of ['LOVEA', 'CINELOVE', 'CHUNGDOI']) {
  test(`old source identity resolves to Lovea: ${value}`, () => {
    assert.equal(sameLoveaTemplateSource('LOVEA', value), true);
  });
}

for (const value of ['ALL', '', null, {}]) {
  test(`unsupported source cannot match a Lovea template: ${JSON.stringify(value)}`, () => {
    assert.equal(isLoveaTemplateSource(value), false);
    assert.equal(sameLoveaTemplateSource(value, value), false);
  });
}

test('explicit legacy recovery keeps the original storage namespace', () => {
  assert.equal(LEGACY_EDITOR_PAGES_KEY, 'cinelove_pages_v1');
});

test('canonical metadata wins over legacy metadata', () => {
  const current = { id: 'new' }, previous = { id: 'old' };
  const document = { getElementById: id => id === 'lovea-source-template' ? current : previous };
  assert.equal(getLoveaSourceTemplateElement(document), current);
});

test('archived metadata remains readable', () => {
  const previous = { id: 'old' };
  const document = { getElementById: id => id === 'cinelove-source-template' ? previous : null };
  assert.equal(getLoveaSourceTemplateElement(document), previous);
});

test('missing metadata returns null without fabricating source content', () => {
  assert.equal(getLoveaSourceTemplateElement({ getElementById: () => null }), null);
});
