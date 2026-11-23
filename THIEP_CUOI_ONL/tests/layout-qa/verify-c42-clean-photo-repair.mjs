import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { resolveCleanTemplateImageUrl, rewriteCleanTemplateImageUrls } from '../../frontend/src/features/invitation/templateCleanImages.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const publicDir = path.join(root, 'THIEP_CUOI_ONL/frontend/public');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const approved = read('specs/011-c42-clean-photo-repair/reviewed-assets.json');
const originals = read('specs/011-c42-clean-photo-repair/inventory.json');
const assets = read('THIEP_CUOI_ONL/frontend/src/features/invitation/cleanedTemplateAssets.json');
const restored = read('THIEP_CUOI_ONL/frontend/src/features/invitation/restoredTemplateAssets.json');
let crops = 0;
assert.equal(approved.length, 14);
for (const item of approved) {
  const value = assets[item.sourceKey];
  assert.equal(value.url, item.url);
  const bytes = fs.readFileSync(path.join(publicDir, item.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), item.outputSha256);
  if (item.method !== 'unmarked design resource') assert.ok(!item.url.includes('/restored/'));
  for (const host of ['assets', 'img', 'cdn']) {
    assert.equal(resolveCleanTemplateImageUrl(`https://${host}.cinelove.me/${item.sourceKey}.jpg`), item.url);
  }
  const original = originals.find(source => source.sourceKey === item.sourceKey);
  assert.equal(resolveCleanTemplateImageUrl(original.url), item.url, 'Old original-image rollback URLs must resolve to reviewed clean images');
  for (const [crop, url] of Object.entries(value.crops)) {
    const svg = fs.readFileSync(path.join(publicDir, url), 'utf8');
    const encoded = svg.match(/base64,([^"']+)/)?.[1];
    assert.ok(encoded);
    assert.equal(createHash('sha256').update(Buffer.from(encoded, 'base64')).digest('hex'), item.outputSha256);
    const old = restored[item.sourceKey]?.crops[crop];
    if (old) {
      assert.equal(resolveCleanTemplateImageUrl(old), url);
      assert.ok(rewriteCleanTemplateImageUrls(`<img src="${old}">`).includes(url));
    }
    crops++;
  }
}
const qr = read('specs/011-c42-clean-photo-repair/qr-verification.json');
assert.ok(qr.bothDecode && qr.samePayload);
console.log('Reviewed C42 clean assets passed', { assets: approved.length, cleanPhotos: 11, qr: true, crops });
