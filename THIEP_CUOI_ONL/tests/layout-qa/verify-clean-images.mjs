import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { resolveRecordedPath } from '../../scripts/workspace-paths.cjs';
import { resolveCleanTemplateImageUrl, rewriteCleanTemplateImageUrls } from '../../fe/web/src/features/invitation/templateCleanImages.ts';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const publicDir = path.join(workspace, 'THIEP_CUOI_ONL/fe/web/public');
const manifest = JSON.parse(fs.readFileSync(path.join(workspace, 'THIEP_CUOI_ONL/fe/web/src/features/invitation/cleanedTemplateAssets.json'), 'utf8'));
const restored = JSON.parse(fs.readFileSync(path.join(workspace, 'THIEP_CUOI_ONL/fe/web/src/features/invitation/restoredTemplateAssets.json'), 'utf8'));
const retired = JSON.parse(fs.readFileSync(path.join(workspace, 'THIEP_CUOI_ONL/reports/retired-template-images.json'), 'utf8')).removed;
function verifySourceHash(file, expected) {
  if (fs.existsSync(file)) {
    assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), expected, file);
    return;
  }
  const url = '/' + path.relative(publicDir, file).replaceAll('\\', '/');
  const record = retired.find(item => item.url === url);
  assert.ok(record?.replacement, 'Missing source without a recorded replacement: ' + file);
  assert.equal(record.sha256, expected, 'Retired source digest: ' + file);
  assert.equal(resolveCleanTemplateImageUrl(url), record.replacement);
  assert.ok(fs.existsSync(path.join(publicDir, record.replacement)), record.replacement);
}
let checked = 0;
for (const [key, item] of Object.entries(manifest)) {
  assert.ok(fs.existsSync(path.join(publicDir, item.url)), item.url);
  if (key.startsWith('templates/assets/')) {
    for (const source of [`https://assets.cinelove.me/${key}.jpg`, `https://img.cinelove.me/${key}.jpg?resize=100x`, `/legacy/cinelove/_external/assets.cinelove.me/${key}.jpg`, `../../../_external/assets.cinelove.me/${key}.jpg`]) {
      assert.equal(resolveCleanTemplateImageUrl(source), item.url, source);
      assert.ok(rewriteCleanTemplateImageUrls(`<div style="background-image:url(${source})"></div>`).includes(item.url));
    }
    const unknownCrop = `https://img.cinelove.me/${key}.jpg?crop=1,2,3,4`;
    assert.equal(resolveCleanTemplateImageUrl(unknownCrop), item.crops['1,2,3,4'] || unknownCrop);
    for (const [crop, url] of Object.entries(item.crops)) {
      assert.equal(resolveCleanTemplateImageUrl(`https://img.cinelove.me/${key}.jpg?crop=${crop}&resize=800x`), url);
      const svg = fs.readFileSync(path.join(publicDir, url), 'utf8');
      assert.ok(/data:image\/(?:png|webp|jpeg);base64,/.test(svg) && svg.includes('viewBox='));
    }
  } else {
    assert.equal(resolveCleanTemplateImageUrl(key), item.url);
    if (/^\/legacy\/cinelove\/(?:restored|repaired|inpainted|cleaned)\//.test(key)) {
      const relative = '../../../' + key.replace('/legacy/cinelove/', '');
      assert.equal(resolveCleanTemplateImageUrl(relative), item.url, relative);
      assert.ok(rewriteCleanTemplateImageUrls(`<img src="${relative}">`).includes(item.url));
    }
  }
  checked++;
}
assert.equal(resolveCleanTemplateImageUrl('https://example.com/my-wedding.jpg'), 'https://example.com/my-wedding.jpg');
assert.equal(resolveCleanTemplateImageUrl('../../../restored/unknown-photo.jpg'), '../../../restored/unknown-photo.jpg');
assert.equal(rewriteCleanTemplateImageUrls('<div>Thank you</div>'), '<div>Thank you</div>');
const reviews = JSON.parse(fs.readFileSync(path.join(workspace, 'specs/005-template-footer-clean-images/ai-results.json'), 'utf8').replace(/^\uFEFF/, ''));
const policy = JSON.parse(fs.readFileSync(path.join(workspace, 'THIEP_CUOI_ONL/fe/web/src/features/invitation/templateImagePolicy.json'), 'utf8'));
const restorationPath = path.join(workspace, 'specs/005-template-footer-clean-images/original-image-restoration.json');
const restorationAll = fs.existsSync(restorationPath) ? JSON.parse(fs.readFileSync(restorationPath, 'utf8')) : null;
const restoration = policy.mode === 'originals' ? restorationAll : null;
for (const item of reviews) {
  if (restorationAll?.derivedAliasesFromOriginal.some(entry => entry.missingResizedCache === item.source)) continue;
  verifySourceHash(resolveRecordedPath(item.source), item.sourceSha256);
}
console.log(`Clean image URL checks passed: ${checked} entries, retained sources or audited replacements verified`);
const originals = JSON.parse(fs.readFileSync(path.join(workspace, 'specs/005-template-footer-clean-images/restored-image-sources.json'), 'utf8'));
let restoredCount = 0;
for (const item of originals) {
  if (item.status === 'unavailable') continue;
  verifySourceHash(path.join(publicDir, item.url), item.sha256);
  const resolved = resolveCleanTemplateImageUrl(`https://assets.cinelove.me/${item.path}`, restored);
  assert.ok(resolved.startsWith('/legacy/cinelove/') || resolved.startsWith('/images/covers/'), item.path);
  assert.ok(fs.existsSync(path.join(publicDir, resolved)), resolved);
  restoredCount++;
}
console.log(`Exact restored source checks passed: ${restoredCount} assets`);
if (restoration) {
  for (const item of restoration.verified) {
    assert.equal(createHash('sha256').update(fs.readFileSync(path.join(publicDir, item.url))).digest('hex'), item.sha256);
  }
  for (const item of Object.values(manifest)) {
    assert.ok(!/\/cinelove\/(?:inpainted|cleaned)\//.test(item.url), item.url);
  }
  const configs = path.join(publicDir, 'legacy/cinelove/config');
  for (const name of fs.readdirSync(configs).filter(name => name.endsWith('.json'))) {
    const content = fs.readFileSync(path.join(configs, name), 'utf8');
    assert.ok(!/\/cinelove\/(?:inpainted|cleaned)\//.test(content), name);
  }
  console.log(`Original image publication checks passed: ${restoration.verified.length} file hashes; no active retouched references`);
}
