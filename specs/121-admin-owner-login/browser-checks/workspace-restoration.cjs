// Shell/route regressions use explicit synthetic API responses, never the working database.
// Real authentication/MFA/session behavior remains covered by admin-login-live.cjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const AxeBuilder = require(path.resolve('.tmp-control-center-qa/node_modules/@axe-core/playwright')).default;
const origin = process.env.ADMIN_UI_QA_ORIGIN || 'http://localhost:5184';
const productionOrigin = process.env.ADMIN_UI_QA_PRODUCTION_ORIGIN;
const out = path.join(__dirname, 'workspace-restoration');
fs.mkdirSync(out, { recursive: true });
const checks = [], routeChecks = [], axeChecks = [], errors = [];
const record = name => checks.push({ name, passed: true });
const user = { id: '11111111-1111-4111-8111-111111111111', email: 'owner@example.invalid', fullName: 'Owner kiểm thử giao diện', role: 'OWNER' };
const anonymous = { state: 'ANONYMOUS', user: null, csrfToken: null, expiresAt: null };
const sessionFor = state => ({ state, user, csrfToken: `workspace-qa-${state}`, expiresAt: '2099-01-01T00:00:00Z' });
const dashboard = { totalCustomers: 17, totalInvitations: 41, publishedInvitations: 28, totalTemplates: 157, pendingOrders: 3 };
const navigation = [
  ['Tổng quan', '/admin'], ['Mẫu thiệp', '/admin/templates'], ['Thiệp của khách', '/admin/invitations'],
  ['Đơn hàng', '/admin/orders'], ['Khách hàng', '/admin/customers'], ['Gói & giá', '/admin/plans'],
  ['Tài chính', '/admin/finance'], ['Cài đặt', '/admin/settings/general'],
];
const businessKeys = ['lovea_admin_store_v1', 'cdcl_admin_store_v1'];
const previewEntryName = 'Xem bản thiết kế';
const previewReturnName = 'Về quản trị thật';
const previewRoutes = [
  ['/admin', 'Tổng quan'],
  ['/admin/templates', 'Mẫu thiệp'],
  ['/admin/templates/new', 'Tạo mẫu thiệp mới'],
  ['/admin/templates/tpl-song-hy-01', /Song Hỷ/i],
  ['/admin/invitations', 'Thiệp của khách'],
  ['/admin/invitations/inv-101', /Nguyễn Minh Khôi/],
  ['/admin/orders', 'Đơn hàng'],
  ['/admin/orders/ord-001', /ORD-/],
  ['/admin/customers', 'Khách hàng'],
  ['/admin/customers/cus-01', 'Nguyễn Minh Khôi'],
  ['/admin/plans', 'Gói & giá'],
  ['/admin/plans/PREMIUM', /Cấu hình/],
  ['/admin/finance', 'Tài chính'],
  ['/admin/finance/expenses', 'Chi phí vận hành'],
  ['/admin/finance/funding', 'Vốn đưa vào dự án'],
  ['/admin/settings', 'Cài đặt thương hiệu & Chung'],
  ['/admin/settings/general', 'Cài đặt thương hiệu & Chung'],
  ['/admin/settings/payments', 'Cài đặt kênh thanh toán'],
  ['/admin/settings/security', 'Bảo mật tài khoản chủ sở hữu'],
];

async function installMocks(context, state = 'AUTHENTICATED') {
  const fixture = { session: state === 'ANONYMOUS' ? { ...anonymous } : sessionFor(state), failLogout: false, privateCalls: [], writes: [] };
  await context.addInitScript(({ keys }) => {
    window.__qaBusinessStorage = [];
    for (const operation of ['getItem', 'setItem', 'removeItem']) {
      const original = Storage.prototype[operation];
      Storage.prototype[operation] = function (key, ...args) {
        if (keys.includes(key)) window.__qaBusinessStorage.push({ operation, key });
        return original.call(this, key, ...args);
      };
    }
  }, { keys: businessKeys });
  await context.route('**/api/v1/**', async route => {
    const request = route.request(), pathname = new URL(request.url()).pathname, method = request.method();
    const reply = (data, status = 200, message = 'Synthetic workspace UI QA') => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ success: status < 400, data: status < 400 ? data : null, message }) });
    if (pathname === '/api/v1/admin-auth/session') return reply(fixture.session);
    if (method !== 'GET') { fixture.writes.push({ path: pathname, method }); assert.equal(request.headers()['x-admin-csrf'], fixture.session.csrfToken, pathname); }
    if (pathname === '/api/v1/admin-auth/logout' || pathname === '/api/v1/admin-auth/logout-all') {
      if (fixture.failLogout) return reply(null, 503, 'Chưa đăng xuất được. Hãy thử lại.');
      fixture.session = { ...anonymous }; return route.fulfill({ status: 204, body: '' });
    }
    if (pathname.startsWith('/api/v1/admin/')) {
      fixture.privateCalls.push(pathname);
      if (fixture.session.state !== 'AUTHENTICATED') return reply(null, 401);
      if (pathname === '/api/v1/admin/dashboard') return reply(dashboard);
      if (pathname === '/api/v1/admin/sessions') return reply([{ id: 'current', createdAt: '2026-12-01T00:00:00Z', lastSeenAt: '2026-12-01T01:00:00Z', expiresAt: fixture.session.expiresAt, current: true }]);
    }
    return reply(null, 404, 'No synthetic API exists for this operation.');
  });
  return fixture;
}
function observe(page) { page.on('pageerror', error => errors.push(error.message)); }
const heading = (page, name) => page.getByRole('heading', { level: 1, name, exact: typeof name === 'string' });
async function noSeed(page) {
  assert.deepEqual(await page.evaluate(() => window.__qaBusinessStorage), [], 'Business store must not be mounted');
  assert.deepEqual(await page.evaluate(keys => keys.filter(key => localStorage.getItem(key) !== null), businessKeys), [], 'No seeded business records may be persisted');
  // The assertion above deliberately reads known keys. Ignore only those assertion reads.
  await page.evaluate(() => { window.__qaBusinessStorage = []; });
}
async function fits(page, label) {
  const width = await page.evaluate(() => ({ viewport: innerWidth, page: document.documentElement.scrollWidth }));
  assert.ok(width.page <= width.viewport + 1, `${label}: horizontal document overflow ${width.page}/${width.viewport}`);
  return width;
}
async function axe(page, label) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  axeChecks.push({ label, violations: result.violations.map(value => ({ id: value.id, impact: value.impact, elements: value.nodes.length })) });
  assert.equal(result.violations.length, 0, `${label}: ${result.violations.map(value => value.id).join(', ')}`);
}
async function screenshot(page, name) { await page.screenshot({ animations: 'disabled', path: path.join(out, name), fullPage: true, mask: [page.locator('.owner-recovery-codes'), page.locator('.owner-secret')] }); }
async function menu(page) { await page.getByRole('button', { name: 'Mở menu điều hướng', exact: true }).click(); return page.getByRole('dialog', { name: 'Menu điều hướng', exact: true }); }
async function visibleNavigation(page) { return page.getByRole('navigation', { name: 'Menu quản trị chính', exact: true }).filter({ visible: true }); }
async function spaNavigate(page, route) {
  await page.evaluate(next => { history.pushState(null, '', next); window.dispatchEvent(new PopStateEvent('popstate')); }, route);
  await page.waitForURL(url => url.pathname === route || route === '/admin/settings' && url.pathname === '/admin/settings/general');
}
async function assertNavigation(page) {
  const nav = await visibleNavigation(page);
  assert.equal(await nav.getByRole('link').count(), 8);
  for (const [label] of navigation) assert.equal(await nav.getByRole('link', { name: new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).count(), 1);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let page;
  try {
    // Every page/context starts with an empty web-storage namespace.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const fixture = await installMocks(context); page = await context.newPage(); observe(page);
    await page.goto(origin + '/admin', { waitUntil: 'domcontentloaded' });
    await heading(page, 'Tổng quan').waitFor(); await page.getByText('157', { exact: true }).waitFor();
    await assertNavigation(page); await noSeed(page); await fits(page, 'real desktop');
    for (const value of Object.values(dashboard)) await page.getByText(String(value), { exact: true }).first().waitFor();
    assert.ok(fixture.privateCalls.includes('/api/v1/admin/dashboard'));
    assert.equal(await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).count(), 0);
    await screenshot(page, 'desktop-real-overview.png'); await axe(page, 'real overview desktop');
    record('Default authenticated workspace uses original full eight-item Liquid Glass navigation and API counts, without mounting business seed');

    // Route changes must not create fake customer/order/finance data in the real workspace.
    for (const [label, route] of navigation.slice(1)) {
      await (await visibleNavigation(page)).getByRole('link', { name: new RegExp(label.replace('&', '&')) }).click();
      await page.waitForURL(url => url.pathname === route);
      await heading(page, /.+/).waitFor(); await noSeed(page);
      assert.equal(await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).count(), 0);
      routeChecks.push({ mode: 'real', viewport: 1440, route, heading: await heading(page, /.+/).textContent(), passed: true });
    }
    record('Seven business navigation destinations stay inside real workspace and do not initialize simulated records');

    await page.goto(origin + '/admin', { waitUntil: 'domcontentloaded' }); await heading(page, 'Tổng quan').waitFor();
    await page.getByRole('button', { name: 'Mở tìm kiếm nhanh', exact: true }).focus();
    await page.keyboard.press('Control+k');
    const search = page.getByRole('dialog', { name: 'Tìm kiếm nhanh toàn hệ thống', exact: true }); await search.waitFor();
    await page.getByLabel('Từ khóa tìm kiếm nhanh', { exact: true }).fill('Mẫu thiệp');
    await search.getByRole('button', { name: /Mẫu thiệp/ }).waitFor();
    await page.keyboard.press('Escape'); await search.waitFor({ state: 'detached' });
    assert.equal(await page.getByRole('button', { name: 'Mở tìm kiếm nhanh', exact: true }).evaluate(element => document.activeElement === element), true);
    await page.getByRole('button', { name: 'Chuyển sang Dark Glass', exact: true }).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await screenshot(page, 'desktop-real-dark.png'); await axe(page, 'real overview dark');
    await page.getByRole('button', { name: 'Chuyển sang Daylight', exact: true }).click();
    record('Shared shell command search, Escape/focus restoration and Daylight/Dark Glass theme controls work');

    await page.setViewportSize({ width: 390, height: 844 });
    const drawer = await menu(page); await assertNavigation(page); await fits(page, 'real mobile menu');
    await screenshot(page, 'mobile-real-menu.png');
    await page.keyboard.press('Escape'); await drawer.waitFor({ state: 'detached' });
    assert.equal(await page.getByRole('button', { name: 'Mở menu điều hướng', exact: true }).evaluate(element => document.activeElement === element), true);
    await fits(page, 'real mobile'); await screenshot(page, 'mobile-real-overview.png'); await axe(page, 'real overview mobile');
    record('Mobile390 shared shell fits; full navigation drawer opens and Escape returns keyboard focus');

    await page.setViewportSize({ width: 1440, height: 900 });
    const entry = page.getByRole('button', { name: previewEntryName, exact: true }); await entry.waitFor();
    // Preview is an in-memory opt-in; a guessed URL flag must never create that state.
    const attemptedPreviewPath = '/admin/templates?preview=design&demo=true';
    for (const state of ['ANONYMOUS', 'MFA_REQUIRED']) {
      const gated = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const deniedFixture = await installMocks(gated, state), denied = await gated.newPage(); observe(denied);
      await denied.goto(origin + attemptedPreviewPath, { waitUntil: 'domcontentloaded' });
      await heading(denied, state === 'ANONYMOUS' ? 'Đăng nhập quản trị' : 'Xác thực tài khoản').waitFor();
      assert.equal(deniedFixture.privateCalls.length, 0); await noSeed(denied);
      assert.equal(await denied.getByRole('navigation', { name: 'Menu quản trị chính', exact: true }).count(), 0);
      await gated.close();
    }
    record('Attempted preview/deep route is protected for anonymous and password-only MFA-pending sessions, without mounting business store');

    await entry.click(); await heading(page, 'Tổng quan').waitFor();
    await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).waitFor();
    await page.getByRole('button', { name: previewReturnName, exact: true }).waitFor();
    assert.ok(await page.evaluate(keys => keys.some(key => localStorage.getItem(key) !== null), businessKeys));
    await screenshot(page, 'desktop-preview-overview.png'); await axe(page, 'DEV design overview desktop');
    record('Explicit DEV design entry mounts original sample workspace only after authenticated Owner, with simulation notice and return action');

    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      for (const [route, expected] of previewRoutes) {
        await spaNavigate(page, route);
        await heading(page, expected).waitFor();
        const title = await heading(page, /.+/).textContent(); assert.doesNotMatch(title, /Không tìm thấy/);
        await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).waitFor();
        const size = await fits(page, `DEV ${route} ${viewport.width}`);
        routeChecks.push({ mode: 'DEV design preview', viewport: viewport.width, route, heading: title, ...size, passed: true });
        if (viewport.width === 1440 && route === '/admin/templates/tpl-song-hy-01') await screenshot(page, 'desktop-preview-editor.png');
        if (viewport.width === 390 && route === '/admin/orders') await screenshot(page, 'mobile-preview-orders.png');
      }
    }
    record('All19 original business route entries render valid screens in authenticated DEV preview at1440 and390 without document overflow');

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: previewReturnName, exact: true }).click();
    await heading(page, 'Tổng quan').waitFor(); await page.getByText('157', { exact: true }).waitFor();
    assert.equal(await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).count(), 0);
    assert.equal(new URL(page.url()).pathname, '/admin');
    record('Return action exits sample workspace and restores real API overview');

    // Logout is verified in preview too, including a failed server request.
    await page.getByRole('button', { name: previewEntryName, exact: true }).click(); await heading(page, 'Tổng quan').waitFor();
    await page.reload(); await heading(page, 'Tổng quan').waitFor(); await page.getByText('157', { exact: true }).waitFor();
    assert.equal(await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).count(), 0);
    record('Reload clears explicit in-memory DEV preview choice and returns to authenticated real-data workspace');
    await page.getByRole('button', { name: previewEntryName, exact: true }).click(); await heading(page, 'Tổng quan').waitFor();
    fixture.failLogout = true; await page.getByRole('button', { name: 'Đăng xuất', exact: true }).filter({ visible: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Chưa đăng xuất được.' }).waitFor();
    await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).waitFor();
    fixture.failLogout = false; await page.getByRole('button', { name: 'Đăng xuất', exact: true }).filter({ visible: true }).click();
    await heading(page, 'Đăng nhập quản trị').waitFor();
    assert.equal(await page.getByRole('navigation', { name: 'Menu quản trị chính', exact: true }).count(), 0);
    await page.reload(); await heading(page, 'Đăng nhập quản trị').waitFor();
    assert.ok(fixture.writes.every(value => value.path.startsWith('/api/v1/admin-auth/')));
    record('Preview logout preserves UI on server failure, then unmounts workspace after confirmed logout and remains protected on reload');

    fixture.session = sessionFor('AUTHENTICATED');
    await page.goto(origin + '/admin', { waitUntil: 'domcontentloaded' }); await heading(page, 'Tổng quan').waitFor();
    await page.getByRole('button', { name: previewEntryName, exact: true }).click(); await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).waitFor();
    fixture.session = { ...anonymous }; await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await heading(page, 'Đăng nhập quản trị').waitFor();
    assert.equal(await page.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).count(), 0);
    assert.equal(await page.getByRole('navigation', { name: 'Menu quản trị chính', exact: true }).count(), 0);
    const readsAfterRevocation = await page.evaluate(() => window.__qaBusinessStorage.length);
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await heading(page, 'Đăng nhập quản trị').waitFor();
    assert.equal(await page.evaluate(() => window.__qaBusinessStorage.length), readsAfterRevocation);
    record('Focus revalidation of revoked session unmounts active DEV preview and prevents further business-store access');

    if (productionOrigin) {
      for (const state of ['ANONYMOUS', 'AUTHENTICATED']) {
        const built = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        await installMocks(built, state); const compiled = await built.newPage(); observe(compiled);
        await compiled.goto(productionOrigin + attemptedPreviewPath, { waitUntil: 'domcontentloaded' });
        await heading(compiled, state === 'ANONYMOUS' ? 'Đăng nhập quản trị' : 'Mẫu thiệp').waitFor();
        assert.equal(await compiled.getByRole('button', { name: previewEntryName, exact: true }).count(), 0);
        assert.equal(await compiled.getByText(/Dữ liệu mẫu và thao tác mô phỏng/).count(), 0);
        await noSeed(compiled);
        if (state === 'AUTHENTICATED') { await compiled.goto(productionOrigin + '/admin', { waitUntil: 'domcontentloaded' }); await compiled.getByText('157', { exact: true }).waitFor(); await screenshot(compiled, 'production-real-overview.png'); }
        await built.close();
      }
      record('Compiled production has no DEV preview entry and guessed URL flags cannot mount simulated records before or after Owner authentication');
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, network: 'explicit synthetic frontend contract mocks; no working database/customer data', origin, productionOrigin: productionOrigin || null, productionChecked: Boolean(productionOrigin), viewports: [1440, 390], checks, routeChecks, axeChecks, runtimeErrors: errors }, null, 2));
    for (const name of ['failure.png', 'failure.txt']) fs.rmSync(path.join(out, name), { force: true });
    console.log(JSON.stringify({ passed: true, checks: checks.length, routeChecks: routeChecks.length, axeChecks: axeChecks.length, productionChecked: Boolean(productionOrigin) }));
  } catch (error) {
    if (page) await screenshot(page, 'failure.png').catch(() => {});
    fs.writeFileSync(path.join(out, 'failure.txt'), String(error.stack || error)); throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
