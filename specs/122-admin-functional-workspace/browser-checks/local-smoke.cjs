const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const out = path.join(__dirname, 'local'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  const checks = [], errors = [];
  const api = 'http://127.0.0.1:8093/api/v1';
  try {
    assert.equal((await context.request.get(api + '/admin/workspace')).status(), 401);
    const session = await context.request.get('http://localhost:5184/api/v1/admin-auth/session');
    assert.equal(session.status(), 200); assert.equal((await session.json()).data.state, 'ANONYMOUS');
    const plans = await context.request.get('http://localhost:5183/api/v1/platform/plans');
    assert.equal(plans.status(), 200); assert.equal((await plans.json()).data.find(plan => plan.code === 'PREMIUM').priceVnd, 299000);
    const catalog = await context.request.get(api + '/templates/admin-catalog');
    assert.equal(catalog.status(), 200); assert.ok((await catalog.json()).data.length >= 157);
    checks.push('Working API, both frontend proxies, anonymous protection and current DB pricing/catalog pass after migration');
    const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
      await page.goto('http://localhost:5184/admin');
      await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.screenshot({ path: path.join(out, `login-${width}.png`), animations: 'disabled' });
    }
    checks.push('Working Admin login renders at1440/390 without touching the existing Owner password/MFA');
    await page.goto('http://localhost:5183/bang-gia');
    await page.locator('.lovea-full-plan').filter({ has: page.getByRole('heading', { name: 'Premium', exact: true }) }).getByText('299.000', { exact: false }).first().waitFor();
    checks.push('Working public pricing renders299000 from the migrated database');
    // Explicit visual fixture only: support contacts are not configured in the working DB.
    // The earlier public-live suite exercised these values against a real disposable schema.
    await page.route('**/api/v1/platform/config', route => route.fulfill({ json: { success: true, data: {
      brandName: 'Lovea QA Live', tagline: 'Khẩu hiệu kiểm thử PostgreSQL', publicDomain: 'http://localhost:5183',
      supportPhone: '0900000000', supportEmail: 'qa-support@example.invalid', zaloOaUrl: '', freeWatermarkText: '', maintenanceMode: false,
    } } }));
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
      await page.goto('http://localhost:5183/');
      const footer = page.locator('footer.lovea-home-ref-footer');
      const phone = footer.locator('a[href="tel:0900000000"]'), email = footer.locator('a[href="mailto:qa-support@example.invalid"]');
      await email.waitFor(); await footer.scrollIntoViewIfNeeded();
      const a = await phone.boundingBox(), b = await email.boundingBox();
      assert.ok(a && b && b.y >= a.y + a.height + 6, 'Support contacts need separate lines and visible spacing');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await footer.screenshot({ path: path.join(out, `footer-fixed-${width}.png`), animations: 'disabled' });
    }
    checks.push('Explicit visual-only contact fixture confirms fixed footer line spacing at1440/390; no working settings were changed');
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, checks,
      actualApi: 'Working localhost8093/5184/5183, anonymous only, no data mutation',
      visualFixture: 'Only public configuration response for post-fix footer spacing is fulfilled; not counted as a real API test', errors }, null, 2));
    console.log(JSON.stringify({ passed: true, checks: checks.length }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
