// Deterministic frontend state/accessibility checks. API responses are explicit contract mocks.
// Root's separate PostgreSQL/live-browser suite proves actual authentication/security behavior.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const AxeBuilder = require(path.resolve('.tmp-control-center-qa/node_modules/@axe-core/playwright')).default;
const origin = process.env.ADMIN_UI_QA_ORIGIN || 'http://localhost:5184';
const out = path.join(__dirname, 'admin-login'); fs.mkdirSync(out, { recursive: true });
const checks = [], record = name => checks.push({ name, passed: true });
const user = { id: '11111111-1111-4111-8111-111111111111', email: 'owner@example.invalid', fullName: 'Owner kiểm thử', role: 'OWNER' };
const anonymous = { state: 'ANONYMOUS', user: null, csrfToken: null, expiresAt: null };
let session = { ...anonymous }, mfaEnabled = false, failLogout = false, failSession = false, privateCalls = 0;
const sessionFor = state => ({ state, user, csrfToken: `test-csrf-${state}`, expiresAt: new Date(Date.now() + (state === 'AUTHENTICATED' ? 8 * 3600000 : 300000)).toISOString() });
let devices = () => [
  { id: 'current', createdAt: new Date().toISOString(), lastSeenAt: new Date().toISOString(), expiresAt: session.expiresAt, current: true },
  { id: 'other', createdAt: new Date().toISOString(), lastSeenAt: new Date().toISOString(), expiresAt: session.expiresAt, current: false },
];
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/v1/**', async route => {
    const request = route.request(), pathname = new URL(request.url()).pathname, method = request.method();
    const reply = (data, status = 200, message = 'Frontend contract QA') => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ success: status < 400, data: status < 400 ? data : null, message }) });
    if (pathname === '/api/v1/admin-auth/session') return failSession ? reply(null, 503, 'Máy chủ đang bận. Vui lòng thử lại.') : reply(session);
    if (pathname === '/api/v1/admin-auth/login') {
      const input = request.postDataJSON();
      if (input.password === 'wrong') return reply(null, 401, 'Email hoặc mật khẩu không chính xác.');
      session = sessionFor(mfaEnabled ? 'MFA_REQUIRED' : 'MFA_SETUP_REQUIRED'); return reply(session);
    }
    if (method !== 'GET') assert.equal(request.headers()['x-admin-csrf'], session.csrfToken, pathname);
    if (pathname === '/api/v1/admin-auth/mfa/enroll') return reply({ secret: 'JBSWY3DPEHPK3PXP', otpauthUri: 'otpauth://totp/Lovea:owner?secret=JBSWY3DPEHPK3PXP&issuer=Lovea' });
    if (pathname === '/api/v1/admin-auth/mfa/verify' || pathname === '/api/v1/admin-auth/mfa/recover') {
      const input = request.postDataJSON();
      if (input.code !== (pathname.endsWith('/recover') ? 'recovery-qa-code' : '123456')) return reply(null, 400, 'Mã xác thực không hợp lệ.');
      const initial = !mfaEnabled; mfaEnabled = true; session = sessionFor('AUTHENTICATED');
      return reply({ session, recoveryCodes: initial ? Array.from({ length: 10 }, (_, i) => `qa-recovery-${i}`) : [] });
    }
    if (pathname === '/api/v1/admin-auth/logout' || pathname === '/api/v1/admin-auth/logout-all') {
      if (failLogout) return reply(null, 503, 'Chưa đăng xuất được. Hãy thử lại.');
      session = { ...anonymous }; return route.fulfill({ status: 204, body: '' });
    }
    if (pathname.startsWith('/api/v1/admin/')) {
      privateCalls++;
      if (session.state !== 'AUTHENTICATED') return reply(null, 401);
      if (pathname === '/api/v1/admin/dashboard') return reply({ totalCustomers: 12, totalInvitations: 23, publishedInvitations: 20, totalTemplates: 157, pendingOrders: 2 });
      if (pathname === '/api/v1/admin/sessions') return reply(devices());
      if (pathname === '/api/v1/admin/sessions/other' && method === 'DELETE') { const original = devices; devices = () => original().filter(value => value.id !== 'other'); return route.fulfill({ status: 204, body: '' }); }
    }
    return reply(null, 404);
  });
  async function login(password = 'frontend-qa-only') {
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Tiếp tục đăng nhập', exact: true }).click();
  }
  try {
    await page.goto(origin + '/admin/orders/test-private-id', { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
    assert.ok(page.url().endsWith('/admin/login')); assert.equal(privateCalls, 0);
    assert.equal(await page.getByLabel('Email', { exact: true }).evaluate(element => document.activeElement === element), true);
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-login.png') });
    assert.equal((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.length, 0);
    record('Protected deep route redirects to labelled keyboard-ready login, no private read; axe0');
    await login('wrong'); await page.getByRole('alert').filter({ hasText: 'Email hoặc mật khẩu không chính xác.' }).waitFor();
    assert.equal(privateCalls, 0); record('Wrong credentials show server error without authenticated UI');
    await login(); await page.getByRole('heading', { name: 'Thiết lập xác thực hai bước', exact: true }).waitFor();
    assert.equal(privateCalls, 0);
    await page.getByRole('button', { name: 'Tạo khóa xác thực', exact: true }).click();
    await page.getByLabel('Khóa thiết lập', { exact: true }).waitFor();
    await page.getByLabel('Mã xác thực sáu số', { exact: true }).fill('000000');
    await page.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Mã xác thực không hợp lệ.' }).waitFor();
    await page.waitForFunction(() => !document.querySelector('form button[type=submit]')?.disabled);
    assert.equal(privateCalls, 0); record('Pending Owner session cannot load dashboard; enrollment/incorrect OTP states work');
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-mfa-setup.png') });
    await page.getByLabel('Mã xác thực sáu số', { exact: true }).fill('123456');
    await page.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await page.getByRole('heading', { name: 'Lưu mã khôi phục', exact: true }).waitFor();
    assert.equal(await page.locator('.owner-recovery-codes li').count(), 10);
    assert.equal(await page.getByRole('button', { name: 'Vào Control Center', exact: true }).isDisabled(), true);
    const downloadPromise = page.waitForEvent('download'); await page.getByRole('button', { name: 'Tải mã', exact: true }).click();
    const download = await downloadPromise; const stream = await download.createReadStream(); let content = ''; for await (const chunk of stream) content += chunk.toString(); assert.ok(content.includes('qa-recovery-0'));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'mobile-recovery.png') });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.getByRole('checkbox', { name: 'Tôi đã cất các mã khôi phục ở nơi an toàn', exact: true }).check();
    await page.getByRole('button', { name: 'Vào Control Center', exact: true }).click();
    await page.getByRole('heading', { name: 'Đơn hàng', exact: true }).waitFor();
    await page.getByRole('heading', { name: 'Đang kết nối dữ liệu', exact: true }).waitFor();
    record('Recovery codes shown once/downloadable with required acknowledgement; mobile fits; safe intended route retained');
    await page.getByRole('link', { name: 'Về tổng quan', exact: true }).click();
    await page.getByRole('heading', { name: 'Tổng quan', exact: true }).waitFor();
    await page.getByText('157', { exact: true }).waitFor();
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'mobile-dashboard.png') });
    const keys = await page.evaluate(() => Object.keys(localStorage));
    assert.deepEqual(keys, ['lovea_control_theme']);
    assert.equal((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.length, 0);
    record('Authenticated landing uses API numbers; no auth/MFA/recovery data in storage; mobile axe0');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(origin + '/admin/settings/security', { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: 'Phiên đăng nhập khác', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Thu hồi phiên', exact: true }).click();
    await page.getByRole('button', { name: 'Xác nhận thu hồi', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Đã thu hồi phiên đăng nhập.' }).waitFor();
    await page.getByRole('heading', { name: 'Phiên đăng nhập khác', exact: true }).waitFor({ state: 'detached' });
    record('Session list and explicit confirmed revocation use CSRF request and confirmed result');
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-security.png') });
    failLogout = true;
    await page.getByRole('button', { name: 'Đăng xuất mọi thiết bị', exact: true }).click();
    await page.getByRole('button', { name: 'Xác nhận đăng xuất tất cả', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Chưa đăng xuất được. Hãy thử lại.' }).waitFor();
    assert.ok(page.url().endsWith('/admin/settings/security')); record('Failed logout-all preserves authenticated state and explains retry');
    failLogout = false; await page.getByRole('button', { name: 'Xác nhận đăng xuất tất cả', exact: true }).click();
    await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
    record('Successful logout-all returns to login after server confirmation');
    await login(); await page.getByRole('heading', { name: 'Xác thực tài khoản', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Không dùng được ứng dụng? Dùng mã khôi phục', exact: true }).click();
    await page.getByLabel('Mã khôi phục', { exact: true }).fill('recovery-qa-code');
    await page.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await page.getByRole('heading', { name: 'Bảo mật tài khoản', exact: true }).waitFor();
    assert.equal(await page.locator('.owner-recovery-codes').count(), 0); record('Existing MFA login supports recovery without redisplaying initial codes');
    session = { ...anonymous }; await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
    await page.getByRole('status').filter({ hasText: 'Phiên đăng nhập đã hết hạn hoặc bị thu hồi.' }).waitFor();
    record('Focus revalidation clears expired/revoked session and explains reauthentication');
    failSession = true; await page.reload(); await page.getByRole('alert').filter({ hasText: 'Máy chủ đang bận.' }).waitFor();
    failSession = false; await page.getByRole('button', { name: 'Kiểm tra lại kết nối', exact: true }).click();
    await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => !document.querySelector('form button[type=submit]')?.disabled);
    await page.getByRole('button', { name: 'Chuyển sang giao diện tối', exact: true }).click();
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'mobile-login-dark.png') });
    assert.equal((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.length, 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []); record('Network retry, dark mobile login and accessibility pass without runtime error');
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, checks, network: 'explicit frontend contract mocks', viewports: [1440, 390] }, null, 2));
    for (const name of ['failure.png', 'failure.txt']) fs.rmSync(path.join(out, name), { force: true });
    console.log(JSON.stringify({ passed: true, checks: checks.length }));
  } catch (error) {
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'failure.png') }).catch(() => {});
    fs.writeFileSync(path.join(out, 'failure.txt'), String(error.stack || error)); throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
