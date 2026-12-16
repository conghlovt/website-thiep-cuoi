import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) test('Dashboard services at ' + width, async ({page}) => {
  const id = '00000000-0000-4000-8000-000000000138';
  await page.setViewportSize({width, height:844});
  await page.addInitScript(uid => localStorage.setItem('tc_auth_token','qa.'+btoa(JSON.stringify({sub:uid}))+'.test'),id);
  const registrations: {program:string; status:string; contact:string}[] = [];
  let unavailable = true;
  await page.route('**/api/**',route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const ok = (data:unknown) => route.fulfill({json:{success:true,data}});
    if (path.endsWith('/platform/config')) return ok({supportPhone:'0378143932',zaloOaUrl:'https://zalo.me/0865348601',supportEmail:'conghlovt2k5@gmail.com'});
    if (path.endsWith('/auth/me')) return ok({id,fullName:'QA',email:'qa@example.invalid',role:'USER',planTier:'FREE'});
    if (path.endsWith('/account/partners')) {
      if (unavailable) return route.fulfill({status:503,json:{success:false}});
      if (request.method()==='POST') {
        const {program,contact,consent} = request.postDataJSON();
        expect(consent).toBe(true);
        registrations.push({program,contact,status:'PENDING'});
        return ok({status:'PENDING'});
      }
      return ok(registrations);
    }
    return ok([]);
  });
  await page.goto('/dashboard/partners');
  const contact = page.locator('section').filter({has: page.getByRole('heading',{name:'Liên hệ hợp tác'})}).last();
  await expect(contact.getByRole('link',{name:'Gọi 0378143932'})).toHaveAttribute('href','tel:+84378143932');
  await expect(contact.getByRole('link',{name:'Zalo 0865348601'})).toHaveAttribute('href','https://zalo.me/0865348601');
  await expect(contact.getByRole('link',{name:'conghlovt2k5@gmail.com'})).toHaveAttribute('href','mailto:conghlovt2k5@gmail.com');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(page.getByText(/Chưa tải được hồ sơ đối tác/)).toBeVisible();
  unavailable = false;
  await page.getByRole('button',{name:'Tải lại',exact:true}).click();
  for (const name of ['Studio cưới','Tiếp thị liên kết']) {
    await page.getByRole('button',{name:'Đăng ký '+name}).click();
    await page.locator('[name=message]').fill('Đăng ký thử');
    await page.locator('[name=consent]').check();
    await page.getByRole('button',{name:'Gửi đăng ký'}).click();
    await expect(page.getByText('Chờ xét duyệt',{exact:true})).toHaveCount(name==='Studio cưới'?1:2);
  }
  expect(registrations.map(item=>item.program)).toEqual(['STUDIO','AFFILIATE']);
  await page.reload();
  await expect(page.getByText('Chờ xét duyệt',{exact:true})).toHaveCount(2);
  if (width===390) await page.getByRole('button',{name:'Thêm',exact:true}).click();
  await page.getByRole('link',{name:'Mua thêm lượt xem'}).click();
  await expect(page.getByRole('link',{name:'Xem bảng giá và chọn gói'})).toHaveAttribute('href','/bang-gia');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
