// Opt-in live PostgreSQL/API browser verification. Only the ignored disposable fixture is allowed.
// No HTTP routes are mocked, and no passwords, OTP keys, cookies or recovery codes are written.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const AxeBuilder = require(path.resolve('.tmp-control-center-qa/node_modules/@axe-core/playwright')).default;
const fixturePath = path.resolve('.tmp-control-center-qa/admin-auth-fixture.json');
const donePath = path.resolve('.tmp-control-center-qa/admin-auth-browser.done');
const out = path.join(__dirname, 'admin-login-live');
const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
assert.equal(fixture.origin, 'http://127.0.0.1:5284');
assert.equal(fixture.api, 'http://127.0.0.1:18094/api/v1');
assert.equal(fixture.email, 'owner-ui-qa@example.invalid');
assert.match(fixture.schema, /^admin_login_qa_[a-f0-9]{32}$/);
fs.mkdirSync(out, { recursive: true });

function totp(secret, time = Date.now()) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let accumulator = 0, bits = 0; const bytes = [];
  for (const char of secret.toUpperCase().replace(/[=\s]/g, '')) {
    const value = alphabet.indexOf(char); assert.notEqual(value, -1);
    accumulator = (accumulator << 5) | value; bits += 5;
    if (bits >= 8) { bytes.push((accumulator >>> (bits - 8)) & 255); bits -= 8; }
  }
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(time / 30000)));
  const hash = crypto.createHmac('sha1', Buffer.from(bytes)).update(counter).digest();
  const offset = hash[hash.length - 1] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0');
}
assert.equal(totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 59000), '287082');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage(), errors = [], checks = [], responses = [];
  let mobile;
  const record = name => checks.push({ name, passed: true });
  const observe = current => {
    current.on('pageerror', error => errors.push(error.message));
    current.on('response', response => {
      const pathname = new URL(response.url()).pathname;
      if (pathname.startsWith('/api/v1/')) responses.push({ path: pathname.replace(/\/sessions\/[^/]+$/, '/sessions/:id'), method: response.request().method(), status: response.status() });
    });
  };
  observe(page);
  const heading = (current, name) => current.getByRole('heading', { name, exact: true }).waitFor();
  async function passwordLogin(current) {
    await current.getByLabel('Email', { exact: true }).fill(fixture.email);
    await current.getByLabel('Mật khẩu', { exact: true }).fill(fixture.password);
    await current.getByRole('button', { name: 'Tiếp tục đăng nhập', exact: true }).click();
  }
  async function dashboardReady(current) {
    await heading(current, 'Tổng quan'); await current.locator('.owner-ledger dd').first().waitFor();
    assert.equal(await current.locator('.owner-ledger dd').count(), 5);
    assert.ok(Number((await current.locator('.owner-ledger dd').nth(3).textContent()).replace(/\./g, '')) > 0);
    assert.ok(await current.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  try {
    await page.goto(fixture.origin + '/admin', { waitUntil: 'domcontentloaded' });
    await heading(page, 'Đăng nhập quản trị');
    assert.equal(responses.filter(value => value.path.startsWith('/api/v1/admin/')).length, 0);
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-login.png') });
    assert.equal((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.length, 0);
    record('Real anonymous session protects dashboard; desktop login renders without private API read; axe0');
    await passwordLogin(page); await heading(page, 'Thiết lập xác thực hai bước');
    assert.equal(responses.filter(value => value.path.startsWith('/api/v1/admin/')).length, 0);
    await page.getByRole('button', { name: 'Tạo khóa xác thực', exact: true }).click();
    const key = await page.getByLabel('Khóa thiết lập', { exact: true }).inputValue();
    assert.ok(/^[A-Z2-7]{20,}$/.test(key), 'Enrollment key must be valid base32');
    await page.getByLabel('Mã xác thực sáu số', { exact: true }).fill(totp(key));
    await page.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await heading(page, 'Lưu mã khôi phục');
    const codes = await page.locator('.owner-recovery-codes li').allTextContents();
    assert.ok(codes.length >= 8); assert.equal(await page.getByRole('button', { name: 'Vào Control Center', exact: true }).isDisabled(), true);
    await page.getByLabel('Tôi đã cất các mã khôi phục ở nơi an toàn', { exact: true }).check();
    await page.getByRole('button', { name: 'Vào Control Center', exact: true }).click();
    await dashboardReady(page);
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-dashboard.png') });
    record('Password → real enrollment → locally computed RFC6238 TOTP → one-time recovery acknowledgement → database dashboard');
    const cookies = await desktop.cookies();
    const authCookie = cookies.find(value => value.name === 'lovea_owner_session' && value.httpOnly);
    assert.ok(authCookie); assert.equal(authCookie.path, '/api/v1'); assert.equal(authCookie.sameSite, 'Strict');
    assert.ok(!(await page.evaluate(() => document.cookie)).includes(authCookie.name));
    const storage = await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }));
    assert.deepEqual(storage.local, ['lovea_control_theme']); assert.deepEqual(storage.session, []);
    record('Browser receives separate HttpOnly SameSite=Strict scoped cookie; no auth/MFA/recovery values persisted in web storage');
    await page.reload(); await dashboardReady(page);
    assert.equal(await page.locator('.owner-recovery-codes').count(), 0);
    record('Real cookie survives reload, dashboard reads persisted session, recovery list does not reappear');
    await page.goto(fixture.origin + '/admin/settings/security', { waitUntil: 'domcontentloaded' });
    await heading(page, 'Bảo mật tài khoản'); await page.getByRole('heading', { name: 'Phiên hiện tại', exact: true }).waitFor();
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-security.png') });
    assert.equal(await page.locator('.owner-session-list > li').count(), 1);
    record('Real session list shows current session');

    mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const phone = await mobile.newPage(); observe(phone);
    await phone.goto(fixture.origin + '/admin', { waitUntil: 'domcontentloaded' });
    await heading(phone, 'Đăng nhập quản trị');
    await phone.screenshot({ animations: 'disabled', path: path.join(out, 'mobile-login.png') });
    await passwordLogin(phone); await heading(phone, 'Xác thực tài khoản');
    await phone.getByRole('button', { name: 'Không dùng được ứng dụng? Dùng mã khôi phục', exact: true }).click();
    await phone.getByLabel('Mã khôi phục', { exact: true }).fill(codes[0]);
    await phone.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await dashboardReady(phone);
    assert.equal(await phone.locator('.owner-recovery-codes').count(), 0);
    await phone.screenshot({ animations: 'disabled', path: path.join(out, 'mobile-dashboard.png') });
    assert.equal((await new AxeBuilder({ page: phone }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.length, 0);
    record('Mobile390 authenticates with one-use recovery code against real API, dashboard fits, axe0');
    await page.reload(); await heading(page, 'Bảo mật tài khoản');
    const other = page.locator('.owner-session-list > li').filter({ has: page.getByRole('heading', { name: 'Phiên đăng nhập khác', exact: true }) });
    await other.waitFor();
    await other.getByRole('button', { name: 'Thu hồi phiên', exact: true }).click();
    await other.getByRole('button', { name: 'Xác nhận thu hồi', exact: true }).click();
    await other.waitFor({ state: 'detached' });
    await phone.evaluate(() => window.dispatchEvent(new Event('focus')));
    await heading(phone, 'Đăng nhập quản trị');
    assert.equal(await phone.getByRole('navigation', { name: 'Menu quản trị chính', exact: true }).count(), 0);
    record('Desktop confirms and revokes mobile session; revalidation unmounts real workspace and returns mobile to login');
    await passwordLogin(phone); await heading(phone, 'Xác thực tài khoản');
    await phone.getByRole('button', { name: 'Không dùng được ứng dụng? Dùng mã khôi phục', exact: true }).click();
    await phone.getByLabel('Mã khôi phục', { exact: true }).fill(codes[0]);
    await phone.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await phone.getByRole('alert').waitFor();
    assert.equal(await phone.locator('.owner-ledger').count(), 0);
    await phone.getByLabel('Mã khôi phục', { exact: true }).fill(codes[1]);
    await phone.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await dashboardReady(phone);
    record('Recovery code cannot be reused; second unused recovery code authenticates');
    await phone.getByRole('button', { name: 'Mở menu điều hướng', exact: true }).click();
    await phone.getByRole('dialog', { name: 'Menu điều hướng', exact: true }).getByRole('button', { name: 'Đăng xuất', exact: true }).click(); await heading(phone, 'Đăng nhập quản trị');
    await phone.reload(); await heading(phone, 'Đăng nhập quản trị');
    await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click(); await heading(page, 'Đăng nhập quản trị');
    await page.reload(); await heading(page, 'Đăng nhập quản trị');
    record('Desktop and mobile logout from real workspace are confirmed by real API and stay anonymous after reload');
    assert.deepEqual(errors, []);
    assert.ok(responses.some(value => value.path === '/api/v1/admin-auth/login' && value.status === 200));
    assert.ok(responses.some(value => value.path === '/api/v1/admin/dashboard' && value.status === 200));
    assert.ok(responses.some(value => value.path === '/api/v1/admin/sessions/:id' && value.method === 'DELETE' && value.status < 300));
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, network: 'real HTTP API + disposable PostgreSQL schema; no route mocks', viewports: [1440, 390], checks, apiResponses: responses }, null, 2));
    for (const name of ['failure.png', 'failure.txt']) fs.rmSync(path.join(out, name), { force: true });
    fs.writeFileSync(donePath, 'PASS: live Owner browser flow completed, fixture-only.\n');
    console.log(JSON.stringify({ passed: true, checks: checks.length, realApiResponses: responses.length }));
  } catch (error) {
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'failure.png'), mask: [page.locator('input'), page.locator('.owner-recovery-codes')] }).catch(() => {});
    fs.writeFileSync(path.join(out, 'failure.txt'), String(error.stack || error));
    throw error;
  } finally { await mobile?.close(); await desktop.close(); await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
