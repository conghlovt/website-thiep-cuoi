import { expect, test, type Page } from '@playwright/test';

const userId = '00000000-0000-4000-8000-000000000132';
const testName = 'QA Editor Test';

async function mockEditor(page: Page) {
  await page.addInitScript(id => localStorage.setItem('tc_auth_token', `qa.${btoa(JSON.stringify({ sub: id }))}.ui-only`), userId);
  await page.route('**/api/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === '/api/v1/auth/me') return route.fulfill({ json: { success: true, data: { id: userId, email: 'qa@example.invalid', fullName: 'QA', role: 'USER', planTier: 'FREE' } } });
    if (path === '/api/v1/account/package') return route.fulfill({ json: { success: true, data: { planCode: 'VIP', name: 'VIP', status: 'ACTIVE', usage: { invitations: 0, maxInvitations: 20, remainingInvitations: 20 }, limits: { maxGuests: 1000 }, features: { 'invitation.customization.advanced': true, 'version.history': true } } } });
    if (request.method() !== 'GET') return route.fulfill({ status: 503, json: { success: false, message: 'Test: server writes blocked' } });
    return route.continue();
  });
}

test('anonymous visitors are redirected before opening an editor', async ({ page }) => {
  await page.goto('/editor-template/cl-thiep-cuoi-42');
  await expect(page).toHaveURL(/\/dang-nhap/);
});

test('draft creation remains available when the published invitation quota is full', async ({ page }) => {
  await mockEditor(page);
  await page.route('**/api/v1/account/package', route => route.fulfill({ json: { success: true, data: {
    planCode: 'BASIC', name: 'Basic', status: 'ACTIVE',
    usage: { invitations: 2, maxInvitations: 2, remainingInvitations: 0 },
    limits: { maxGuests: null }, features: {},
  } } }));
  await page.goto('/dang-nhap');
  const result = await page.evaluate(async () => {
    const { loadEditorRoute } = await import('/src/features/lovea-editor/editorRoute.ts');
    const draft = await loadEditorRoute('cl-thiep-cuoi-42');
    return { sourceTemplateId: draft.sourceTemplateId, pageId: draft.pageId };
  });
  expect(result.sourceTemplateId).toBeTruthy();
  expect(result.pageId).toBeTruthy();
});

for (const width of [1440, 390]) test(`package dashboard explains published quota at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await mockEditor(page);
  await page.route('**/api/v1/account/package', route => route.fulfill({ json: { success: true, data: {
    planCode: 'BASIC', name: 'Basic', status: 'ACTIVE',
    usage: { invitations: 2, maxInvitations: 2, remainingInvitations: 0 },
    limits: { maxGuests: null }, features: {},
  } } }));
  await page.goto('/dashboard/plans');
  await expect(page.getByText('Thiệp đang xuất bản', { exact: true })).toBeVisible();
  await expect(page.getByText('Bạn có thể tạo và chỉnh sửa bản nháp mà không trừ hạn mức. Gói chỉ tính thiệp đang xuất bản.', { exact: true })).toBeVisible();
  await expect(page.getByText(/Bạn đã dùng hết lượt xuất bản của gói/)).toBeVisible();
});

test('switching accounts while checking package rights never sends the prior draft', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/dang-nhap');
  const result = await page.evaluate(async () => {
    const autosave = await import('/src/features/lovea-editor/loveaAutosave.ts');
    const { accountPackageService } = await import('/src/services/accountPackageService.ts');
    const { invitationService } = await import('/src/services/invitationService.ts');
    const draft = autosave.createOrGetDraftFromTemplate('cl-thiep-cuoi-42');
    draft.sourceTemplateId = '00000000-0000-4000-8000-000000000777';
    draft.settings.sharedData!.groomName = 'Private old account draft';
    let release!: (value: any) => void;
    let started!: () => void;
    const pending = new Promise<any>(resolve => { release = resolve; });
    const waiting = new Promise<void>(resolve => { started = resolve; });
    accountPackageService.get = () => { started(); return pending; };
    let saveCalls = 0;
    invitationService.saveDraft = async () => { saveCalls += 1; throw new Error('Unexpected write'); };
    const saving = autosave.syncPageToServer(draft);
    await waiting;
    localStorage.setItem('tc_auth_token', `qa.${btoa(JSON.stringify({ sub: '00000000-0000-4000-8000-000000000999' }))}.ui-only`);
    release({ status: 'ACTIVE', features: {}, usage: {}, limits: {} });
    const outcome = await saving;
    const oldDraft = localStorage.getItem('lovea_editor_pages_v2:00000000-0000-4000-8000-000000000132');
    const newDraft = localStorage.getItem('lovea_editor_pages_v2:00000000-0000-4000-8000-000000000999');
    return { saveCalls, failureReason: outcome.failureReason, oldDraftKept: oldDraft?.includes('Private old account draft'), newDraft };
  });
  expect(result.saveCalls).toBe(0);
  expect(result.failureReason).toBe('unauthorized');
  expect(result.oldDraftKept).toBe(true);
  expect(result.newDraft).toBeNull();
});

test('an unchanged account can synchronize a draft when the server confirms it', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/dang-nhap');
  const result = await page.evaluate(async () => {
    const autosave = await import('/src/features/lovea-editor/loveaAutosave.ts');
    const { accountPackageService } = await import('/src/services/accountPackageService.ts');
    const { invitationService } = await import('/src/services/invitationService.ts');
    const draft = autosave.createOrGetDraftFromTemplate('cl-thiep-cuoi-42');
    draft.sourceTemplateId = '00000000-0000-4000-8000-000000000777';
    draft.settings.sharedData!.groomName = 'Successful saved draft';
    accountPackageService.get = async () => ({ status: 'ACTIVE', features: {}, usage: {}, limits: {} } as any);
    let submittedName: string | undefined;
    invitationService.saveDraft = async (_id, payload) => {
      submittedName = payload.groomName;
      return { id: '00000000-0000-4000-8000-000000000888', userId: '00000000-0000-4000-8000-000000000132', templateId: draft.sourceTemplateId, draftRevision: 1, slug: 'test-draft' } as any;
    };
    const outcome = await autosave.syncPageToServer(draft);
    return { submittedName, savedToBackend: outcome.savedToBackend, savedLocally: outcome.savedLocally, syncedRevision: outcome.syncedRevision, localRevision: draft.localRevision };
  });
  expect(result).toMatchObject({ submittedName: 'Successful saved draft', savedToBackend: true, savedLocally: true, syncedRevision: result.localRevision });
});

for (const width of [1440, 390]) {
  test(`editing persists locally and reports a rejected save at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await mockEditor(page);
    await page.goto('/editor-template/cl-thiep-cuoi-42');
    await expect(page.locator('.editor-toolbar')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
    if (width === 390) await page.getByRole('button', { name: 'Nội dung', exact: true }).click();
    await page.locator('#editor-groom-name').fill(testName);
    await expect.poll(async () => page.evaluate(name => Object.keys(localStorage).some(key => key.startsWith('lovea_editor_pages_v2:') && localStorage.getItem(key)?.includes(name)), testName)).toBe(true);
    await expect.poll(async () => page.locator('iframe').evaluateAll((frames, name) => frames.some(frame => frame.contentDocument?.body?.innerText.includes(name)), testName)).toBe(true);
    if (width === 390) await page.locator('dialog:visible .editor-panel-heading button').first().click();
    await page.getByRole('button', { name: 'Lưu nháp', exact: true }).first().click();
    await expect(page.getByText('Bản chỉnh sửa chưa được đồng bộ máy chủ.', { exact: false }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Xem trước', exact: true }).first().click();
    await expect(page.getByRole('button', { name: 'Quay lại chỉnh sửa' })).toBeVisible();
  });
}

for (const width of [1440, 390]) test(`native C44 gift box uses its configured QR in draft preview at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await mockEditor(page);
  const id = '00000000-0000-4000-8000-000000000555';
  const asset = { id, url: `/api/v1/media/${id}/content`, previewUrl: '/favicon.svg', thumbnailUrl: '/favicon.svg', fileName: 'qr.png', sizeBytes: 68, contentType: 'image/png', width: 1, height: 1, usageCount: 0, createdAt: '' };
  await page.route('**/api/v1/media/**', route => route.fulfill({ json: { success: true, data: route.request().url().includes('/resolve') ? [asset] : asset } }));
  await page.goto('/editor-template/cl-thiep-cuoi-44');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  if (width === 390) await page.getByRole('button', { name: 'Nội dung', exact: true }).click();
  await expect(page.getByText('Mã QR mừng cưới · Cô dâu & Chú rể')).toBeVisible();
  const image = await page.evaluate(() => { const canvas = document.createElement('canvas'); canvas.width = 16; canvas.height = 16; canvas.getContext('2d')!.fillRect(0, 0, 16, 16); return canvas.toDataURL('image/png').split(',')[1]; });
  await page.getByRole('region', { name: 'Mã QR chú rể' }).locator('input[type=file]').setInputFiles({ name: 'qr.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') });
  await expect(page.getByAltText('Mã QR chú rể')).toBeVisible();
  await page.getByLabel('Hiển thị hộp quà trên thiệp').check();
  const consent = page.getByLabel('Tôi đã kiểm tra QR và đồng ý hiển thị cho khách.');
  await consent.check();
  await page.locator('#gift-account-bride').fill('123');
  await expect(consent).not.toBeChecked();
  await consent.check();
  if (width === 390) await page.locator('dialog:visible .editor-panel-heading button').first().click();
  await page.getByRole('button', { name: 'Xem trước', exact: true }).first().click();
  await expect(page.locator('.editor-draft-preview-loading')).toBeHidden({ timeout: 15_000 });
  const giftSelector = '.qr-box-component';
  const frames = page.frames();
  await expect.poll(async () => (await Promise.all(frames.map(frame => frame.locator(giftSelector).first().isVisible().catch(() => false)))).some(Boolean)).toBe(true);
  const frame = (await Promise.all(frames.map(async item => ({ frame: item, visible: await item.locator(giftSelector).first().isVisible().catch(() => false) })))).find(item => item.visible)!.frame;
  const dismissWish = page.getByRole('button', { name: 'Ẩn lời chúc nổi' });
  if (await dismissWish.isVisible()) await dismissWish.click();
  const gift = frame.locator(giftSelector).first();
  await gift.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await gift.click({ timeout: 10_000 });
  await expect(frame.getByRole('dialog', { name: 'Hộp quà mừng cưới' })).toBeVisible();
  await expect(frame.getByAltText('Mã QR Chú rể')).toHaveAttribute('src', '/favicon.svg');
});

for (const width of [1440, 390]) test(`C2 keeps its native photo slots without adding a gift box at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-2');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  if (width === 390) await page.getByRole('button', { name: 'Nội dung', exact: true }).click();
  if (width === 390) await page.locator('dialog:visible .editor-panel-heading button').first().click();
  const editorFrame = page.frames().find(frame => frame.url().includes('thiep-cuoi-2'))!;
  await expect(editorFrame.locator('.qr-box-component,[data-cl-gift-card],[data-cl-gift-trigger],#lovea-floating-guest-widgets')).toHaveCount(0);
  await expect(page.getByText('Mã QR mừng cưới · Cô dâu & Chú rể')).toHaveCount(0);
  await page.locator('.editor-portrait-trigger').click();
  await expect(page.locator('.editor-portrait-slots li')).toHaveCount(18);
});

for (const width of [1440, 390]) {
  test(`C42 long names stay clear of portraits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await mockEditor(page);
    await page.goto('/editor-template/cl-thiep-cuoi-42');
    await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
    if (width === 390) await page.getByRole('button', { name: 'Nội dung', exact: true }).click();
    await page.locator('#editor-groom-name').fill('Nguyễn Đức Chiến Công');
    await page.locator('#editor-bride-name').fill('Nguyễn Thị Bảo Ngọc Khanh Phương Anh');
    await expect.poll(async () => page.locator('iframe').evaluateAll(frames => frames.some(f => f.contentDocument?.querySelector('[data-node-id="Z5yYxBQgzB"]')?.textContent?.includes('Khanh Phương Anh')))).toBe(true);
    const geometry = await page.locator('iframe').evaluateAll(frames => {
      const doc = frames.map(f => f.contentDocument).find(d => d?.querySelector('.text-box-component[data-node-id="Z5yYxBQgzB"]'));
      if (!doc) return null;
      const rect = (id: string) => doc.querySelector<HTMLElement>(`[data-node-id="${id}"]`)!.getBoundingClientRect();
      const bride = rect('Z5yYxBQgzB'), bridePhoto = rect('8dGQgvj_tv');
      const groom = rect('PKNdPfREuu'), groomPhoto = rect('pIGGOVGwNO');
      const hero = rect('gGIGEA6OsO');
      return { brideClear: bride.right <= bridePhoto.left, groomClear: groom.left >= groomPhoto.right, heroHeight: hero.height, heroWidth: hero.width };
    });
    expect(geometry?.brideClear).toBe(true);
    expect(geometry?.groomClear).toBe(true);
    expect(geometry!.heroHeight / geometry!.heroWidth).toBeLessThan(0.6);
    if (width === 390) await page.locator('dialog:visible .editor-panel-heading button').first().click();
    await page.getByRole('button', { name: 'Xem trước', exact: true }).first().click();
    await expect.poll(async () => page.locator('iframe').evaluateAll(frames => frames.filter(f => f.contentDocument?.querySelector('.text-box-component[data-node-id="PKNdPfREuu"]')).length)).toBeGreaterThan(1);
    await expect.poll(async () => page.locator('iframe').evaluateAll(frames => {
      const docs = frames.map(f => f.contentDocument).filter(d => d?.querySelector('.text-box-component[data-node-id="PKNdPfREuu"]'));
      const doc = docs.at(-1)!;
      const rect = (id: string) => doc!.querySelector<HTMLElement>(`[data-node-id="${id}"]`)!.getBoundingClientRect();
      return rect('Z5yYxBQgzB').right <= rect('8dGQgvj_tv').left && rect('PKNdPfREuu').left >= rect('pIGGOVGwNO').right;
    }), { timeout: 15_000 }).toBe(true);
  });
}

test('C39 long synchronized names fit their rotated text boxes', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-39');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(async () => page.locator('iframe').evaluateAll(frames => frames.some(frame => {
    const el = frame.contentDocument?.querySelector<HTMLElement>('.text-box-component[data-node-id="4iUUKV2OvO"] [contenteditable]');
    if (!el || !el.textContent?.includes('Nguyen Duc Chien Cong')) return false;
    return el.scrollHeight <= parseFloat(frame.contentWindow!.getComputedStyle(el).fontSize) * 2.7 + 1;
  }))).toBe(true);
  await page.getByRole('button', { name: 'Xem trước', exact: true }).first().click();
  await expect.poll(async () => page.locator('iframe').evaluateAll(frames => {
    const matches = frames.map(frame => ({ frame, el: frame.contentDocument?.querySelector<HTMLElement>('.text-box-component[data-node-id="4iUUKV2OvO"] [contenteditable]') })).filter(item => item.el);
    if (matches.length < 2) return false;
    const { frame, el } = matches[matches.length - 1];
    return !!el?.textContent?.includes('Nguyen Duc Chien Cong') && el.scrollHeight <= parseFloat(frame.contentWindow!.getComputedStyle(el).fontSize) * 2.7 + 1;
  }), { timeout: 15_000 }).toBe(true);
});

for (const width of [1440, 390]) test(`C122 long names remain either side of ampersand at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-122');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  if (width === 390) await page.getByRole('button', { name: 'Nội dung', exact: true }).click();
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  const check = async (preview: boolean) => page.locator('iframe').evaluateAll((frames, isPreview) => {
    const docs = frames.map(frame => frame.contentDocument).filter(doc => doc?.querySelector('.text-box-component[data-node-id="vFlbIwbvQF"]'));
    if (docs.length < (isPreview ? 2 : 1)) return false;
    const doc = docs.at(-1)!;
    const get = (id: string) => doc.querySelector<HTMLElement>(`.text-box-component[data-node-id="${id}"]`);
    const left = get('vFlbIwbvQF'), right = get('QZkDGxi4Jw'), amp = get('AUw74StvTO');
    if (!left?.textContent?.includes('Nguyen Thi Bao') || !right?.textContent?.includes('Nguyen Duc Chien') || !amp) return false;
    // Compare authored positions rather than temporary entrance-animation transforms.
    return left.offsetLeft + left.offsetWidth <= amp.offsetLeft && right.offsetLeft >= amp.offsetLeft + amp.offsetWidth;
  }, preview);
  await expect.poll(() => check(false), { timeout: 15_000 }).toBe(true);
  if (width === 390) await page.locator('dialog:visible .editor-panel-heading button').first().click();
  await page.getByRole('button', { name: 'Xem trước', exact: true }).first().click();
  await expect.poll(() => check(true), { timeout: 15_000 }).toBe(true);
});

test('C43 long names occupy separate columns', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-43');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(() => page.locator('iframe').evaluateAll(frames => frames.some(frame => {
    const doc = frame.contentDocument;
    const left = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="qIIt9TOXTj"]');
    const right = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="a4FcmC9IT0"]');
    return !!left?.textContent?.includes('Nguyen Duc') && !!right?.textContent?.includes('Nguyen Thi') && left.offsetLeft + left.offsetWidth <= right.offsetLeft;
  })), { timeout: 15_000 }).toBe(true);
});

for (const [template, id] of [['60', 'yVBwEU9zaz'], ['69', '9zW6KM0txK'], ['72', 'Y1tswAfxGk'], ['99', 'ql7uwYH98w'], ['114', 'TIXJxWpubS'], ['118', 'XmujO2p3NY']] as const) {
  test(`C${template} combined long names fit in their source box`, async ({ page }) => {
    await mockEditor(page);
    await page.goto(`/editor-template/cl-thiep-cuoi-${template}`);
    await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
    await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
    await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
    await expect.poll(() => page.locator('iframe').evaluateAll((frames, nodeId) => frames.some(frame => {
      const text = frame.contentDocument?.querySelector<HTMLElement>(`.text-box-component[data-node-id="${nodeId}"] [contenteditable]`);
      if (!text?.textContent?.toLowerCase().includes('nguyen duc') || !text.textContent.toLowerCase().includes('nguyen thi')) return false;
      const range = frame.contentDocument!.createRange(); range.selectNodeContents(text);
      return range.getClientRects().length <= 2;
    }), id), { timeout: 15_000 }).toBe(true);
  });
}

test('name fitting ignores oversized whitespace input', async ({ page }) => {
  await page.goto('/dang-nhap');
  const result = await page.evaluate(async () => {
    const { isLongSynchronizedName } = await import('/src/features/lovea-editor/loveaCanvasBridge.ts');
    const names = ['nguyen duc chien cong nguyen hoang minh', 'nguyen thi bao ngoc khanh phuong anh'];
    return { valid: isLongSynchronizedName(`${names[0]} & ${names[1]}`, names), oversized: isLongSynchronizedName(`${names[0]}${' '.repeat(200_000)}${names[1]}`, names) };
  });
  expect(result).toEqual({ valid: true, oversized: false });
});

for (const [template, nameId, photoId] of [['48', 'ZJ2fiWLKI1', '6YknOcioVC'], ['52', '8vY2cUil6y', 'ps27hyXLf9'], ['117', 'wGk0GJqtnt', 'dXaSrjTL32']] as const) {
  test(`C${template} long name stays outside the adjacent photo`, async ({ page }) => {
    await mockEditor(page);
    await page.goto(`/editor-template/cl-thiep-cuoi-${template}`);
    await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
    await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
    await expect.poll(() => page.locator('iframe').evaluateAll((frames, ids) => frames.some(frame => {
      const doc = frame.contentDocument;
      const name = doc?.querySelector<HTMLElement>(`.text-box-component[data-node-id="${ids[0]}"]`);
      const photo = doc?.querySelector<HTMLElement>(`[data-node-id="${ids[1]}"]`);
      return !!name?.textContent?.toLowerCase().includes('nguyen duc chien cong') && !!photo && name.offsetLeft >= 0 && name.offsetLeft + name.offsetWidth <= photo.offsetLeft;
    }), [nameId, photoId]), { timeout: 15_000 }).toBe(true);
  });
}

test('C23 combined names remain above the photo', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-23');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(() => page.locator('iframe').evaluateAll(frames => frames.some(frame => {
    const doc = frame.contentDocument;
    const name = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="FuZOaq8kuY"]');
    const photo = doc?.querySelector<HTMLElement>('[data-node-id="CZrJ_P7T-R"]');
    return !!name?.textContent?.includes('Nguyen Duc') && !!name.textContent.includes('Nguyen Thi') && !!photo && name.offsetTop + name.offsetHeight <= photo.offsetTop;
  })), { timeout: 15_000 }).toBe(true);
});

test('C55 keeps long names above the calendar and restores its position', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-55');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  const geometry = () => page.locator('iframe').evaluateAll(frames => {
    const doc = frames.map(frame => frame.contentDocument).find(value => value?.querySelector('[data-node-id="4uFnBy_I7S"]'));
    const name = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="27m6dHNm-_"]');
    const calendar = doc?.querySelector<HTMLElement>('[data-node-id="4uFnBy_I7S"][style*="position"]');
    return name && calendar ? { text: name.textContent || '', bottom: name.offsetTop + name.offsetHeight, top: calendar.offsetTop } : null;
  });
  await expect.poll(async () => !!await geometry()).toBe(true);
  const original = await geometry();
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(async () => { const value = await geometry(); return !!value?.text.includes('Nguyen Thi Bao') && value.bottom <= value.top && value.top > original!.top; }, { timeout: 15_000 }).toBe(true);
  await page.locator('#editor-groom-name').fill('Minh');
  await page.locator('#editor-bride-name').fill('Lan');
  await expect.poll(async () => (await geometry())?.top, { timeout: 15_000 }).toBe(original!.top);
});

test('C101 long names remain between the floral decorations', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-101');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(() => page.locator('iframe').evaluateAll(frames => frames.some(frame => {
    const doc = frame.contentDocument;
    const groom = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="XDTQBNkalD"]');
    const bride = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="jYfOdrlVWk"]');
    return !!groom?.textContent?.toLowerCase().includes('nguyen duc') && !!bride?.textContent?.toLowerCase().includes('nguyen thi') && groom.offsetLeft >= 65 && bride.offsetLeft >= 65 && groom.offsetLeft + groom.offsetWidth <= 435 && bride.offsetLeft + bride.offsetWidth <= 435;
  })), { timeout: 15_000 }).toBe(true);
});

test('C61 combined name fits between the flowers and story heading', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-61');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(() => page.locator('iframe').evaluateAll(frames => frames.some(frame => {
    const doc = frame.contentDocument;
    const name = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="fHygYzN2B6"]');
    const flower = doc?.querySelector<HTMLElement>('[data-node-id="xYo39j6aik"]');
    const heading = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="bUxHXKlpKe"]');
    return !!name?.textContent?.includes('Nguyen Duc') && !!name.textContent.includes('Nguyen Thi') && !!flower && !!heading && name.offsetTop >= flower.offsetTop + flower.offsetHeight && name.offsetTop + name.offsetHeight <= heading.offsetTop;
  })), { timeout: 15_000 }).toBe(true);
});

for (const [template, nameId, otherId, relation] of [['46', 'Mfku3HbDcr', 'bAnNW2uNLr', 'left'], ['50', 'xCRtByonvb', 'Zf1k830Cht', 'height'], ['62', 'ajyg5_dnWC', '45gEYJf1Cs', 'qr']] as const) {
  test(`C${template} long name fits the reserved space`, async ({ page }) => {
    await mockEditor(page);
    await page.goto(`/editor-template/cl-thiep-cuoi-${template}`);
    await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
    await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
    await expect.poll(() => page.locator('iframe').evaluateAll((frames, params) => frames.some(frame => {
      const doc = frame.contentDocument;
      const name = doc?.querySelector<HTMLElement>(`.text-box-component[data-node-id="${params[0]}"]`);
      if (!name?.textContent?.includes('Nguyen Duc Chien Cong')) return false;
      if (params[2] === 'height') return parseFloat(frame.contentWindow!.getComputedStyle(name.querySelector('[contenteditable]')!).fontSize) <= 36;
      if (params[2] === 'qr') return name.offsetLeft >= 135 && name.offsetWidth <= 168;
      const other = doc?.querySelector<HTMLElement>(`[data-node-id="${params[1]}"]`);
      return !!other && name.offsetLeft + name.offsetWidth <= other.offsetLeft;
    }), [nameId, otherId, relation]), { timeout: 15_000 }).toBe(true);
  });
}

for (const [template, nameId, field, expectedLeft, expectedWidth] of [['85', 'cge1zZ_xLd', 'groom', 86, 410], ['63', 'WhHb_jgS9G', 'bride', 160, 140], ['123', 'B7QU-HwZut', 'both', 135, 185]] as const) {
  test(`C${template} long names use the clear area`, async ({ page }) => {
    await mockEditor(page);
    await page.goto(`/editor-template/cl-thiep-cuoi-${template}`);
    await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
    if (field !== 'bride') await page.locator('#editor-groom-name').fill('Nguyen Duc Chien Cong Nguyen Hoang Minh');
    if (field !== 'groom') await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
    await expect.poll(() => page.locator('iframe').evaluateAll((frames, args) => frames.some(frame => {
      const name = frame.contentDocument?.querySelector<HTMLElement>(`.text-box-component[data-node-id="${args[0]}"]`);
      return !!name?.textContent?.includes('Nguyen') && name.offsetLeft === args[1] && name.offsetWidth === args[2];
    }), [nameId, expectedLeft, expectedWidth] as const), { timeout: 15_000 }).toBe(true);
  });
}

test('C59 long bride name remains above the photo', async ({ page }) => {
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-59');
  await expect(page.locator('.editor-load-state')).toBeHidden({ timeout: 30_000 });
  await page.locator('#editor-bride-name').fill('Nguyen Thi Bao Ngoc Khanh Phuong Anh');
  await expect.poll(() => page.locator('iframe').evaluateAll(frames => frames.some(frame => {
    const doc = frame.contentDocument;
    const name = doc?.querySelector<HTMLElement>('.text-box-component[data-node-id="FB9fusYAlw"]');
    const photo = doc?.querySelector<HTMLElement>('[data-node-id="nkPbH1xGJv"]');
    return !!name?.textContent?.includes('Nguyen Thi Bao') && !!photo && name.offsetTop + name.offsetHeight <= photo.offsetTop;
  })), { timeout: 15_000 }).toBe(true);
});

for (const [slug, stale] of [
  ['cl-thiep-cuoi-42', /2025\s*\/\s*Dec|TRỐNG ĐỒNG PALACE/i],
  ['cl-thiep-cuoi-44', /25[./]12[./]2026/],
  ['cl-thiep-cuoi-47', /(?:19|20)\s*\.\s*12\s*\.\s*2026|NHÀ HÀNG SEN VÀNG/i],
  ['cl-thiep-cuoi-53', /28\.01\.2026|NHÀ HÀNG SEN VÀNG/i],
  ['cl-thiep-cuoi-2', /Trung tâm tiệc cưới Lovea/i],
  ['cl-thiep-cuoi-5', /Tại trung tâm tiệc cưới Lovea/i],
] as const) {
  test(`${slug} keeps wedding date and venue after reloading the draft`, async ({ page }) => {
    test.setTimeout(60_000);
    await mockEditor(page);
    await page.goto('/editor-template/' + slug);
    await page.waitForURL('**/editor/*');
    await expect(page.locator('.editor-load-state')).toBeHidden();
    const calendar = page.getByRole('button', { name: 'Lịch & sự kiện', exact: true });
    await calendar.click();
    await page.locator('#editor-venue-name').fill('Sảnh Sen QA');
    await page.locator('#editor-wedding-date').fill('2028-08-19');
    await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some(key =>
      key.startsWith('lovea_editor_pages_v2:') && localStorage[key].includes('2028-08-19')
        && localStorage[key].includes('Sảnh Sen QA')))).toBe(true);
    await page.reload();
    await calendar.click();
    await expect(page.locator('#editor-wedding-date')).toHaveValue('2028-08-19');
    await expect(page.locator('#editor-venue-name')).toHaveValue('Sảnh Sen QA');
    await page.getByRole('button', { name: 'Xem trước', exact: true }).first().click();
    const body = page.frameLocator('.editor-draft-preview iframe').first().locator('body');
    await expect(body).toContainText('2028', { timeout: 15_000, useInnerText: true });
    await expect(body).toContainText(/Sảnh Sen QA/i, { useInnerText: true });
    await expect(body).not.toContainText(stale, { useInnerText: true });
  });
}

for (const width of [1440, 390]) test(`C44 scrolls to the bride QR form at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 740 });
  await mockEditor(page);
  await page.goto('/editor-template/cl-thiep-cuoi-44');
  await expect(page.locator('.editor-toolbar')).toBeVisible();
  if (width === 390) await page.getByRole('button', { name: 'Nội dung', exact: true }).click();
  const bride = page.getByRole('region', { name: 'Mã QR cô dâu' });
  const generate = bride.getByRole('button', { name: 'Tạo mã QR' });
  await page.locator('#gift-bank-groom').hover();
  await page.mouse.wheel(0, 500);
  await expect(generate).toBeInViewport({ ratio: 0.9 });
  await generate.click();
  await expect(page.getByRole('alert').filter({ hasText: 'Chọn ngân hàng' })).toBeVisible();
});

for (const width of [1440, 390]) test(`saving while a photo uploads waits for the new image at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await mockEditor(page);
  const id = '00000000-0000-4000-8000-000000000555';
  const url = '/api/v1/media/' + id + '/content';
  const image = Buffer.from(await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    canvas.getContext('2d')!.fillRect(0, 0, 32, 32);
    return canvas.toDataURL().split(',')[1];
  }), 'base64');
  let release!: () => void;
  const upload = new Promise<void>(resolve => { release = resolve; });
  const drafts: string[] = [];
  await page.route('**/api/v1/media/upload', async route => {
    await upload;
    await route.fulfill({ json: { success: true, data: {
      id, url, previewUrl: url, thumbnailUrl: url, contentType: 'image/png',
    } } });
  });
  await page.route('**' + url, route => route.fulfill({ body: image, contentType: 'image/png' }));
  await page.route('**/api/v1/invitations/drafts', async route => {
    drafts.push(route.request().postDataJSON().editorData);
    await route.fulfill({ status: 503, json: { success: false, message: 'QA' } });
  });
  await page.goto('/editor-template/cl-thiep-cuoi-42');
  const photos = width === 390 ? page.locator('[data-mobile-tool="photos"]') : page.getByRole('button', { name: 'Ảnh', exact: true });
  await photos.first().click();
  const started = page.waitForRequest('**/api/v1/media/upload');
  await page.locator('input[aria-label^="Đổi ảnh:"]').first().setInputFiles({ name: 'qa.png', mimeType: 'image/png', buffer: image });
  await started;
  if (width === 390) await page.locator('#editor-library-panel .editor-panel-heading button').first().click();
  try {
    await page.getByRole('button', { name: 'Lưu nháp', exact: true }).first().click();
    await expect(page.getByText(/Thiệp sẽ được lưu khi ảnh tải xong/)).toBeVisible();
    expect(drafts).toHaveLength(0);
  } finally {
    release();
  }
  await expect.poll(() => drafts.length).toBe(1);
  expect(drafts[0]).toContain(url);
});
