import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/auth/oauth/providers', route => route.fulfill({ json: { success: true, data: [] } }));
});

test('invalid login shows the server error without navigating', async ({ page }) => {
  let submitted: unknown;
  await page.route('**/api/v1/auth/login', route => {
    submitted = route.request().postDataJSON();
    return route.fulfill({ status: 400, json: { success: false, message: 'Email hoặc mật khẩu không chính xác' } });
  });
  await page.goto('/dang-nhap');
  await page.getByLabel('Email', { exact: true }).fill('audit@example.test');
  await page.locator('#lovea-password').fill('wrong-password');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Email hoặc mật khẩu không chính xác');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  expect(submitted).toEqual({ email: 'audit@example.test', password: 'wrong-password' });
});

test('registration requires consent and reports an existing email', async ({ page }) => {
  let count = 0;
  await page.route('**/api/v1/auth/register', route => {
    count += 1;
    return route.fulfill({ status: 400, json: { success: false, message: 'Email này đã được đăng ký' } });
  });
  await page.goto('/dang-ky');
  await page.getByLabel('Họ và tên').fill('Nguyen Test');
  await page.getByLabel('Email', { exact: true }).fill('audit@example.test');
  await page.locator('#lovea-password').fill('safe-test-password');
  await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  expect(count).toBe(0);
  await page.locator('input[name="agreement"]').check();
  await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Email này đã được đăng ký');
  await expect(page).toHaveURL(/\/dang-ky$/);
  expect(count).toBe(1);
});

test('registration sends its optional phone number using the API field name', async ({ page }) => {
  let submitted: Record<string, unknown> | undefined;
  await page.route('**/api/v1/auth/register', route => {
    submitted = route.request().postDataJSON();
    return route.fulfill({ status: 400, json: { success: false, message: 'Test response' } });
  });
  await page.goto('/dang-ky');
  await page.evaluate(async () => {
    const { authService } = await import('/src/services/authService.ts');
    try { await authService.register('audit@example.test', 'safe-test-password', 'Nguyen Test', '0901234567'); } catch { /* inspect the request */ }
  });
  expect(submitted?.phoneNumber).toBe('0901234567');
});

for (const mode of ['login', 'register'] as const) {
  test(`${mode} accepts a complete response and opens the dashboard`, async ({ page }) => {
    const user = { id: '00000000-0000-4000-8000-000000000001', email: 'audit@example.test', fullName: 'Nguyen Test', role: 'USER', planTier: 'FREE' };
    await page.route(`**/api/v1/auth/${mode}`, route => route.fulfill({ json: { success: true, data: { token: 'test-token', user } } }));
    await page.route('**/api/v1/auth/me', route => route.fulfill({ json: { success: true, data: user } }));
    await page.goto(mode === 'login' ? '/dang-nhap' : '/dang-ky');
    if (mode === 'register') {
      await page.getByLabel('Họ và tên').fill('Nguyen Test');
      await page.locator('input[name="agreement"]').check();
    }
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.locator('#lovea-password').fill('safe-test-password');
    await page.getByRole('button', { name: mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    expect(await page.evaluate(() => localStorage.getItem('tc_auth_token'))).toBe('test-token');
  });

  test(`${mode} rejects an incomplete success response without storing a token`, async ({ page }) => {
    await page.route(`**/api/v1/auth/${mode}`, route => route.fulfill({ json: { success: true, data: { token: 'incomplete-response-token' } } }));
    await page.goto(mode === 'login' ? '/dang-nhap' : '/dang-ky');
    if (mode === 'register') {
      await page.getByLabel('Họ và tên').fill('Nguyen Test');
      await page.locator('input[name="agreement"]').check();
    }
    await page.getByLabel('Email', { exact: true }).fill('audit@example.test');
    await page.locator('#lovea-password').fill('safe-test-password');
    await page.getByRole('button', { name: mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Chưa nhận được xác nhận');
    expect(await page.evaluate(() => localStorage.getItem('tc_auth_token'))).toBeNull();
  });
}
