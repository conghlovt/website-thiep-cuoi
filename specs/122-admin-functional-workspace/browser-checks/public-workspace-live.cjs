// Public-web acceptance uses the real disposable API/database fixture, without authentication or route responses.
// A separate section intentionally aborts transport to check empty/error/retry presentation.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));

const fixturePath = path.resolve('.tmp-control-center-qa/admin-workspace-fixture.json');
const handoffPath = path.resolve('.tmp-control-center-qa/admin-workspace-public-template.json');
const donePath = path.resolve('.tmp-control-center-qa/admin-public-browser.done');
const out = path.join(__dirname, 'public-live');
const origin = process.env.PUBLIC_UI_QA_ORIGIN || 'http://127.0.0.1:5383';
const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
const template = JSON.parse(fs.readFileSync(handoffPath, 'utf8'));
assert.equal(fixture.api, 'http://127.0.0.1:18094/api/v1');
assert.match(fixture.schema, /^admin_workspace_qa_[a-f0-9]{32}$/);
assert.equal(new URL(origin).hostname, '127.0.0.1');
assert.match(template.id, /^[a-f0-9-]{36}$/i);
assert.ok(template.name && template.slug && template.code);
fs.mkdirSync(out, { recursive: true });
const checks = [], transportChecks = [], responses = [], runtimeErrors = [], layouts = [];
const record = name => checks.push({ name, passed: true });
const transportRecord = name => transportChecks.push({ name, passed: true, mechanism: 'Playwright route.abort only; retry uses the real server' });

function observe(page, phase) {
  page.on('pageerror', error => runtimeErrors.push({ phase, message: error.message }));
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/api/v1/')) responses.push({ phase, path: url.pathname, method: response.request().method(), status: response.status() });
  });
}
async function api(context, endpoint) {
  const response = await context.request.get(fixture.api + endpoint);
  assert.equal(response.status(), 200, 'Public API ' + endpoint);
  if(endpoint === '/platform/plans') assert.equal(response.headers()['x-frame-options'], 'DENY', 'Ordinary public API keeps default frame protection');
  const body = await response.json(); assert.equal(body.success, true, endpoint);
  assert.ok(body.data !== null && body.data !== undefined, endpoint);
  responses.push({ phase: 'real public API', path: '/api/v1' + endpoint, method: 'GET', status: response.status() });
  return body.data;
}
async function fit(page, label) {
  const size = await page.evaluate(() => ({ viewport: innerWidth, width: document.documentElement.scrollWidth }));
  layouts.push({ label, ...size });
  assert.ok(size.width <= size.viewport + 1, label + ': document overflow ' + JSON.stringify(size));
}
async function shot(page, name, locator) {
  const options = { animations: 'disabled', path: path.join(out, name) };
  if (locator) await locator.screenshot(options); else await page.screenshot(options);
}
function premiumCard(page, name) { return page.locator('.lovea-full-plan').filter({ has: page.getByRole('heading', { level: 3, name, exact: true }) }); }
async function plansReady(page, premium) {
  const card = premiumCard(page, premium.name); await card.waitFor();
  assert.equal(await page.locator('.lovea-full-plan').count(), 3);
  const visiblePrice = await card.locator('strong').textContent();
  assert.equal(Number(visiblePrice.replace(/[^\d]/g, '')), 299000);
  await card.getByText('Lưu trữ ' + premium.storageDuration, { exact: true }).waitFor();
  return card;
}
async function catalogReady(page) {
  // The existing portrait design hides its h2; the visible image/preview control supplies the accessible identity.
  const card = page.locator('.lovea-catalog-card').filter({ has: page.locator('figure[data-template-id="' + template.id + '"]') });
  await card.waitFor(); assert.equal(await card.count(), 1); await card.scrollIntoViewIfNeeded();
  assert.equal(await card.locator('h2').textContent(), template.name);
  assert.equal(await card.locator('.lovea-catalog-code').textContent(), template.code);
  const image = card.getByRole('img', { name: template.name, exact: true }).first(); await image.waitFor();
  await image.evaluate(element => element.decode());
  await card.getByRole('button', { name: 'Xem trước nội dung ' + template.code + ': ' + template.name, exact: true }).focus();
  return card;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let page;
  try {
    const readContext = await browser.newContext();
    const plans = await api(readContext, '/platform/plans');
    const premium = plans.find(plan => plan.code === 'PREMIUM');
    assert.ok(premium); assert.equal(Number(premium.priceVnd), 299000);
    const config = await api(readContext, '/platform/config');
    assert.ok(config.brandName && config.tagline && config.supportEmail && config.supportPhone, 'Admin fixture must persist distinct public presentation values');
    assert.notEqual(config.tagline, 'Nền tảng tạo thiệp cưới online hiện đại, đơn giản và đầy cảm xúc.');
    const catalog = await api(readContext, '/templates/admin-catalog');
    const row = catalog.find(value => value.id === template.id);
    assert.ok(row, 'Generated template must be public'); assert.equal(row.admin_status, 'PUBLISHED'); assert.equal(row.admin_generated, true);
    assert.ok(row.preview_url.includes('/api/v1/templates/' + template.id + '/document'));
    assert.ok(row.thumbnail_url.includes('/api/v1/templates/media/'), 'Generated template must use the uploaded public image');
    const documentResponse = await readContext.request.get(new URL(row.preview_url, origin).href);
    assert.equal(documentResponse.status(), 200); assert.match(documentResponse.headers()['content-type'], /text\/html/);
    assert.equal(documentResponse.headers()['x-frame-options'], 'SAMEORIGIN');
    assert.match(documentResponse.headers()['content-security-policy'], /(?:^|;)\s*frame-ancestors\s+'self'\s*(?:;|$)/);
    const html = await documentResponse.text();
    for (const marker of ['data-lovea-generated', 'core-groom', 'core-bride', 'core-venue']) {
      if (marker === 'data-lovea-generated') assert.ok(html.includes('loveaGenerated'));
      else assert.ok(html.includes(marker), marker);
    }
    const imageResponse = await readContext.request.get(new URL(row.thumbnail_url, origin).href);
    assert.equal(imageResponse.status(), 200); assert.match(imageResponse.headers()['content-type'], /^image\/(png|jpeg)/);
    assert.ok((await imageResponse.body()).length > 0);
    record('Unauthenticated public plans/config/catalog, generated HTML and uploaded image come from actual HTTP API and PostgreSQL fixture');
    await readContext.close();

    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport, isMobile: viewport.width < 500, hasTouch: viewport.width < 500, reducedMotion: 'reduce' });
      page = await context.newPage(); observe(page, 'real UI ' + viewport.width);
      await page.goto(origin + '/bang-gia', { waitUntil: 'domcontentloaded' });
      await page.getByRole('heading', { level: 1, name: 'Bảng giá linh hoạt cho mọi nhu cầu', exact: true }).waitFor();
      const premiumView = await plansReady(page, premium);
      await fit(page, 'pricing ' + viewport.width);
      await shot(page, 'pricing-' + viewport.width + '.png', premiumView);
      record('Pricing ' + viewport.width + ' renders current 299000 VND Premium offer and server storage term');

      await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
      await page.locator('.lovea-brand').filter({ visible: true }).first().getByText(config.brandName, { exact: true }).waitFor();
      const footer = page.locator('.lovea-home-ref-footer');
      await footer.getByText(config.tagline, { exact: true }).waitFor();
      await footer.getByRole('link', { name: config.supportEmail, exact: true }).waitFor();
      const phone = footer.getByRole('link', { name: config.supportPhone, exact: true }); await phone.waitFor();
      assert.equal(await phone.getAttribute('href'), 'tel:' + config.supportPhone.replace(/[^\d+]/g, ''));
      await fit(page, 'homepage ' + viewport.width);
      await shot(page, 'home-brand-' + viewport.width + '.png');
      await footer.scrollIntoViewIfNeeded(); await shot(page, 'home-footer-' + viewport.width + '.png', footer);
      record('Homepage ' + viewport.width + ' reflects persisted brand, tagline and support contacts from public config');

      await page.goto(origin + '/mau-thiep?q=' + encodeURIComponent(template.code), { waitUntil: 'domcontentloaded' });
      const card = await catalogReady(page); await fit(page, 'catalog ' + viewport.width);
      await shot(page, 'catalog-' + viewport.width + '.png', card);
      if(viewport.width < 500) await card.getByRole('button', { name: 'Xem thông tin mẫu', exact: true }).tap();
      else await card.getByRole('button', { name: 'Xem trước nội dung ' + template.code + ': ' + template.name, exact: true }).click();
      const information = page.getByRole('dialog', { name: 'Chi tiết mẫu ' + template.name, exact: true }); await information.waitFor();
      const modalIframe = information.getByTitle('Cuộn xem mẫu ' + template.name, { exact: true }); await modalIframe.waitFor();
      const modalFrame = await (await modalIframe.elementHandle()).contentFrame(); assert.ok(modalFrame); await modalFrame.waitForSelector('[data-node-id="core-groom"]');
      await page.goto(origin + '/template/' + (row.original_slug || template.slug) + '/preview', { waitUntil: 'domcontentloaded' });
      const iframe = page.getByTitle('Xem trước mẫu ' + template.name, { exact: true }); await iframe.waitFor();
      const frame = await (await iframe.elementHandle()).contentFrame(); assert.ok(frame);
      await frame.waitForSelector('#root-page-container');
      await frame.waitForFunction(() => document.documentElement.dataset.loveaGenerated === 'true');
      assert.ok(frame.url().includes('/api/v1/templates/' + template.id + '/document'));
      const cover = row.config.cover;
      await frame.locator('[data-node-id="core-groom"]').getByText('Chú rể: ' + cover.sampleGroom, { exact: true }).waitFor();
      await frame.locator('[data-node-id="core-bride"]').getByText('Cô dâu: ' + cover.sampleBride, { exact: true }).waitFor();
      await frame.locator('[data-node-id="core-venue"]').getByText(cover.sampleVenue, { exact: true }).waitFor();
      assert.ok(await frame.locator('[data-node-id^="core-photo-"] .photo-bg-wrap').count());
      const open = frame.locator('.core-cover:not(.open) button');
      if (await open.count()) { await open.click(); await frame.locator('.core-cover.open').waitFor(); }
      const frameSize = await frame.evaluate(() => ({ viewport: innerWidth, width: document.documentElement.scrollWidth }));
      layouts.push({ label: 'generated iframe ' + viewport.width, ...frameSize });
      assert.ok(frameSize.width <= frameSize.viewport + 1, 'Generated iframe overflows ' + JSON.stringify(frameSize));
      await fit(page, 'preview ' + viewport.width); await shot(page, 'preview-' + viewport.width + '.png');
      const storage = await page.evaluate(() => Object.keys(localStorage).filter(key => /token|password|recovery|mfa/i.test(key)));
      assert.deepEqual(storage, []); assert.ok(!(await context.cookies()).some(cookie => cookie.name === 'lovea_owner_session'));
      record('Catalog/preview ' + viewport.width + ' selects the newly published template and renders actual generated document nodes/image without overflow or authentication');
      await context.close();
    }

    // Deterministic negative transport probes. No fulfilled/mocked response data is used.
    const unavailable = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    page = await unavailable.newPage(); observe(page, 'explicit transport abort');
    const abortPlans = route => route.abort('failed');
    await unavailable.route('**/api/v1/platform/plans', abortPlans);
    await page.goto(origin + '/bang-gia', { waitUntil: 'domcontentloaded' });
    await page.getByRole('alert').waitFor(); assert.equal(await page.locator('.lovea-full-plan').count(), 0);
    await shot(page, 'transport-pricing-error.png');
    await unavailable.unroute('**/api/v1/platform/plans', abortPlans);
    await page.getByRole('button', { name: 'Thử lại', exact: true }).click(); await plansReady(page, premium);
    transportRecord('Aborted pricing request displays error with zero fabricated offer cards; explicit retry loads real current plans');

    const abortCatalog = route => route.abort('failed');
    await unavailable.route('**/api/v1/templates/admin-catalog', abortCatalog);
    await page.goto(origin + '/mau-thiep?q=' + encodeURIComponent(template.code), { waitUntil: 'domcontentloaded' });
    await page.getByRole('alert').filter({ hasText: 'Chưa tải được kho mẫu.' }).waitFor();
    assert.equal(await page.locator('.lovea-catalog-card').count(), 0); await shot(page, 'transport-catalog-error.png');
    await unavailable.unroute('**/api/v1/templates/admin-catalog', abortCatalog);
    await page.getByRole('button', { name: 'Thử lại', exact: true }).click(); await catalogReady(page);
    transportRecord('Aborted catalog request displays error with no seeded fallback cards; explicit retry loads the actual generated template');

    await page.goto(origin + '/mau-thiep?q=public-qa-no-matching-template-7f39', { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Chưa tìm thấy mẫu phù hợp', exact: true }).waitFor();
    assert.equal(await page.locator('.lovea-catalog-card').count(), 0);
    await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).last().waitFor(); await fit(page, 'real empty filtered catalog mobile');
    await shot(page, 'catalog-empty-390.png');
    record('Real successful catalog response with unmatched search shows truthful empty results');
    await unavailable.close();

    assert.deepEqual(runtimeErrors, []);
    assert.ok(responses.every(response => response.method === 'GET'), 'Public acceptance must not mutate business data');
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, network: 'real public HTTP API + disposable PostgreSQL schema; no authenticated reads/writes and no fulfilled route mocks', origin, viewports: [1440, 390], template: { id: template.id, code: template.code, slug: template.slug }, checks, transportChecks, layouts, apiResponses: responses, runtimeErrors }, null, 2));
    for (const file of ['failure.png', 'failure.txt']) fs.rmSync(path.join(out, file), { force: true });
    fs.writeFileSync(donePath, 'PASS: public real-HTTP workspace flow completed; transport abort probes reported separately.\n');
    console.log(JSON.stringify({ passed: true, checks: checks.length, transportChecks: transportChecks.length, realApiResponses: responses.length }));
  } catch (error) {
    if (page && !page.isClosed()) await shot(page, 'failure.png').catch(() => {});
    fs.writeFileSync(path.join(out, 'failure.txt'), String(error.stack || error)); throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
