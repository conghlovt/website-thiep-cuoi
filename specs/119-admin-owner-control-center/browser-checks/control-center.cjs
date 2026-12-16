const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const toolsRoot = process.env.QA_BROWSER_TOOLS || path.resolve(__dirname, '../../../.tmp-control-center-qa/node_modules');
const { chromium } = require(path.join(toolsRoot, 'playwright-core'));
const { default: AxeBuilder } = require(path.join(toolsRoot, '@axe-core/playwright'));
const output = path.join(__dirname, 'control-center');
fs.mkdirSync(output, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const results = [];
  try {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: width === 1440 ? 900 : 844 } });
      const page = await context.newPage();
      const errors = [], requests = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => requests.push(request.url()));
      const retained = JSON.stringify({ templates: [], orders: [], sentinel: 'retain-browser-data' });
      await page.addInitScript(value => localStorage.setItem('lovea_admin_store_v1', value), retained);
      for (const route of ['/admin', '/admin/orders/00000000-0000-0000-0000-000000000001', '/admin/settings/security']) {
        await page.goto(`http://127.0.0.1:5284${route}`);
        await page.getByRole('heading', { level: 1, name: 'Lovea Control Center' }).waitFor();
        assert.equal(await page.getByText('Chưa mở truy cập', { exact: true }).count(), 1);
        assert.equal(await page.locator('button,input,table,form').count(), 0);
        assert.equal(await page.getByText('Doanh thu ròng tháng').count(), 0);
        assert.equal(await page.evaluate(() => localStorage.getItem('lovea_admin_store_v1')), retained);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      }
      assert.equal(requests.some(url => /\/api\/|DemoApp|seedData|AdminStoreContext/.test(url)), false);
      const a11y = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      assert.deepEqual(a11y.violations, []);
      await page.screenshot({ path: path.join(output, `production-${width}.png`), fullPage: true });
      await page.evaluate(() => document.documentElement.dataset.theme = 'dark');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const darkA11y = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      assert.deepEqual(darkA11y.violations, []);
      await page.screenshot({ path: path.join(output, `production-dark-${width}.png`), fullPage: true });
      assert.deepEqual(errors, []);
      results.push({ mode: 'production', width, routes: 3, demoRequests: 0, browserDataUnchanged: true, a11yViolations: 0, darkA11yViolations: 0, horizontalOverflow: false, pageErrors: 0 });
      await context.close();
    }

    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('http://localhost:5184/admin?demo=true');
    await page.getByRole('heading', { level: 1, name: 'Lovea Control Center' }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'Về website Lovea' }).getAttribute('href'), 'http://localhost:5183');
    assert.equal(await page.locator('input,table').count(), 0);
    await page.keyboard.press('Tab');
    assert.equal(await page.getByRole('link', { name: 'Về website Lovea' }).evaluate(link => link === document.activeElement), true);
    assert.equal(await page.getByRole('link', { name: 'Về website Lovea' }).evaluate(link => getComputedStyle(link).outlineStyle), 'solid');
    results.push({ mode: 'development-default', queryCannotEnableDemo: true, publicLink: true, keyboardFocus: true });
    await page.close();

    const demo = await context.newPage();
    await demo.goto('http://127.0.0.1:5285/admin');
    await demo.getByRole('heading', { level: 1, name: 'Tổng quan', exact: true }).waitFor();
    await demo.getByRole('note').filter({ hasText: 'Dữ liệu và thao tác mô phỏng' }).waitFor();
    assert.ok(await demo.locator('table').count() > 0);
    await demo.screenshot({ path: path.join(output, 'development-demo-390.png'), fullPage: true });
    await demo.goto('http://127.0.0.1:5285/admin/plans');
    await demo.getByRole('heading', { level: 1 }).waitFor();
    const premiumPrice = await demo.evaluate(() => JSON.parse(localStorage.getItem('lovea_admin_store_v1')).plans.find(plan => plan.code === 'PREMIUM').priceVnd);
    assert.equal(premiumPrice, 299000);
    results.push({ mode: 'development-opt-in', notice: true, mockUiAvailable: true, premiumPrice });
    await context.close();
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ results, limits: ['Emulated Chromium viewports; no physical mobile devices.', 'Dark gate rendering verified by applying the existing data-theme token selector; gate has no theme switch.', 'No live Owner authentication, payment, database or production deployment is exercised.'] }, null, 2));
    console.log(JSON.stringify(results, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
