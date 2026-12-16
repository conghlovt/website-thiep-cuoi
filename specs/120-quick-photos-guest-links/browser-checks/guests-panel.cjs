const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('../../../.tmp-control-center-qa/node_modules/playwright-core');
const { AxeBuilder } = require('../../../.tmp-control-center-qa/node_modules/@axe-core/playwright');
const output = path.join(__dirname, 'guests-panel');
const origin = 'http://localhost:5183';

(async () => {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const results = [];
  try {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', error => errors.push(error.message));
      let records = [{ id: 'first', invitationId: 'invitation-qa', guestName: 'Nguyễn Văn An', salutation: 'Anh', groupName: 'Bạn bè', inviteToken: 'original-token', isSent: false, openCount: 2, linkRevokedAt: null }];
      let failList = false;
      const normalize = row => ({ guestName: row.guestName.trim(), salutation: row.salutation.trim() || 'Bạn', groupName: row.groupName.trim() });
      const key = row => [row.guestName, row.salutation, row.groupName].map(value => value.toLocaleLowerCase('vi')).join('|');
      await page.route('**/api/v1/invitations/invitation-qa/guests**', async route => {
        const request = route.request(), url = new URL(request.url()), suffix = url.pathname.split('/guests')[1];
        const input = request.postData() ? request.postDataJSON() : null;
        let data;
        if (request.method() === 'GET') {
          if (failList) { failList = false; return route.fulfill({ status: 503, json: { success: false, message: 'Máy chủ tạm gián đoạn. Hãy thử lại.', data: null } }); }
          data = records;
        } else if (suffix === '/imports/preview') {
          const known = new Set(records.map(key));
          const rows = input.rows.map((raw, index) => {
            const row = normalize(raw), duplicate = known.has(key(row)); known.add(key(row));
            return { ...row, rowNumber: index + 1, duplicate, errors: row.guestName ? [] : ['Tên khách không được trống'] };
          });
          data = { rows, validCount: rows.filter(row => !row.duplicate && !row.errors.length).length, duplicateCount: rows.filter(row => row.duplicate).length };
        } else if (suffix === '/imports') {
          const known = new Set(records.map(key)), created = []; let skippedCount = 0;
          for (const raw of input.rows) {
            const row = normalize(raw);
            if (known.has(key(row))) { skippedCount++; continue; }
            known.add(key(row)); created.push({ ...row, id: `bulk-${records.length + created.length}`, invitationId: 'invitation-qa', inviteToken: `bulk-token-${records.length + created.length}`, isSent: false, openCount: 0, linkRevokedAt: null });
          }
          records.push(...created); data = { created, skippedCount };
        } else if (!suffix) {
          data = { ...normalize(input), id: `manual-${records.length}`, invitationId: 'invitation-qa', inviteToken: `manual-token-${records.length}`, isSent: false, openCount: 0, linkRevokedAt: null }; records.unshift(data);
        } else {
          const [, id, action] = suffix.split('/'), index = records.findIndex(record => record.id === id), old = records[index];
          if (request.method() === 'DELETE') { records.splice(index, 1); data = null; }
          else if (request.method() === 'PUT') data = records[index] = { ...old, ...normalize(input) };
          else if (action === 'sent') data = records[index] = { ...old, isSent: input.sent };
          else if (action === 'revoke') data = records[index] = { ...old, linkRevokedAt: new Date().toISOString() };
          else if (action === 'regenerate') data = records[index] = { ...old, inviteToken: 'regenerated-token', linkRevokedAt: null, isSent: false };
        }
        return route.fulfill({ status: 200, json: { success: true, data, message: 'QA contract response' } });
      });
      await page.goto(origin, { waitUntil: 'domcontentloaded' });
      await page.evaluate(async () => {
        const reactModule = await import('/node_modules/.vite/deps/react.js');
        const domModule = await import('/node_modules/.vite/deps/react-dom_client.js');
        const React = reactModule.default || reactModule, ReactDOM = domModule.default || domModule;
        const { EditorGuestsPanel } = await import('/src/features/lovea-editor/EditorGuestsPanel.tsx');
        await import('/src/features/lovea-editor/editor-workspace.css');
        document.getElementById('root').style.display = 'none';
        const host = document.createElement('main'); host.id = 'guest-qa-root';
        host.style.cssText = 'max-width:360px;width:calc(100% - 32px);margin:24px auto;padding:20px;background:white;color:#302826;--editor-wine:#790c24;--editor-paper:#fff8ef;--editor-line:#e8e0d9;--editor-ink:#302826;--editor-muted:#73645e;';
        document.body.append(host);
        window.guestQaRoot = ReactDOM.createRoot(host);
        window.guestQaRender = status => window.guestQaRoot.render(React.createElement(EditorGuestsPanel, { key: status, page: { backendId: 'invitation-qa', ownerId: 'owner-qa', serverPublishedRevision: status === 'published' ? 4 : null, publishedSettings: { customSlug: 'published-correct' }, settings: { status, customSlug: 'draft-wrong' } }, onSave: () => {} }));
        window.guestQaRender('published');
      });
      await page.getByText('Nguyễn Văn An', { exact: false }).first().waitFor();
      assert.equal(await page.getByLabel('Link của Nguyễn Văn An', { exact: true }).inputValue(), `${origin}/thiep/published-correct?g=original-token`);
      await page.getByRole('button', { name: 'Sao chép link của Nguyễn Văn An', exact: true }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${origin}/thiep/published-correct?g=original-token`);
      assert.equal(records[0].isSent, false);
      await page.getByLabel('Tên khách mời', { exact: true }).fill('Trần Thị Mai');
      await page.getByRole('button', { name: 'Thêm khách mời', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã thêm khách' }).waitFor();
      assert.equal(records.length, 2);

      await page.getByRole('button', { name: 'Nhập tệp CSV', exact: true }).click();
      await page.getByLabel('Chọn tệp CSV', { exact: true }).setInputFiles({ name: 'khach-loi.csv', mimeType: 'text/csv', buffer: Buffer.from('\uFEFFguestName,salutation,groupName\n,Anh,Bạn bè') });
      await page.getByText('Tên khách không được trống').waitFor();
      assert.equal(await page.getByRole('button', { name: 'Thêm 0 khách vào tài khoản', exact: true }).isDisabled(), true);
      assert.equal(records.length, 2);
      await page.getByLabel('Chọn tệp CSV', { exact: true }).setInputFiles({ name: 'khach-moi.csv', mimeType: 'text/csv', buffer: Buffer.from('\uFEFFguestName;salutation;groupName\r\nNguyễn Văn An;Anh;Bạn bè\r\n"Lê, Minh";Chị;Gia đình\r\n=SUM(1);Bạn;Nhóm thử') });
      await page.getByRole('button', { name: 'Thêm 2 khách vào tài khoản', exact: true }).waitFor();
      await page.screenshot({ path: path.join(output, `import-preview-${width}.png`), fullPage: true });
      await page.getByRole('button', { name: 'Thêm 2 khách vào tài khoản', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã tạo 2 khách mời' }).waitFor();
      assert.equal(records.length, 4);
      await page.getByLabel('Tìm tên hoặc nhóm', { exact: false }).fill('Nguyễn');
      await page.getByLabel('Tác vụ của Nguyễn Văn An', { exact: true }).click();
      await page.getByRole('button', { name: 'Đánh dấu đã gửi', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã ghi nhận' }).waitFor();
      assert.equal(records.find(record => record.id === 'first').isSent, true);
      await page.getByLabel('Tác vụ của Nguyễn Văn An', { exact: true }).click();
      await page.getByRole('button', { name: 'Sửa khách mời', exact: true }).click();
      await page.locator('#edit-guest-first-group').fill('Gia đình');
      await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã cập nhật khách' }).waitFor();
      assert.equal(records.find(record => record.id === 'first').groupName, 'Gia đình');
      await page.getByLabel('Tác vụ của Nguyễn Văn An', { exact: true }).click();
      await page.getByRole('button', { name: 'Thu hồi link', exact: true }).click();
      await page.getByRole('group', { name: 'Xác nhận thu hồi link', exact: true }).getByRole('button', { name: 'Thu hồi link', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã thu hồi' }).waitFor();
      assert.equal(await page.getByRole('button', { name: 'Sao chép link của Nguyễn Văn An', exact: true }).isDisabled(), true);
      await page.getByLabel('Tác vụ của Nguyễn Văn An', { exact: true }).click();
      await page.getByRole('button', { name: 'Cấp lại link mới', exact: true }).click();
      await page.getByRole('group', { name: 'Xác nhận cấp lại link', exact: true }).getByRole('button', { name: 'Cấp lại link', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã cấp link mới' }).waitFor();
      assert.ok((await page.getByLabel('Link của Nguyễn Văn An', { exact: true }).inputValue()).endsWith('g=regenerated-token'));
      await page.getByLabel('Tìm tên hoặc nhóm', { exact: false }).fill('');
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Xuất link CSV', exact: true }).click();
      const download = await downloadPromise;
      const content = await fs.readFile(await download.path(), 'utf8');
      assert.ok(content.startsWith('\uFEFF')); assert.ok(content.includes("'=SUM(1)")); assert.ok(content.includes('published-correct')); assert.ok(!content.includes('draft-wrong'));
      await page.getByLabel('Tác vụ của Trần Thị Mai', { exact: true }).click();
      await page.getByRole('button', { name: 'Xóa khách mời', exact: true }).click();
      await page.getByRole('group', { name: 'Xác nhận xóa khách mời', exact: true }).getByRole('button', { name: 'Xóa khách mời', exact: true }).click();
      await page.getByRole('status').filter({ hasText: 'Đã xóa khách' }).waitFor();
      assert.equal(records.length, 3);
      const accessibility = await new AxeBuilder({ page }).include('#guest-qa-root').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      assert.equal(accessibility.violations.length, 0, JSON.stringify(accessibility.violations.map(value => ({ id: value.id, nodes: value.nodes.map(node => node.target) }))));
      await page.screenshot({ path: path.join(output, `guest-list-${width}.png`), fullPage: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.equal(overflow, false);
      failList = true;
      await page.evaluate(() => window.guestQaRender('draft'));
      await page.getByRole('alert').filter({ hasText: 'Máy chủ tạm gián đoạn' }).waitFor();
      await page.getByRole('button', { name: 'Tải lại danh sách', exact: true }).click();
      await page.getByText('Danh sách khách (3)', { exact: true }).waitFor();
      assert.equal(await page.getByRole('button', { name: 'Xuất link CSV', exact: true }).isDisabled(), true);
      assert.equal(await page.getByRole('button', { name: 'Sao chép link của Nguyễn Văn An', exact: true }).isDisabled(), true);
      assert.equal(await page.locator('.editor-guests-link').count(), 0);
      assert.deepEqual(errors, []);
      results.push({ width, manual: true, importPreview: true, invalidAtomic: true, duplicatesSkipped: true, publishedSlug: true, clipboard: true, edit: true, sentExplicit: true, revoke: true, regenerate: true, delete: true, exportFormulaSafe: true, networkRetry: true, unpublishedSharingBlocked: true, overflow, accessibilityViolations: 0 });
      await context.close();
    }
  } finally { await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2)); await browser.close(); }
  console.log(JSON.stringify(results, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
