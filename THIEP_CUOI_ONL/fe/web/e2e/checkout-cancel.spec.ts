import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) test('Cancel checkout at ' + width, async ({ page }, info) => {
  const id = '00000000-0000-4000-8000-000000000132';
  await page.setViewportSize({width, height: 844});
  await page.addInitScript(uid => localStorage.setItem('tc_auth_token','qa.'+btoa(JSON.stringify({sub:uid}))+'.test'),id);
  let reads = 0, cancels = 0;
  let status = 'PENDING';
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    const ok = (data: unknown) => route.fulfill({json:{success:true,data}});
    if (path.endsWith('/auth/me')) return ok({id,email:'qa@example.invalid',fullName:'QA',role:'USER',planTier:'FREE'});
    if (path.endsWith('/platform/config')) return ok({brandName:'QA',maintenanceMode:false});
    const order = () => ok({id,paymentStatus:status,planCode:'BASIC',amountVnd:149000,transferContent:'TEST1234',
      bankName:'QA',accountNumber:'1234500011',accountHolder:'QA TEST',vietQrUrl:'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E'});
    if (path.endsWith('/orders/'+id)) { reads++; return order(); }
    if (path.endsWith('/orders/'+id+'/cancel')) {
      expect(route.request().method()).toBe('POST');
      cancels++;
      if (cancels === 1) return route.fulfill({status:409,json:{success:false,message:'Conflict'}});
      status = 'CANCELLED';
      return order();
    }
    return ok([]);
  });
  await page.clock.install();
  await page.goto('/thanh-toan?order='+id);
  const cancel = page.getByRole('button',{name:'Hủy thanh toán'});
  const confirm = page.getByRole('button',{name:'Xác nhận hủy'});
  await cancel.click();
  await expect(page.getByRole('button',{name:'Giữ đơn'})).toBeFocused();
  await page.screenshot({path:info.outputPath('dialog.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(cancel).toBeFocused();
  expect(cancels).toBe(0);
  await cancel.click();
  await confirm.click();
  await expect(page.getByText(/Chưa hủy được đơn/)).toBeVisible();
  await cancel.click();
  await confirm.click();
  const again = page.getByRole('link',{name:'Tạo đơn mới'});
  await expect(again).toHaveAttribute('href','/bang-gia');
  await expect(page.locator('.billing-payment-qr')).toHaveCount(0);
  await expect(cancel).toHaveCount(0);
  const count = reads;
  await page.clock.fastForward(16000);
  expect(reads).toBe(count);
  expect(cancels).toBe(2);
  status = 'PENDING';
  await page.reload();
  await cancel.click();
  await page.route('**/orders/'+id+'/cancel', route => {
    status = 'PAID';
    return route.fulfill({status:409,json:{success:false,message:'Already paid'}});
  });
  await confirm.click();
  await expect(page.getByText(/Thanh toán đã được xác minh/)).toBeVisible();
  await expect(cancel).toHaveCount(0);
});
