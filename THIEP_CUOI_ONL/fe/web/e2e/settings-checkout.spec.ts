import { test, expect } from '@playwright/test';

for (const width of [1440,390]) test('Maintenance and manual settlement at ' + width, async ({page}) => {
  const id = '00000000-0000-4000-8000-000000000132';
  await page.setViewportSize({width,height:844});
  await page.addInitScript(uid => localStorage.setItem('tc_auth_token','qa.'+btoa(JSON.stringify({sub:uid}))+'.test'),id);
  let attempts = 0;
  await page.route('https://qr.example.invalid/**',route=>{
    attempts++;
    return route.abort();
  });
  await page.route('**/api/**',route=>{
    const path = new URL(route.request().url()).pathname;
    const ok = (data: unknown) => route.fulfill({json:{success:true,data}});
    if(path.endsWith('/auth/me')) return ok({id,email:'qa@example.invalid',fullName:'QA',role:'USER',planTier:'FREE'});
    if(path.endsWith('/platform/config')) return ok({brandName:'QA',maintenanceMode:true,refundWindowDays:20});
    if(path.endsWith('/orders/'+id)) return ok({id,paymentStatus:'PENDING',planCode:'BASIC',amountVnd:149000,manualReview:true,refundWindowDays:14,transferContent:'QA123',bankName:'QA',accountNumber:'1234500011',accountHolder:'QA TEST',vietQrUrl:'https://qr.example.invalid/image.png'});
    if(path.endsWith('/admin-catalog')) return route.continue();
    return ok([]);
  });
  await page.goto('/mau-thiep');
  const banner = page.getByText(/Tạo thiệp mới đang bảo trì/);
  await expect(banner).toBeVisible();
  expect((await banner.boundingBox())!.y).toBeGreaterThan(100);
  await page.goto('/thanh-toan?order='+id);
  await expect(page.getByText(/hoàn tiền là 14 ngày/)).toBeVisible();
  await expect(page.getByText(/Lovea sẽ kiểm tra chứng từ/)).toBeVisible();
  await page.getByRole('button',{name:'Tải lại mã QR'}).click();
  await expect.poll(()=>attempts).toBeGreaterThan(1);
  await expect(page.getByText('1234500011',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
