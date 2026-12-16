import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) test(`template detail preview opens its gift QR dialog at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/mau-thiep');
  const card = page.locator('[data-template-id="cl-thiep-cuoi-44"]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.click();
  const dialog = page.locator('.lovea-template-info-modal');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.card-live-detail')).toHaveAttribute('data-ready', 'true');
  const handle = await dialog.locator('.card-live-detail iframe').elementHandle();
  const iframe = await handle?.contentFrame();
  expect(iframe).not.toBeNull();
  await expect(dialog.getByRole('button', { name: 'Quà mừng' })).toHaveCount(0);
  const giftBox = iframe!.locator('.qr-box-component').first();
  await expect(giftBox).toHaveCount(1);
  await giftBox.evaluate(element => (element as HTMLElement).click());
  await expect(iframe!.locator('[data-cl-gift-modal]')).toBeVisible();
  await expect(iframe!.locator('[data-cl-gift-modal]')).toContainText('chưa được cấu hình mã QR');
  await page.screenshot({ path: `test-results/gift-detail-${width}.png` });
});

test('template demo opens QR through its native gift box', async ({ page }) => {
  await page.goto('/template/thiep-cuoi-44/preview');
  const preview = page.locator('[data-lovea-feed-preview]');
  await expect(preview.getByRole('button', { name: 'Quà mừng' })).toHaveCount(0);
  const handle = await preview.locator('iframe[data-lovea-feed-preview-frame]').elementHandle();
  const frame = await handle?.contentFrame();
  expect(frame).not.toBeNull();
  const nativeGift = frame!.locator('.qr-box-component').first();
  await expect(nativeGift).toHaveCount(1, { timeout: 30_000 });
  await nativeGift.evaluate(element => (element as HTMLElement).click());
  await expect(frame!.locator('[data-cl-gift-modal]')).toBeVisible();
  await expect(frame!.locator('[data-cl-gift-modal]')).toContainText('chưa được cấu hình mã QR');
});

test('template without a gift box does not get a synthetic gift action', async ({ page }) => {
  await page.goto('/template/thiep-cuoi-2/preview');
  const preview = page.locator('[data-lovea-feed-preview]');
  await expect(preview).toBeVisible({ timeout: 30_000 });
  await expect(preview.getByRole('button', { name: 'Quà mừng' })).toHaveCount(0);
  const handle = await preview.locator('iframe[data-lovea-feed-preview-frame]').elementHandle();
  const frame = await handle?.contentFrame();
  expect(frame).not.toBeNull();
  await expect(frame!.locator('.qr-box-component,[data-cl-gift-card],[data-cl-gift-trigger],#lovea-floating-guest-widgets')).toHaveCount(0, { timeout: 30_000 });
});

for (const width of [1440, 390]) test(`published invitation gift opens the configured QR at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  const invitationId = '00000000-0000-4000-8000-000000000771';
  const mediaId = '00000000-0000-4000-8000-000000000772';
  const settings = {
    pageName: 'Thiệp cưới kiểm thử', customSlug: 'gift-live', status: 'published',
    audioKey: 'template-default', audioTitle: 'Theo mẫu gốc', audioUrl: '', autoScroll: false,
    showBottomToolbar: true, openingEffect: 'direct', snowflakeEffect: 'none',
    guestGreetingPlaceholder: 'Bạn và Người thương', venueAddress: '', mapUrl: '',
    qrBankAccounts: [{ id: 'groom', role: 'groom', bankName: '', accountNumber: '', accountHolder: '', qrImageUrl: `/api/v1/media/${mediaId}/content` }],
    giftEnabled: true, giftConfirmed: true, giftConfigVersion: 1,
    sharedData: { groomName: 'Chú rể', brideName: 'Cô dâu', weddingDate: '2026-12-20', ceremonyTime: '10:00', receptionTime: '11:00', venueName: '', venueAddress: '', mapUrl: '', events: [] },
  };
  const editorData = JSON.stringify({ engine: 'LOVEA_CANVAS_V1', schemaVersion: 1, pageId: 'gift-live-page', revision: 2, sourceTemplateId: 'cl-thiep-cuoi-44', templateCode: 'C44', designState: {}, settings });
  await page.route('**/api/v1/invitations/public/gift-live', route => route.fulfill({ json: { success: true, data: {
    id: invitationId, templateId: '00000000-0000-4000-8000-000000000044', slug: 'gift-live',
    groomName: 'Chú rể', brideName: 'Cô dâu', weddingDate: '2026-12-20T10:00:00', venueName: '', venueAddress: '',
    invitationMessage: '', primaryColor: '#790c24', secondaryColor: '#fff8ef', isPublished: true, allowSearchIndex: false,
    viewCount: 0, editorData, updatedAt: '2026-12-14T00:00:00Z', draftRevision: 2, publishedRevision: 2,
  } } }));
  await page.route('**/api/v1/media/**', route => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path d="M0 0h2v2H0z"/></svg>' }));
  await page.goto('/thiep/gift-live');
  const handle = await page.locator('.invitation-reading-frame iframe').elementHandle();
  const frame = await handle?.contentFrame();
  expect(frame).not.toBeNull();
  const gift = frame!.locator('.qr-box-component').first();
  await expect(gift).toBeVisible({ timeout: 30_000 });
  await gift.click();
  await expect(frame!.locator('[data-cl-gift-modal]')).toBeVisible();
  await expect(frame!.locator('[data-cl-gift-modal] img[alt="Mã QR Chú rể"]')).toBeVisible();
});

test('published C2 without a native gift box does not synthesize one', async ({ page }) => {
  const invitationId = '00000000-0000-4000-8000-000000000781';
  const mediaId = '00000000-0000-4000-8000-000000000782';
  const settings = {
    pageName: 'Thiệp C2', customSlug: 'giftless-live', status: 'published',
    audioKey: 'template-default', audioTitle: 'Theo mẫu gốc', audioUrl: '', autoScroll: false,
    showBottomToolbar: true, openingEffect: 'direct', snowflakeEffect: 'none',
    guestGreetingPlaceholder: 'Bạn và Người thương', venueAddress: '', mapUrl: '',
    qrBankAccounts: [{ id: 'groom', role: 'groom', bankName: '', accountNumber: '', accountHolder: '', qrImageUrl: `/api/v1/media/${mediaId}/content` }],
    giftEnabled: true, giftConfirmed: true, giftConfigVersion: 1,
    sharedData: { groomName: 'Chú rể', brideName: 'Cô dâu', weddingDate: '2026-12-20', ceremonyTime: '10:00', receptionTime: '11:00', venueName: '', venueAddress: '', mapUrl: '', events: [] },
  };
  const editorData = JSON.stringify({ engine: 'LOVEA_CANVAS_V1', schemaVersion: 1, pageId: 'giftless-page', revision: 2, sourceTemplateId: 'cl-thiep-cuoi-2', templateCode: 'C2', designState: {}, settings });
  await page.route('**/api/v1/invitations/public/giftless-live', route => route.fulfill({ json: { success: true, data: {
    id: invitationId, templateId: '00000000-0000-4000-8000-000000000002', slug: 'giftless-live',
    groomName: 'Chú rể', brideName: 'Cô dâu', weddingDate: '2026-12-20T10:00:00', venueName: '', venueAddress: '',
    invitationMessage: '', primaryColor: '#790c24', secondaryColor: '#fff8ef', isPublished: true, allowSearchIndex: false,
    viewCount: 0, editorData, updatedAt: '2026-12-14T00:00:00Z', draftRevision: 2, publishedRevision: 2,
  } } }));
  await page.route('**/api/v1/media/**', route => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path d="M0 0h2v2H0z"/></svg>' }));
  await page.goto('/thiep/giftless-live');
  const handle = await page.locator('.invitation-reading-frame iframe').elementHandle();
  const frame = await handle?.contentFrame();
  expect(frame).not.toBeNull();
  await expect(frame!.locator('#lovea-floating-guest-widgets,.qr-box-component,[data-cl-gift-card]')).toHaveCount(0, { timeout: 30_000 });
  await expect(frame!.locator('[data-cl-gift-modal]')).toHaveCount(0);
});
