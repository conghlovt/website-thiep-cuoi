import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) test('Live contact updates at ' + width, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.clock.install();
  let failed = false;
  let config = { supportPhone: '0380000456', supportEmail: 'before@example.invalid', zaloOaUrl: 'https://zalo.me/0880000444' };
  await page.route('**/api/v1/platform/config', route => failed
    ? route.fulfill({ status: 503, json: { success: false } })
    : route.fulfill({ json: { success: true, data: config } }));
  await page.goto('/phap-ly?tab=contact');
  const phone = page.locator('a[href^="tel:"]');
  await expect(phone).toHaveCount(2);
  await expect(phone.first()).toHaveAttribute('href', 'tel:+84380000456');
  failed = true;
  const error = page.waitForResponse(res => res.status() === 503 && res.url().endsWith('/platform/config'));
  await page.clock.fastForward(30000);
  await error;
  await expect(phone).toHaveCount(2);
  failed = false;
  config = { supportPhone: '0390000123', supportEmail: 'after@example.invalid', zaloOaUrl: 'https://zalo.me/0880000333' };
  await page.clock.fastForward(30000);
  for (const href of ['tel:+84390000123', 'mailto:after@example.invalid', config.zaloOaUrl]) {
    await expect(page.locator('a[href="' + href + '"]')).toHaveCount(2);
  }
  config = { supportPhone: '', supportEmail: '', zaloOaUrl: '' };
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('a[href^="tel:"],a[href^="mailto:"],a[href^="https://zalo.me/"]')).toHaveCount(0);
});
