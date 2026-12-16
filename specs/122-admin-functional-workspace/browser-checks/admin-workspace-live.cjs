// Runs only against the disposable local PostgreSQL/API fixture. No route mocks or persisted credentials.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const AxeBuilder = require(path.resolve('.tmp-control-center-qa/node_modules/@axe-core/playwright')).default;
const fixturePath = path.resolve(process.env.ADMIN_WORKSPACE_FIXTURE || '.tmp-control-center-qa/admin-workspace-fixture.json');
assert.ok(fixturePath.startsWith(path.resolve('.tmp-control-center-qa') + path.sep));
const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
assert.match(fixture.origin, /^http:\/\/127\.0\.0\.1:5284$/);
assert.match(fixture.api, /^http:\/\/127\.0\.0\.1:1809[4-9]\/api\/v1$/);
assert.match(fixture.schema, /^admin_workspace_qa_[a-f0-9]{32}$/);
assert.match(fixture.email, /^[a-zA-Z0-9_.+-]+@example\.invalid$/);
const out = path.join(__dirname, 'live'); fs.mkdirSync(out, { recursive: true });
const publicHandoffPath = path.resolve('.tmp-control-center-qa/admin-workspace-public-template.json');
fs.rmSync(publicHandoffPath, { force: true });
function otp(secret) {
  let value = 0, bits = 0; const bytes = [], alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  for (const char of secret.replace(/\s|=/g, '').toUpperCase()) { const n = alphabet.indexOf(char); assert.ok(n >= 0); value = (value << 5) | n; bits += 5; if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 255); bits -= 8; } }
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const hash = crypto.createHmac('sha1', Buffer.from(bytes)).update(counter).digest(), offset = hash.at(-1) & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0');
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage(), checks = [], errors = [], responses = [];
  let key, codes, usedStep = 0, publicHandoff;
  async function freshOtp() { if (Math.floor(Date.now() / 30000) <= usedStep) await page.waitForTimeout(30000 - Date.now() % 30000 + 150); usedStep = Math.floor(Date.now() / 30000); return otp(key); }
  const record = name => checks.push({ name, passed: true });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { const pathname = new URL(response.url()).pathname; if (pathname.startsWith('/api/v1/')) responses.push({ path: pathname.replace(/[a-f0-9]{8}-[a-f0-9-]{27,}/g, ':id'), method: response.request().method(), status: response.status() }); });
  const idle = () => page.waitForFunction(() => !document.querySelector('fieldset.owner-workspace-fieldset')?.disabled);
  async function visit(route, heading) { await page.goto(fixture.origin + route, { waitUntil: 'domcontentloaded' }); await page.getByRole('heading', { name: heading, exact: true }).waitFor(); await idle(); }
  async function workspace() { return page.evaluate(async () => { const response = await fetch('/api/v1/admin/workspace', { credentials: 'include', cache: 'no-store' }); if (!response.ok) throw new Error('Workspace read failed'); return (await response.json()).data; }); }
  async function submit(pathname, method, action) { const awaited = page.waitForResponse(response => new URL(response.url()).pathname === '/api/v1/admin/' + pathname && response.request().method() === method); await action(); const response = await awaited; assert.ok(response.ok(), `${method} ${pathname} returned ${response.status()}`); await idle(); return response.status() === 204 ? undefined : (await response.json()).data; }
  try {
    await visit('/admin', 'Đăng nhập quản trị');
    await page.getByLabel('Email', { exact: true }).fill(fixture.email); await page.getByLabel('Mật khẩu', { exact: true }).fill(fixture.password); await page.getByRole('button', { name: 'Tiếp tục đăng nhập', exact: true }).click();
    await page.getByRole('heading', { name: 'Thiết lập xác thực hai bước', exact: true }).waitFor(); await page.getByRole('button', { name: 'Tạo khóa xác thực', exact: true }).click();
    key = await page.getByLabel('Khóa thiết lập', { exact: true }).inputValue();
    await page.getByLabel('Mã xác thực sáu số', { exact: true }).fill(await freshOtp()); await page.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click();
    await page.getByRole('heading', { name: 'Lưu mã khôi phục', exact: true }).waitFor(); codes = await page.locator('.owner-recovery-codes li').allTextContents(); assert.ok(codes.length >= 8);
    await page.getByLabel('Tôi đã cất các mã khôi phục ở nơi an toàn', { exact: true }).check(); await page.getByRole('button', { name: 'Vào Control Center', exact: true }).click(); await page.getByRole('heading', { name: 'Tổng quan', exact: true }).waitFor();
    record('Real Owner password + TOTP + one-time recovery acknowledgement loads complete workspace');
    let data = await workspace(); assert.ok(data.templates.length > 0); assert.ok(data.plans.some(plan => plan.code === 'PREMIUM' && plan.priceVnd === 299000));
    const protectedTemplate = data.templates.find(item => item.sourceProtected);
    assert.ok(protectedTemplate, 'Imported templates must expose their fixed-source boundary');
    const customer = data.customers.find(item => item.id === fixture.customerId) || data.customers.find(item => item.email === fixture.customerEmail);
    const invitation = data.invitations.find(item => item.id === fixture.invitationId);
    const order = data.orders.find(item => item.id === fixture.pendingOrderId);
    assert.ok(customer && invitation && order, 'Fixture must identify a customer, invitation and separate pending browser order');
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-overview.png') });
    assert.equal((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.length, 0);

    await page.goto(fixture.origin + '/admin/templates/' + protectedTemplate.id); await page.getByLabel('Tên mẫu thiệp', { exact: true }).waitFor();
    assert.equal(await page.getByLabel('Tên mẫu thiệp', { exact: true }).isEnabled(), true);
    assert.equal(await page.getByLabel('Kiểu bố cục bìa', { exact: true }).isDisabled(), true);
    assert.equal(await page.getByLabel('Màu chính bìa', { exact: true }).isDisabled(), true);
    await page.getByRole('button', { name: /Ảnh demo/ }).click(); assert.equal(await page.locator('input[type=file]').isDisabled(), true);
    await page.getByRole('button', { name: 'Thông tin & Bìa', exact: true }).click(); assert.equal(await page.getByLabel('Tên mẫu thiệp', { exact: true }).isEnabled(), true);
    record('Fixed-source templates keep metadata editable and disable unsupported source controls; studio tabs remain usable');

    await page.goto(fixture.origin + '/admin/templates/new'); await page.getByLabel('Tên mẫu thiệp', {exact:true}).waitFor();
    const templateName = 'Kiểm thử mẫu thiệp dữ liệu thật ' + Date.now();
    await page.getByLabel('Tên mẫu thiệp', { exact: true }).fill(templateName);
    await page.getByLabel('Lý do thay đổi mẫu', { exact: true }).fill('Kiểm tra tạo bản nháp mới');
    const created = await submit('templates', 'POST', () => page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click());
    assert.ok(created.id); await page.waitForURL('**/admin/templates/' + created.id); await idle();
    await page.getByLabel('Lý do thay đổi mẫu', { exact: true }).fill('Kiểm tra lưu và phiên bản mẫu');
    await page.getByLabel('Tên mẫu thiệp', { exact: true }).fill(templateName + ' đã sửa');
    await submit('templates/' + created.id, 'PUT', () => page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click());
    await page.reload(); await page.getByLabel('Tên mẫu thiệp', { exact: true }).waitFor(); assert.equal(await page.getByLabel('Tên mẫu thiệp', { exact: true }).inputValue(), templateName + ' đã sửa');
    await page.getByLabel('Lý do thay đổi mẫu', { exact: true }).fill('Kiểm tra tải ảnh bìa và xuất bản mẫu');
    await page.getByRole('button', { name: /Ảnh demo/ }).click();
    await submit('templates/media', 'POST', () => page.locator('input[type=file]').setInputFiles(path.resolve('.tmp-control-center-qa/workspace-cover-qa.png')));
    await page.getByRole('button', { name: 'Ảnh demo (1)', exact: true }).waitFor();
    await submit('templates/' + created.id, 'PUT', () => page.getByRole('button', { name: 'Xuất bản mẫu', exact: true }).click());
    data = await workspace(); const published = data.templates.find(item => item.id === created.id); assert.equal(published.status, 'PUBLISHED'); assert.ok(published.demoImages[0].url.startsWith('/api/v1/templates/media/'));
    const publicDocument = await page.request.get(fixture.origin + '/api/v1/templates/' + created.id + '/document'); assert.equal(publicDocument.status(), 200);
    await submit('templates/' + created.id, 'PUT', () => page.getByRole('button', { name: 'Ẩn mẫu', exact: true }).click());
    assert.equal((await workspace()).templates.find(item => item.id === created.id).status, 'HIDDEN');
    await submit('templates/' + created.id, 'PUT', () => page.getByRole('button', { name: 'Xuất bản mẫu', exact: true }).click());
    data = await workspace(); const sharedTemplate = data.templates.find(item => item.id === created.id);
    publicHandoff = { id: sharedTemplate.id, name: sharedTemplate.name, slug: sharedTemplate.slug, code: sharedTemplate.code, version: sharedTemplate.version, expectedGroom: sharedTemplate.cover.sampleGroom, expectedBride: sharedTemplate.cover.sampleBride, expectedGreeting: sharedTemplate.cover.envelopeGreeting, imageUrl: sharedTemplate.demoImages[0].url };
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-template-editor.png') });
    record('Template create/edit/upload PNG/publish actual public document/hide persist actual versions and media');
    await visit('/admin/templates', 'Mẫu thiệp'); await page.getByLabel('Tìm kiếm mẫu thiệp', { exact: true }).fill(templateName);
    await page.getByLabel('Lý do xuất bản/ẩn/nhân bản mẫu', { exact: true }).fill('Kiểm tra nhân bản thành bản nháp');
    const duplicate = await submit('templates/' + created.id + '/duplicate', 'POST', () => page.getByRole('button', { name: 'Nhân bản mẫu ' + templateName + ' đã sửa', exact: true }).click()); assert.ok(duplicate.id !== created.id);
    record('Template duplication creates a new server draft');

    await visit('/admin/customers/' + customer.id, customer.fullName); await page.getByLabel('Ghi chú chăm sóc khách hàng (nội bộ)', { exact: true }).fill('Ghi chú kiểm thử lưu PostgreSQL');
    await page.getByLabel('Lý do lưu ghi chú', { exact: true }).fill('Kiểm tra lưu ghi chú có lịch sử');
    await submit('customers/' + customer.id + '/notes', 'PATCH', () => page.getByRole('button', { name: 'Lưu ghi chú', exact: true }).click());
    await page.reload(); await page.getByLabel('Ghi chú chăm sóc khách hàng (nội bộ)', { exact: true }).waitFor(); assert.equal(await page.getByLabel('Ghi chú chăm sóc khách hàng (nội bộ)', { exact: true }).inputValue(), 'Ghi chú kiểm thử lưu PostgreSQL');
    await page.getByLabel('Lý do hỗ trợ', { exact: true }).fill('Kiểm tra khóa tài khoản'); await submit('customers/' + customer.id + '/status', 'PATCH', () => page.getByRole('button', { name: 'Khóa tài khoản', exact: true }).click());
    await page.getByLabel('Lý do hỗ trợ', { exact: true }).fill('Kiểm tra mở khóa tài khoản'); await submit('customers/' + customer.id + '/status', 'PATCH', () => page.getByRole('button', { name: 'Mở khóa tài khoản', exact: true }).click());
    record('Customer notes persist after reload; lock/unlock are server-confirmed with reasons');

    await visit('/admin/orders/' + order.id, order.orderCode);
    if (order.paymentStatus === 'PENDING') {
    await visit('/admin/orders/' + order.id, order.orderCode); await page.getByRole('button', { name: 'Xác nhận đã thanh toán', exact: true }).click();
    await page.getByLabel('Mã giao dịch ngân hàng', { exact: true }).fill('LIVE-BANK-' + Date.now()); await page.getByLabel('Số tiền thực nhận (VND)', { exact: true }).fill(String(order.amountVnd));
    await page.getByLabel('Tài khoản thực nhận', { exact: true }).fill(fixture.bankAccount || data.settings.payments.accountNumber); await page.getByLabel('Chứng từ / tham chiếu đối soát', { exact: true }).fill('Chứng từ kiểm thử ngân hàng cách ly'); await page.getByLabel('Lý do ghi nhận', { exact: true }).fill('Đối chiếu chính xác giao dịch kiểm thử');
    await submit('orders/' + order.id + '/confirm', 'POST', () => page.getByRole('button', { name: 'Xác nhận chứng từ & Ghi nhận thanh toán', exact: true }).click());
    assert.equal((await workspace()).orders.find(item => item.id === order.id).paymentStatus, 'PAID');
    assert.notEqual((await workspace()).invitations.find(item => item.id === invitation.id).status, 'PUBLISHED');
    await page.getByRole('button', { name: 'Xử lý hoàn tiền', exact: true }).click();
    const partial = Math.max(1, Math.floor(order.amountVnd / 3)); await page.getByLabel('Số tiền hoàn (VND)', { exact: true }).fill(String(partial)); await page.getByLabel('Lý do hoàn tiền', { exact: true }).fill('Ghi nhận hoàn một phần đã đối soát'); await page.getByLabel('Mã giao dịch hoàn tiền', { exact: true }).fill('LIVE-REFUND-' + Date.now()); await page.getByLabel('Chứng từ hoàn tiền', { exact: true }).fill('Chứng từ hoàn tiền kiểm thử');
    await submit('orders/' + order.id + '/refund', 'POST', () => page.getByRole('button', { name: 'Xác nhận hoàn tiền & Ghi sổ', exact: true }).click());
    assert.equal((await workspace()).orders.find(item => item.id === order.id).paymentStatus, 'PARTIALLY_REFUNDED');
    } else { assert.equal(order.paymentStatus, 'PARTIALLY_REFUNDED'); assert.ok(order.refundedAmountVnd > 0); }
    record('Actual payment evidence posts once without publishing invitation; bounded partial refund persists');
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-order.png') });

    await visit('/admin/invitations/' + invitation.id, invitation.groomName + ' & ' + invitation.brideName);
    await page.getByLabel('Lý do hỗ trợ/thay đổi', { exact: true }).fill('Kiểm tra hỗ trợ đường dẫn bản nháp');
    await page.getByLabel('Đường dẫn (Slug)', { exact: true }).fill(invitation.slug + '-qa');
    await submit('invitations/' + invitation.id, 'PATCH', () => page.getByRole('button', { name: 'Lưu cấu hình thiệp', exact: true }).click());
    assert.equal((await workspace()).invitations.find(item => item.id === invitation.id).slug, invitation.slug + '-qa');
    record('Reasoned invitation edit persists actual draft revision without implicit publication');

    await visit('/admin/finance/expenses', 'Chi phí vận hành');
    await page.getByRole('button', { name: 'Thêm khoản chi', exact: true }).click();
    await page.getByLabel('Tên khoản chi', { exact: true }).fill('Chi phí trình duyệt QA');
    await page.getByLabel('Số tiền (VND)', { exact: true }).fill('10000');
    await page.getByLabel('Chứng từ chi phí', { exact: true }).fill('QA-EXPENSE-EVIDENCE');
    await page.getByLabel('Lý do ghi nhận', { exact: true }).fill('Kiểm tra chi phí thực và bút toán đảo');
    await submit('expenses', 'POST', () => page.getByRole('button', { name: 'Lưu', exact: true }).click());
    data = await workspace(); const expense = data.expenses.find(item => item.title === 'Chi phí trình duyệt QA'); assert.ok(expense);
    let row = page.getByRole('row').filter({ hasText: 'Chi phí trình duyệt QA' });
    await row.getByRole('button', { name: 'Đảo khoản chi', exact: true }).click();
    await row.getByLabel('Lý do điều chỉnh', { exact: true }).fill('Kiểm tra đảo chi phí đã ghi sổ');
    await submit('expenses/' + expense.id, 'DELETE', () => row.getByRole('button', { name: 'Xác nhận', exact: true }).click());
    assert.ok(!(await workspace()).expenses.some(item => item.id === expense.id));
    record('Expense with proof is persisted; confirmed reasoned reversal removes active entry and retains ledger correction');

    await visit('/admin/finance/funding', 'Vốn đưa vào dự án');
    await page.getByRole('button', { name: 'Thêm đợt vốn', exact: true }).click();
    await page.getByLabel('Tiêu đề đợt vốn', { exact: true }).fill('Vốn trình duyệt QA');
    await page.getByLabel('Số tiền (VND)', { exact: true }).fill('50000');
    await page.getByLabel('Chứng từ nguồn vốn', { exact: true }).fill('QA-CAPITAL-EVIDENCE');
    await page.getByLabel('Lý do ghi nhận', { exact: true }).fill('Kiểm tra vốn và điều chỉnh');
    await submit('fundings', 'POST', () => page.getByRole('button', { name: 'Lưu', exact: true }).click());
    data = await workspace(); const funding = data.fundings.find(item => item.title === 'Vốn trình duyệt QA'); assert.ok(funding);
    row = page.getByRole('row').filter({ hasText: 'Vốn trình duyệt QA' });
    await row.getByRole('button', { name: 'Đảo bản ghi vốn', exact: true }).click();
    await row.getByLabel('Lý do điều chỉnh', { exact: true }).fill('Kiểm tra điều chỉnh vốn kiểm thử');
    await submit('fundings/' + funding.id, 'DELETE', () => row.getByRole('button', { name: 'Xác nhận', exact: true }).click());
    data = await workspace(); assert.ok(!data.fundings.some(item => item.id === funding.id)); assert.ok(data.ledgerEntries.some(item => item.type === 'REVERSAL'));
    record('Capital with evidence and reasoned reversal persists actual cash-direction ledger history');

    await visit('/admin/settings/general', 'Cài đặt thương hiệu & Chung');
    await page.getByLabel('Lý do thay đổi', { exact: true }).fill('Kiểm tra cấu hình thật');
    await page.getByLabel('Tên thương hiệu', { exact: true }).fill('Lovea QA Live');
    await page.getByLabel('Khẩu hiệu (Tagline)', { exact: true }).fill('Khẩu hiệu kiểm thử PostgreSQL');
    await page.getByLabel('Email chăm sóc khách hàng', { exact: true }).fill('qa-support@example.invalid');
    await page.getByLabel('Hotline / Zalo hỗ trợ', { exact: true }).fill('0900000000');
    await submit('settings/general', 'PUT', () => page.getByRole('button', { name: 'Lưu cài đặt chung', exact: true }).click());
    await page.reload(); await page.getByLabel('Khẩu hiệu (Tagline)', { exact: true }).waitFor(); assert.equal(await page.getByLabel('Khẩu hiệu (Tagline)', { exact: true }).inputValue(), 'Khẩu hiệu kiểm thử PostgreSQL');
    await page.goto(fixture.origin + '/admin/plans/PREMIUM'); await page.getByLabel('Lý do cập nhật gói', { exact: true }).waitFor();
    await page.getByLabel('Lý do cập nhật gói', { exact: true }).fill('Kiểm tra phiên bản gói giữ giá Owner');
    await page.getByLabel('Mô tả ngắn', { exact: true }).fill('Nội dung gói được lưu từ trình duyệt');
    // Parent explicitly authorizes aging only this disposable browser Owner session.
    const target = `SELECT id FROM "${fixture.schema}".users WHERE email='${fixture.email}' AND role='OWNER'`;
    assert.equal(execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-At','-c',`SELECT count(*) FROM (${target}) scoped_owner`],{encoding:'utf8'}).trim(),'1');
    const aged = execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-v','ON_ERROR_STOP=1','-c',`UPDATE "${fixture.schema}".admin_auth_sessions SET reauthenticated_at=CURRENT_TIMESTAMP-INTERVAL '16 minutes' WHERE user_id IN (${target}) AND state='AUTHENTICATED' AND revoked_at IS NULL`],{encoding:'utf8'});
    assert.match(aged,/UPDATE 1/);
    const denied = page.waitForResponse(response => new URL(response.url()).pathname === '/api/v1/admin/plans/PREMIUM' && response.request().method() === 'PUT');
    await page.getByRole('button', { name: 'Lưu cấu hình gói', exact: true }).click(); assert.equal((await denied).status(),403);
    const challenge=page.getByRole('dialog',{name:'Xác thực lại thao tác nhạy cảm',exact:true}); await challenge.waitFor();
    await challenge.getByLabel('Mã xác thực',{exact:true}).fill(await freshOtp());
    const reauthed=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/v1/admin-auth/step-up'&&response.request().method()==='POST');
    await challenge.getByRole('button',{name:'Xác minh',exact:true}).click(); assert.equal((await reauthed).status(),200);
    await submit('plans/PREMIUM','PUT',()=>challenge.getByRole('button',{name:'Thử lại thao tác',exact:true}).click());
    record('Actual expired recent-MFA causes403; focused challenge verifies fresh TOTP and explicit retry confirms original plan mutation');
    data = await workspace(); assert.equal(data.plans.find(item => item.code === 'PREMIUM').priceVnd, 299000);
    fs.writeFileSync(publicHandoffPath, JSON.stringify(publicHandoff));
    record('General settings survive reload; versioned plan content saves while Owner price299000 remains intact');

    const routes = [['/admin','Tổng quan'],['/admin/templates','Mẫu thiệp'],['/admin/templates/new',null],['/admin/templates/'+created.id,null],['/admin/invitations','Thiệp của khách'],['/admin/invitations/'+invitation.id,invitation.groomName+' & '+invitation.brideName],['/admin/orders','Đơn hàng'],['/admin/orders/'+order.id,order.orderCode],['/admin/customers','Khách hàng'],['/admin/customers/'+customer.id,customer.fullName],['/admin/plans','Gói & giá'],['/admin/plans/PREMIUM',null],['/admin/finance','Tài chính'],['/admin/finance/expenses','Chi phí vận hành'],['/admin/finance/funding','Vốn đưa vào dự án'],['/admin/settings/general','Cài đặt thương hiệu & Chung'],['/admin/settings/payments','Cài đặt kênh thanh toán'],['/admin/settings/security','Bảo mật tài khoản'],['/admin/settings','Cài đặt thương hiệu & Chung']];
    for (const width of [1440,390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
      for (const [route,title] of routes) { if (title) await visit(route,title); else { await page.goto(fixture.origin+route); await page.locator('main h1').waitFor(); } assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route+' overflow'); assert.equal(await page.getByText('Đang kết nối dữ liệu', {exact:true}).count(),0); }
      record(`All19 existing route entries render actual workspace at ${width}px without placeholders or page overflow`);
      await visit('/admin/templates','Mẫu thiệp'); await page.getByRole('button',{name:'Trang sau',exact:true}).click(); assert.ok((await page.getByText(/Trang 2\//).count())>0);
      const downloadPromise=page.waitForEvent('download'); await page.getByRole('button',{name:/Xuất CSV/}).click(); const download=await downloadPromise; assert.ok(download.suggestedFilename().endsWith('.csv'));
      assert.equal((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations.length,0);
      await page.screenshot({animations:'disabled',path:path.join(out,width===1440?'desktop-templates.png':'mobile-templates.png')});
    }
    record('Pagination and Excel-compatible CSV export operate on actual complete template records; axe0 desktop/mobile');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await visit('/admin/settings/security', 'Bảo mật tài khoản');
    await page.getByLabel('Tên hiển thị', { exact: true }).fill('Owner kiểm thử giao diện đầy đủ');
    await submit('profile', 'PATCH', () => page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click());
    await page.getByRole('heading', { name: 'Bảo mật tài khoản', exact: true }).waitFor();
    assert.equal((await workspace()).settings.security.ownerName, 'Owner kiểm thử giao diện đầy đủ');
    await page.getByText('OWNER_PROFILE_UPDATED', { exact: true }).first().waitFor();
    assert.equal((await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations.length, 0);
    await page.screenshot({ animations: 'disabled', path: path.join(out, 'desktop-security.png'), mask: [page.locator('input[type=password]'), page.locator('.owner-recovery-codes')] });
    record('Owner profile fullname is server-confirmed; actual audit event renders and security controls axe0');
    await page.getByLabel('Mật khẩu hiện tại', { exact: true }).fill(fixture.password);
    await page.getByLabel('Mã xác thực mới (6 số)', { exact: true }).fill(await freshOtp());
    await submit('recovery-codes', 'POST', () => page.getByRole('button', { name: 'Cấp lại mã khôi phục', exact: true }).click());
    await page.getByRole('heading', { name: 'Lưu bộ mã khôi phục mới', exact: true }).waitFor();
    codes = await page.locator('.owner-recovery-codes li').allTextContents(); assert.equal(codes.length, 10);
    await page.getByRole('button', { name: 'Tôi đã lưu mã, ẩn các mã này', exact: true }).click(); assert.equal(await page.locator('.owner-recovery-codes').count(), 0);
    record('Recovery regeneration validates actual password + fresh TOTP; new codes shown once then explicitly hidden');
    await page.getByLabel('Mật khẩu hiện tại', { exact: true }).fill(fixture.password);
    const changedPassword = 'WorkspaceBrowserChanged@' + Date.now();
    await page.getByLabel('Mật khẩu mới', { exact: true }).fill(changedPassword);
    await page.getByLabel('Mã xác thực mới (6 số)', { exact: true }).fill(await freshOtp());
    await submit('password', 'POST', () => page.getByRole('button', { name: 'Đổi mật khẩu & Đăng xuất mọi thiết bị', exact: true }).click());
    await page.getByRole('heading', { name: 'Đăng nhập quản trị', exact: true }).waitFor();
    await page.getByLabel('Email', { exact: true }).fill(fixture.email); await page.getByLabel('Mật khẩu', { exact: true }).fill(changedPassword); await page.getByRole('button', { name: 'Tiếp tục đăng nhập', exact: true }).click();
    await page.getByRole('heading', { name: 'Xác thực tài khoản', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Không dùng được ứng dụng? Dùng mã khôi phục', exact: true }).click();
    await page.getByLabel('Mã khôi phục', { exact: true }).fill(codes[0]); await page.getByRole('button', { name: 'Xác minh và đăng nhập', exact: true }).click(); await page.getByRole('heading', { name: 'Bảo mật tài khoản', exact: true }).waitFor();
    record('Password change returns204 and ends session; changed password plus regenerated recovery code opens real workspace');
    await page.setViewportSize({ width: 390, height: 844 });
    const storage=await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)})); assert.deepEqual(storage.local,['lovea_control_theme']); assert.deepEqual(storage.session,[]); assert.deepEqual(errors,[]);
    await page.getByRole('button',{name:'Mở menu điều hướng',exact:true}).click(); await page.getByRole('dialog',{name:'Menu điều hướng',exact:true}).getByRole('button',{name:'Đăng xuất',exact:true}).click(); await page.getByRole('heading',{name:'Đăng nhập quản trị',exact:true}).waitFor();
    record('Only theme preference is persisted in browser; actual mobile logout returns to login without runtime errors');
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:true,network:'real API and disposable PostgreSQL schema; no route mocks',checks,responses},null,2));
    for (const name of ['failure.png','failure.txt']) fs.rmSync(path.join(out,name),{force:true});
    fs.writeFileSync(path.resolve('.tmp-control-center-qa/admin-workspace-browser.done'),'PASS: functional workspace browser completed.\n');
    console.log(JSON.stringify({passed:true,checks:checks.length,responses:responses.length}));
  } catch(error) { await page.screenshot({animations:'disabled',path:path.join(out,'failure.png'),mask:[page.locator('input'),page.locator('textarea'),page.locator('.owner-recovery-codes')]}).catch(()=>{}); fs.writeFileSync(path.join(out,'failure.txt'),String(error.stack||error)); throw error; }
  finally { key=undefined;codes=undefined; await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
