const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const out = path.join(__dirname, 'login-copy');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const checks = [], errors = [];
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 900 : 844 } });
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('http://localhost:5184/admin/login', { waitUntil: 'domcontentloaded' });
      await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
      assert.equal(await page.getByText('Chưa có tài khoản Owner?', { exact: false }).count(), 0);
      const email = page.getByLabel('Email', { exact: true });
      const password = page.getByLabel('Mật khẩu', { exact: true });
      assert.ok(await email.isVisible()); assert.ok(await password.isVisible());
      assert.ok(await page.getByRole('button', { name: 'Tiếp tục đăng nhập', exact: true }).isVisible());
      assert.equal(await password.getAttribute('type'), 'password');
      await page.getByRole('button', { name: 'Hiện mật khẩu', exact: true }).click();
      assert.equal(await password.getAttribute('type'), 'text');
      await page.getByRole('button', { name: 'Ẩn mật khẩu', exact: true }).click();
      assert.equal(await password.getAttribute('type'), 'password');
      assert.equal(await page.locator('.owner-auth-footer').textContent(), 'Nền tảng thiệp cưới trực tuyến Lovea');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.screenshot({ animations: 'disabled', path: path.join(out, width === 1440 ? 'desktop.png' : 'mobile.png') });
      checks.push({ width, helperAbsent: true, labelledControls: true, passwordToggle: true, brandingFooter: true, noHorizontalOverflow: true });
      await page.close();
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, checks, runtimeErrors: errors, network: 'unchanged running localhost5184 login; no sign-in or API mocking' }, null, 2));
    console.log(JSON.stringify({ passed: true, viewports: checks.map(check => check.width) }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
