import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { resolveCleanTemplateImageUrl, rewriteCleanTemplateImageUrls } from '../../fe/web/src/features/invitation/templateCleanImages.ts';

const app = fileURLToPath(new URL('../../', import.meta.url));
const publicDir = path.join(app, 'fe/web/public');
const removed = JSON.parse(fs.readFileSync(path.join(app, 'reports/retired-template-images.json'), 'utf8')).removed;
const aliases = JSON.parse(fs.readFileSync(path.join(app, 'fe/web/src/features/invitation/retiredTemplateImages.json'), 'utf8'));

test('retired source images are absent and every alias resolves to a retained replacement', () => {
  assert.equal(removed.filter(item => item.replacement).length, 774);
  assert.equal(removed.filter(item => !item.replacement).length, 6);
  assert.equal(Object.keys(aliases).length, 774);
  for (const item of removed) {
    assert.ok(!fs.existsSync(path.join(publicDir, item.url)), item.url);
    assert.match(item.sha256, /^[a-f0-9]{64}$/);
    if (!item.replacement) continue;
    assert.ok(fs.statSync(path.join(publicDir, item.replacement)).isFile(), item.replacement);
    assert.equal(aliases[item.url], item.replacement);
    assert.equal(resolveCleanTemplateImageUrl(item.url), item.replacement);
    assert.equal(rewriteCleanTemplateImageUrls(`<img src="${item.url}">`), `<img src="${item.replacement}">`);
    const relative = '../../../' + item.url.replace('/legacy/cinelove/', '');
    assert.equal(resolveCleanTemplateImageUrl(relative), item.replacement);
  }
});
