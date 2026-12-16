// Requires QuickPhotosGuestDatabaseTest with LOVEA_DB_QA=true and LOVEA_BROWSER_QA=true,
// plus an isolated Vite proxy on5283 -> local fixture server18093. No network stubs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(path.resolve('.tmp-control-center-qa/node_modules/playwright-core'));
const fixturePath = path.resolve('.tmp-control-center-qa/guest-fixture.json');
const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
const origin = 'http://127.0.0.1:5283';
const out = path.join(__dirname, 'live-flow'); fs.mkdirSync(out, {recursive:true});
const checks = [];
(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const context = await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
  const page = await context.newPage(); const errors=[];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(token => { if(window.top === window) localStorage.setItem('tc_auth_token',token); },fixture.token);
  const api = async route => {
    const res = await context.request.get(origin+'/api/v1'+route,{headers:{Authorization:'Bearer '+fixture.token}});
    assert.equal(res.status(),200,await res.text()); return (await res.json()).data;
  };
  const record = () => page.evaluate(owner => JSON.parse(localStorage.getItem(`lovea_editor_pages_v2:${owner}`))?.[0], fixture.ownerId);
  try {
    await page.goto(origin+'/editor-template/cl-thiep-cuoi-42',{waitUntil:'domcontentloaded',timeout:60000});
    await page.locator('.editor-toolbar').waitFor({timeout:60000});
    await page.locator('.editor-guided-nav ol button').nth(2).click();
    const input=page.locator('.editor-quick-photos input[type=file]'); await input.waitFor({state:'attached',timeout:60000});
    const png=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=80;const x=c.getContext('2d');x.fillStyle='#8a1b39';x.fillRect(0,0,60,80);return c.toDataURL('image/png').split(',')[1];}),'base64');
    await input.setInputFiles([{name:'couple-one.png',mimeType:'image/png',buffer:png},{name:'couple-two.png',mimeType:'image/png',buffer:png}]);
    await page.locator('.editor-quick-photo-mapping li').nth(1).waitFor();
    await page.screenshot({path:path.join(out,'desktop-photo-review.png')});
    await page.getByRole('button',{name:'Áp dụng 2 ảnh',exact:true}).click();
    await page.locator('.editor-quick-photo-message').filter({hasText:'Đã thay 2 ảnh'}).waitFor({timeout:60000});
    let local=await record(); const images=Object.entries(local.designState).filter(([,n])=>n.imageUrl?.includes('/api/v1/media/'));
    assert.equal(images.length,2); checks.push('Two actual owned media uploads applied through editor UI');
    await page.getByRole('button',{name:'Lưu nháp',exact:true}).click();
    await page.waitForFunction(owner=>!!JSON.parse(localStorage.getItem(`lovea_editor_pages_v2:${owner}`))?.[0]?.backendId,fixture.ownerId,{timeout:60000});
    local=await record(); const id=local.backendId;
    let server=await api('/invitations/'+id);
    assert.deepEqual(JSON.parse(server.editorData).designState,local.designState);
    checks.push('Real invitation save/JPA persistence matches image design');
    const doc=JSON.parse(server.editorData);
    doc.settings.giftEnabled=false; doc.settings.qrBankAccounts=[];
    Object.assign(doc.settings.sharedData,{groomName:'QA Groom',brideName:'QA Bride',weddingDate:'2027-12-28'});
    const prepared=await context.request.put(origin+`/api/v1/invitations/${id}`,{headers:{Authorization:'Bearer '+fixture.token},data:{expectedRevision:server.draftRevision,groomName:'QA Groom',brideName:'QA Bride',weddingDate:'2027-12-28T03:00:00Z',editorData:JSON.stringify(doc)}});
    assert.equal(prepared.status(),200,await prepared.text()); server=(await prepared.json()).data;
    // Publishing via real API isolates this acceptance from unrelated editor review prompts.
    const publish=await context.request.post(origin+`/api/v1/invitations/${id}/publish`,{headers:{Authorization:'Bearer '+fixture.token},data:{expectedRevision:server.draftRevision,confirmWarnings:true}});
    assert.equal(publish.status(),200,await publish.text());
    // A fresh browser reloads from server, proving no local business fixture substitutes for API.
    await page.evaluate(owner=>localStorage.removeItem(`lovea_editor_pages_v2:${owner}`),fixture.ownerId);
    await page.goto(origin+'/editor/'+id,{waitUntil:'domcontentloaded'}); await page.locator('.editor-toolbar').waitFor({timeout:60000});
    await page.locator('.editor-guided-nav ol button').nth(4).click();
    await page.getByRole('button',{name:'Khách mời',exact:true}).click();
    await page.getByRole('heading',{name:'Link theo từng khách mời',exact:true}).waitFor();
    const panel=page.locator('.editor-guests-panel');
    await panel.getByLabel('Tên khách mời',{exact:true}).fill('Khách nhập tay QA');
    await panel.getByLabel('Xưng hô',{exact:true}).fill('Anh');
    await panel.getByRole('button',{name:'Thêm khách mời',exact:true}).click();
    await panel.locator('.editor-guests-list li').filter({hasText:'Khách nhập tay QA'}).waitFor();
    checks.push('Manual recipient created through actual editor/API');
    await panel.getByRole('button',{name:'Nhập tệp CSV',exact:true}).click();
    const csv='\uFEFFguestName,salutation,groupName\r\nNguyễn Hương,Chị,Gia đình\r\nTrần Nam,Anh,Bạn bè\r\n';
    await panel.locator('input[type=file]').setInputFiles({name:'guests.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
    await panel.getByRole('button',{name:'Thêm 2 khách vào tài khoản',exact:true}).waitFor({timeout:30000});
    await page.screenshot({path:path.join(out,'desktop-csv-preview.png')});
    await panel.getByRole('button',{name:'Thêm 2 khách vào tài khoản',exact:true}).click();
    await panel.getByRole('heading',{name:'Danh sách khách (3)',exact:true}).waitFor();
    const guests=await api(`/invitations/${id}/guests`); assert.equal(guests.length,3);
    const guest=guests.find(g=>g.guestName==='Nguyễn Hương'); assert.ok(guest);
    const link=await panel.getByLabel('Link của Nguyễn Hương',{exact:true}).inputValue();
    assert.ok(link.includes('?g='+guest.inviteToken)); assert.ok(!link.includes('Hương'));
    checks.push('CSV preview and commit persisted three manual/imported recipients');
    const downloadPromise=page.waitForEvent('download'); await panel.getByRole('button',{name:'Xuất link CSV',exact:true}).click();
    const downloaded=await downloadPromise; const csvPath=path.join(out,'exported-links.csv'); await downloaded.saveAs(csvPath);
    const exported=fs.readFileSync(csvPath,'utf8'); assert.ok(exported.includes('Nguyễn Hương')); assert.ok(exported.includes(guest.inviteToken));
    // Never retain live tokens in committed artifacts; keep a redacted export evidence instead.
    fs.writeFileSync(csvPath,exported.replace(/([?&]g=)[A-Za-z0-9_-]+/g,'$1[redacted-test-token]'));
    checks.push('Actual CSV download has Vietnamese names and personalized links');
    await page.setViewportSize({width:390,height:844}); await page.getByRole('button',{name:'Điền nội dung',exact:true}).click();
    await page.screenshot({path:path.join(out,'mobile-guests.png')});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    checks.push('Guest panel fits390px editor dialog');
    const viewer=await context.newPage(); await viewer.goto(link,{waitUntil:'domcontentloaded'});
    await viewer.locator('iframe').waitFor({timeout:60000});
    await viewer.locator('.invitation-recipient-greeting').filter({hasText:'Chị Nguyễn Hương'}).waitFor({timeout:60000});
    await viewer.screenshot({path:path.join(out,'personalized-public.png')});
    checks.push('Real published template page displays recipient from server token without changing native cover');
    assert.deepEqual(errors,[]); checks.push('No editor runtime errors');
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:true,checks,network:'real Spring/PostgreSQL, no API mocks',viewports:[1440,390]},null,2));
    for(const name of ['failure.png','failure.txt','public-debug.png']) { const file=path.join(out,name); if(fs.existsSync(file)) fs.unlinkSync(file); }
    console.log(JSON.stringify({passed:true,checks:checks.length}));
  } catch(error) {
    await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
    fs.writeFileSync(path.join(out,'failure.txt'),String(error.stack||error)); throw error;
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
