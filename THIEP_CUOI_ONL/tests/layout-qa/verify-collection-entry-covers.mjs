import { chromium } from 'playwright';
import { stripTypeScriptTypes } from 'node:module';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

// Tests the installer exactly as archived preview HTML serializes it: no module closure.
const moduleUrl = new URL('../../frontend/src/features/invitation/collectionEntryCovers.ts', import.meta.url);
const source = stripTypeScriptTypes(await fs.readFile(moduleUrl, 'utf8')).replace('export function', 'function');
const openingUrl = new URL('../../frontend/src/features/invitation/sourceOpening.ts', import.meta.url);
const opening = stripTypeScriptTypes(await fs.readFile(openingUrl, 'utf8'))
  .replace(/import .*?;\n/, 'function getSourceTemplate(){ return {metadata:{openingEffect:{type:"curtain"}}}; }\n')
  .replaceAll('export function', 'function').replaceAll('export const', 'const');
const root = new URL('../../frontend/public/', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true, args: ['--no-sandbox'] });
const results = [];
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport });
    await context.route('https://covers.test/images/**', async route => {
      const path = new URL(route.request().url()).pathname.slice(1);
      await route.fulfill({ body: await fs.readFile(new URL(path, root)), contentType: 'image/webp' });
    });
    await context.route(/^https:\/\/covers\.test\/(?:\?.*)?$/, route => route.fulfill({ body: '<!doctype html><html lang="vi"><body><main id="root-page-container"><p data-field="bride">Nguyễn Thị Ngọc Ánh</p><p data-field="groom">Trần Minh Khang</p><p data-field="date">30.11.2026</p><h1>Nội dung thiệp thật</h1></main><div class="card-opening-container">Lớp mở cũ</div><div class="envelope-container close"><div class="animated-envelope-component">Phong bì cũ</div></div></body></html>', contentType: 'text/html' }));
    for (const number of [1, 2, 9, 16, 20, 23, 28, 30, 34, 39, 52, 55]) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('https://covers.test/?khach=' + encodeURIComponent('Gia đình Nguyễn Hoàng Minh Anh và Trần Thị Ngọc Ánh'));
      await page.addScriptTag({ content: source + '\n' + opening + `\ninstallCollectionEntryCover(document,'thiep-cuoi-${number}');` });
      assert.equal(await page.locator('[data-cl-collection-cover]').count(), 1);
      await page.addScriptTag({ content: `installCollectionEntryCover(document,'thiep-cuoi-${number}');` });
      assert.equal(await page.locator('[data-cl-collection-cover]').count(), 1, 'idempotent installation');
      assert.equal(await page.locator('.card-opening-container').isVisible(), false);
      assert.equal(await page.locator('[data-cl-cover-role="bride"]').textContent(), 'Nguyễn Thị Ngọc Ánh');
      await page.evaluate(() => document.dispatchEvent(new CustomEvent('cl:entry-cover-data', { detail: { bride: '<img src=x onerror=alert(1)>', groom: 'Tên mới' } })));
      assert.equal(await page.locator('[data-cl-cover-role="bride"] img').count(), 0, 'text remains inert');
      const overflow = await page.locator('[data-cl-cover-role="guest"]').evaluate(el => el.scrollWidth > el.clientWidth + 1);
      assert.equal(overflow, false, 'long guest fits');
      const loaded = await page.evaluate(async () => {
        const image = new Image();
        image.src = getComputedStyle(document.querySelector('.cl-collection-panel')).backgroundImage.slice(5, -2);
        await image.decode(); return image.naturalWidth;
      });
      assert.equal(loaded, 1200);
      await page.locator('#cl-collection-entry-cover button').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('#cl-collection-entry-cover').style.display === 'none');
      assert.equal(await page.locator('#root-page-container').isVisible(), true);
      assert.equal(await page.locator('.card-opening-container').isVisible(), false);
      assert.equal(await page.locator('.animated-envelope-component').isVisible(), false);
      await page.evaluate(() => setSourceOpening(document, false));
      assert.equal(await page.locator('[data-cl-collection-cover]').isVisible(), true, 'reopen restores cover');
      await page.evaluate(() => setSourceOpening(document, true));
      await page.waitForFunction(() => document.querySelector('#cl-collection-entry-cover').style.display === 'none');
      assert.deepEqual(errors, []);
      results.push({ number, viewport: viewport.width, passed: true });
      await page.close();
    }
    await context.close();
  }
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.setContent('<main id="root-page-container">Thiệp</main>');
  await page.addScriptTag({ content: source + "\ninstallCollectionEntryCover(document,'thiep-cuoi-1');" });
  await page.locator('button').click();
  assert.equal(await page.locator('[data-cl-collection-cover]').isVisible(), false, 'reduced motion is immediate');
  await context.close();
  console.log(JSON.stringify({ passed: results.length, reducedMotion: true, results }, null, 2));
} finally { await browser.close(); }
