import { expect, test, type Page } from '@playwright/test';

const id = '00000000-0000-4000-8000-000000000132';
const guest = (n: number) => ({
  id: String(n), invitationId: id, guestName: 'Khách QA ' + n,
  salutation: 'Bạn', isSent: false, inviteToken: null, openCount: 0,
});

async function setup(page: Page, width: number) {
  await page.setViewportSize({width, height: 844});
  await page.addInitScript(uid => {
    localStorage.setItem('tc_auth_token','qa.' + btoa(JSON.stringify({sub:uid})) + '.test');
  },id);
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    const ok = (data: unknown) => route.fulfill({json:{success:true,data}});
    if (path.endsWith('/auth/me')) return ok({id,fullName:'QA',email:'qa@example.invalid',role:'USER',planTier:'VIP'});
    if (path.endsWith('/account/package')) return ok({
      planCode:'VIP',name:'VIP',status:'ACTIVE',usage:{invitations:1,maxInvitations:3,remainingInvitations:2},
      limits:{maxGuests:1000},features:{'guest.export.excel':true,'invitation.customization.advanced':true},
    });
    if (path.endsWith('/my-invitations')) return ok([{
      id,userId:id,slug:'qa-party',templateId:'cl-thiep-cuoi-42',groomName:'Minh',brideName:'An',
      status:'PUBLISHED',isPublished:true,viewCount:0,createdAt:'2026-10-10',updatedAt:'2026-12-10',weddingDate:'2028-08-19',
    }]);
    if (path.endsWith('/admin-catalog')) return route.continue();
    return ok([]);
  });
}

for (const width of [1440,390]) {
  test('Order retry, polling and expiry at '+width, async ({page})=>{
    await setup(page,width);
    await page.clock.install();
    let calls = 0;
    let offline = true;
    let status = 'PENDING';
    const expiresAt = await page.evaluate(()=>new Date(Date.now()+60000).toISOString());
    await page.route('**/orders/'+id,route=>{
      calls++;
      if (offline) return route.fulfill({status:503,json:{success:false,message:'QA retry'}});
      return route.fulfill({json:{success:true,data:{
        id,expiresAt,planCode:'BASIC',amountVnd:149000,paymentStatus:status,vietQrUrl:'/favicon.svg',transferContent:'QA123',
      }}});
    });
    await page.goto('/thanh-toan?order='+id);
    const retry = page.locator('.billing-checkout').getByRole('button',{name:'Thử lại'});
    await expect(retry).toBeVisible({timeout:15000});
    offline = false;
    await retry.click();
    const qr = page.locator('.billing-payment-qr');
    await expect(qr).toBeVisible();
    const before = calls;
    await page.clock.fastForward(5500);
    await expect.poll(()=>calls).toBeGreaterThan(before);
    await page.clock.fastForward(61000);
    await expect(qr).toHaveCount(0);
    status='PAID';
    await page.getByRole('button',{name:'Kiểm tra thanh toán'}).click();
    await expect(page.getByText(/Thanh toán đã được xác minh/)).toBeVisible();
    await page.waitForLoadState('networkidle');
    const after = calls;
    await page.clock.fastForward(30000);
    await expect(page.getByText(/Thanh toán đã được xác minh/)).toBeVisible();
    expect(calls).toBe(after);
  });

  test('Guest list retry, pagination and Excel export at '+width, async ({page})=>{
    await setup(page,width);
    let offline=true;
    const exported:number[]=[];
    await page.route('**/guests/**',route=>{
      const url=new URL(route.request().url());
      if (offline) return route.fulfill({status:503,json:{success:false}});
      const index=Number(url.searchParams.get('page'));
      const exporting=url.pathname.endsWith('/export/page');
      if (exporting) exported.push(index);
      const size=exporting?500:100;
      const total=501;
      const items=Array.from({length:Math.min(size,total-index*size)},(_,i)=>guest(index*size+i+1));
      return route.fulfill({json:{success:true,data:{items,total,page:index,size}}});
    });
    await page.goto('/dashboard/invitations/account%3A'+id+'?tab=guests');
    const panel=page.locator('.editor-guests-panel');
    await expect(panel.getByText(/Chưa tải được khách mời/)).toBeVisible({timeout:15000});
    offline=false;
    await panel.getByRole('button',{name:'Tải lại'}).click();
    await expect(panel.getByText('Bạn Khách QA 1',{exact:true}).first()).toBeVisible();
    await panel.getByRole('button',{name:'Trang sau'}).click();
    await expect(panel.getByText('Bạn Khách QA 101',{exact:true}).first()).toBeVisible();
    await panel.getByRole('button',{name:'Trang trước'}).click();
    await expect(panel.getByText('Bạn Khách QA 1',{exact:true}).first()).toBeVisible();
    const download=page.waitForEvent('download');
    await panel.getByRole('button',{name:'Xuất danh sách Excel'}).click();
    expect((await download).suggestedFilename()).toMatch(/\.xlsx$/);
    expect(exported).toEqual([0,1]);
  });

  test('Preview returns focus to toolbar at '+width, async ({page})=>{
    await setup(page,width);
    await page.goto('/editor-template/cl-thiep-cuoi-44');
    const trigger=page.locator('button[data-preview-trigger]:visible').first();
    await trigger.click();
    await expect(page.locator('.editor-draft-preview')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.editor-draft-preview')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
