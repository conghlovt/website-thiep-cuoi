// Real homepage data. Error probes abort transport; they never fulfill catalog records.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const origin = 'http://localhost:5183';
const api = 'http://localhost:8093/api/v1/templates/admin-catalog';
const out = path.join(__dirname, 'home-collection-live');
fs.mkdirSync(out, { recursive: true });
const checks = [], transportChecks = [], errors = [], responses = [], layouts = [];
const record = name => checks.push({ name, passed: true });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function observe(page, phase) {
  page.on('pageerror', error => errors.push({ phase, message: error.message }));
  page.on('response', response => {
    const pathname = new URL(response.url()).pathname;
    if (pathname.startsWith('/api/v1/')) responses.push({ phase, path: pathname, status: response.status() });
  });
}
async function noOverflow(page, label) {
  const sizes = await page.evaluate(() => ({ viewport: innerWidth, width: document.documentElement.scrollWidth }));
  layouts.push({ label, ...sizes }); assert.ok(sizes.width <= sizes.viewport + 1, label + ' page overflow');
}
async function ready(page, count) {
  const wall = page.locator('#bo-suu-tap'); await wall.waitFor();
  await page.waitForFunction(expected => document.querySelectorAll('#bo-suu-tap [data-copy="0"] .lovea-wall-item').length === expected, count);
  assert.equal(await wall.locator('.lovea-wall-row').count(), 2);
  const ids = await wall.locator('[data-copy="0"] figure[data-template-id]').evaluateAll(nodes => nodes.map(node => node.dataset.templateId));
  assert.equal(ids.length, count); assert.equal(new Set(ids).size, count);
  assert.equal(await wall.locator('.lovea-wall-motion-copy,.lovea-wall-manual-copy,.lovea-wall-hint,.lovea-wall-pause').count(), 0);
  assert.equal(await wall.getByRole('button', { name: /Dừng chuyển động|Tiếp tục chuyển động/ }).count(), 0);
  assert.ok(!(await wall.innerText()).includes('Rê chuột để xem nội dung chuyển động'));
  assert.ok(!(await wall.innerText()).includes('Trên điện thoại, vuốt ngang để khám phá'));
  return wall;
}
async function visibleImages(page, wall) {
  await wall.locator('h2').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const images = [...document.querySelectorAll('#bo-suu-tap .lovea-showcase-visual>img')].filter(image => {
      const r = image.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
    });
    return images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0);
  });
  return page.evaluate(() => [...document.querySelectorAll('#bo-suu-tap .lovea-showcase-visual>img')].filter(image => {
    const r = image.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight && image.naturalWidth > 0;
  }).length);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let page;
  try {
    const apiContext = await browser.newContext();
    const response = await apiContext.request.get(api); assert.equal(response.status(), 200);
    const body = await response.json(); assert.equal(body.success, true);
    const publishedCount = body.data.filter(item => item.admin_status === 'PUBLISHED').length;
    assert.ok(publishedCount > 0); record(`Actual catalog API provides ${publishedCount} published records`);
    await apiContext.close();
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: width === 1440 ? 1100 : 844 }, isMobile: width === 390, hasTouch: width === 390 });
      page = await context.newPage(); observe(page, `${width} fresh browser`);
      let release; const gate = new Promise(resolve => { release = resolve; });
      const gatedRequest = async route => { await gate; await route.continue(); };
      await page.route('**/api/v1/templates/admin-catalog', gatedRequest);
      await page.goto(origin, { waitUntil: 'domcontentloaded' });
      const wall = page.locator('#bo-suu-tap');
      await wall.getByRole('status').filter({ hasText: 'Đang tải mẫu thiệp' }).waitFor();
      assert.equal(await wall.locator('.lovea-wall-item').count(), 0);
      release();
      await ready(page, publishedCount); await page.unroute('**/api/v1/templates/admin-catalog', gatedRequest);
      await page.getByRole('button', { name: 'Xem thiệp mẫu', exact: true }).waitFor();
      assert.equal(await page.locator('.lovea-home-ref-facts strong').first().textContent(), String(publishedCount));
      assert.equal(await page.locator('.lovea-home-ref-device-link').count(), 1);
      assert.equal(await page.locator('.lovea-home-ref-story').count(), 3);
      assert.equal(await page.locator('.lovea-home-ref-faq-poster').count(), 1);
      const loaded = await visibleImages(page, wall); await noOverflow(page, `${width} populated wall`);
      if (width === 390) {
        await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
        const top = await wall.evaluate(element => element.getBoundingClientRect().top + scrollY - 85);
        await page.evaluate(value => window.scrollTo({ top: value, behavior: 'instant' }), top);
        await page.mouse.move(1, 1); await delay(180);
        await page.screenshot({ path: path.join(out, 'wall-390.png'), animations: 'disabled' });
      } else await wall.screenshot({ path: path.join(out, `wall-${width}.png`), animations: 'disabled' });
      record(`Cold ${width}px page hydrates two rows/${publishedCount} unique published cards; ${loaded} viewport images loaded; requested copy/control absent`);
      record(`${width}px hero sample CTA, actual count, editor/FAQ links and three story links restored`);
      const first = wall.locator('[data-copy="0"] .lovea-showcase-visual').first();
      const trigger = first.locator('.card-preview-trigger');
      await trigger.focus();
      const information = first.getByRole('button', { name: 'Xem thông tin mẫu', exact: true });
      await information.focus(); await information.press('Enter');
      await page.getByRole('dialog', { name: /^Chi tiết mẫu / }).waitFor();
      await page.getByRole('dialog').screenshot({ path: path.join(out, `preview-modal-${width}.png`), animations: 'disabled' });
      await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({ state: 'hidden' });
      record(`${width}px actual template information preview opens and dismisses`);
      if (width === 390) {
        await wall.locator('.lovea-wall-row').first().scrollIntoViewIfNeeded();
        const row = wall.locator('.lovea-wall-row').first(); await row.evaluate(element => { element.scrollLeft = 0; });
        const box = await row.boundingBox(); assert.ok(box);
        const y = Math.min(760, Math.max(100, box.y + box.height / 2));
        const cdp = await context.newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 320, y }] });
        for (let index = 1; index <= 8; index++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 320 - index * 30, y }] }); await delay(25); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await delay(500);
        const moved = await row.evaluate(element => element.scrollLeft); assert.ok(moved > 40, 'Native mobile pan should move the row');
        record(`390px native CDP touch pan moves horizontal row (${Math.round(moved)}px)`);
      }
      await noOverflow(page, `${width} after interactions`); await context.close();
    }
    const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
    page = await reduced.newPage(); observe(page, 'reduced motion'); await page.goto(origin);
    const staticWall = await ready(page, publishedCount); await visibleImages(page, staticWall);
    const motion = await staticWall.locator('.lovea-wall-row').first().evaluate(row => {
      const track = row.querySelector('.lovea-wall-track');
      return { animation: getComputedStyle(track).animationName, overflow: getComputedStyle(row).overflowX, scrollable: row.scrollWidth > row.clientWidth };
    });
    assert.equal(motion.animation, 'none'); assert.equal(motion.overflow, 'auto'); assert.equal(motion.scrollable, true);
    await staticWall.locator('.lovea-wall-row').first().evaluate(row => { row.scrollLeft = 200; });
    assert.ok(await staticWall.locator('.lovea-wall-row').first().evaluate(row => row.scrollLeft > 100));
    await staticWall.screenshot({ path: path.join(out, 'reduced-motion-390.png'), animations: 'disabled' });
    record('Reduced-motion390 stops automatic travel and retains manual horizontal scrolling'); await reduced.close();

    const failureContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    page = await failureContext.newPage(); observe(page, 'intentional catalog abort');
    const abortCatalog = route => route.abort('failed'); await page.route('**/api/v1/templates/admin-catalog', abortCatalog);
    await page.goto(origin); const errorWall = page.locator('#bo-suu-tap');
    await errorWall.getByRole('alert').waitFor(); assert.equal(await errorWall.locator('.lovea-wall-item').count(), 0);
    await errorWall.screenshot({ path: path.join(out, 'catalog-error.png'), animations: 'disabled' });
    await page.unroute('**/api/v1/templates/admin-catalog', abortCatalog);
    await errorWall.getByRole('button', { name: 'Thử lại', exact: true }).click(); await ready(page, publishedCount);
    transportChecks.push({ passed: true, name: 'Abort-only cold catalog failure shows error without local sample fallback; retry loads real API records', mechanism: 'route.abort, never route.fulfill' });
    await failureContext.close(); assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, origin, catalog: { total: body.data.length, published: publishedCount }, checks, transportChecks, layouts, responses, errors, limits: ['Chrome viewport/touch emulation, not a physical handset', 'No authenticated calls or database changes', 'Delayed request uses route.continue and error uses route.abort; no fulfilled fake catalog'] }, null, 2));
    for (const name of ['failure.png', 'failure.txt']) fs.rmSync(path.join(out, name), { force: true });
    console.log(JSON.stringify({ passed: true, checks: checks.length, transportChecks: transportChecks.length, responses: responses.length }));
  } catch (error) {
    if (page && !page.isClosed()) await page.screenshot({ path: path.join(out, 'failure.png'), animations: 'disabled' }).catch(() => {});
    fs.writeFileSync(path.join(out, 'failure.txt'), String(error.stack || error)); throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
