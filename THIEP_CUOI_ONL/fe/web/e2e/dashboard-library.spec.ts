import { expect, test } from '@playwright/test'

for (const width of [1440, 1024, 390, 320]) test('Dashboard and invitation library at ' + width, async ({page}) => {
  const id = '00000000-0000-4000-8000-000000000132'
  await page.setViewportSize({width, height:844})
  await page.addInitScript(id => localStorage.setItem('tc_auth_token', 'qa.' + btoa(JSON.stringify({sub:id})) + '.test'), id)
  let rows=Array.from({length:15}, (_,i)=>({
    id:'qa-'+i,userId:id,slug:'le-cuoi-'+i,templateId:'cl-thiep-cuoi-42',
    groomName:'Minh Khoa '+i,brideName:'Ngọc Anh',viewCount:i,
    status:i%2?'DRAFT':'PUBLISHED',isPublished:i%2===0,
    createdAt:new Date(2026,1,i+1).toISOString(),updatedAt:'2026-12-01',weddingDate:'2028-08-19'
  }))
  let writes=0
  let rejectList=false
  await page.route('**/api/**',route=>{
    const request=route.request()
    const path=new URL(request.url()).pathname
    const ok=(data:unknown)=>route.fulfill({json:{success:true,data}})
    const fail=()=>route.fulfill({status:503,json:{success:false,message:'Chưa tải được thiệp'}})
    if(request.method()==='DELETE'&&path.startsWith('/api/v1/invitations/qa-')){
      if(++writes===2)return fail()
      rows=rows.filter(row=>!path.endsWith('/'+row.id))
      return ok(null)
    }
    if(request.method()!=='GET')return fail()
    if(path.endsWith('/auth/me'))return ok({id,fullName:'QA',email:'qa@example.invalid',role:'USER',planTier:'FREE'})
    if(path.endsWith('/account/package'))return ok({planCode:'VIP',name:'VIP',status:'ACTIVE',usage:{invitations:8,maxInvitations:20,remainingInvitations:12},limits:{maxGuests:100},features:{}})
    if(path.endsWith('/my-invitations'))return rejectList?fail():ok(rows)
    if(path.endsWith('/admin-catalog'))return route.continue()
    return ok([])
  })
  const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.goto('/dashboard')
  await expect(page.locator('.home-card')).toHaveCount(3)
  await fits()
  await page.getByLabel('Mục sau',{exact:true}).click()
  await expect(page.locator('.inv-discover')).toContainText('Chọn thiết kế')
  if(width<700){
    await page.locator('.inv-dock button').click()
    await expect(page.locator('dialog[open]').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await page.locator('.inv-dock a[href="/dashboard/invitations"]').click()
  }else await page.locator('.dash-recent .dash-panel-heading a').click()
  const cards=page.locator('.inv-grid article')
  await expect(cards).toHaveCount(9)
  await fits()
  await page.getByLabel('Trang sau',{exact:true}).click()
  await expect(cards).toHaveCount(6)
  const search=page.locator('#dashboard-search')
  await search.fill('Minh Khoa 14')
  await expect(cards).toHaveCount(1)
  await search.fill('xyz')
  await expect(page.locator('.dash-empty')).toBeVisible()
  await search.fill('')
  await page.locator('.inv-filters button').filter({hasText:'Bản nháp'}).click()
  await expect(cards).toHaveCount(7)
  await page.getByLabel('Sắp xếp thiệp').selectOption('createdAt')
  await expect(cards.first()).toContainText('Minh Khoa 13')
  await page.getByLabel('Số thiệp mỗi trang').selectOption('6')
  await expect(cards).toHaveCount(6)
  await page.getByLabel('Chọn trang này').check()
  const remove=page.getByRole('button',{name:'Xóa 6 thiệp'})
  page.once('dialog',dialog=>dialog.dismiss())
  await remove.click()
  expect(writes).toBe(0)
  page.once('dialog',dialog=>dialog.accept())
  await remove.click()
  await expect(page.locator('.inv-library [role=status]:not(.dash-skeleton)')).toContainText('1/6')
  expect(writes).toBe(2)
  await cards.first().getByText('Quản lý').click()
  await expect(page.locator('.dash-detail-tabs')).toBeVisible()
  await page.goBack()
  rejectList=true
  await page.reload()
  await expect(page.locator('.dash-notice').first()).toBeVisible()
  rejectList=false
  await page.getByRole('button',{name:'Thử lại'}).first().click()
  await expect(cards).toHaveCount(9)
  await fits()
})
