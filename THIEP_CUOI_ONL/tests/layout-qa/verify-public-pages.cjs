const fs=require('fs'),assert=require('node:assert/strict');
const {ensureChrome,CDP_PORT}=require('./chrome-harness');
(async()=>{
  await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
  const version=await(await fetch(base+'/json/version')).json();
  const browser=new WebSocket(version.webSocketDebuggerUrl);await new Promise(r=>browser.onopen=r);
  let browserId=0;const browserPending=new Map();
  browser.onmessage=e=>{const m=JSON.parse(e.data);browserPending.get(m.id)?.(m.result);browserPending.delete(m.id)};
  const browserSend=(method,params={})=>new Promise(r=>{browserPending.set(++browserId,r);browser.send(JSON.stringify({id:browserId,method,params}))});
  const {browserContextId}=await browserSend('Target.createBrowserContext');
  const {targetId}=await browserSend('Target.createTarget',{url:'about:blank',browserContextId});
  const tab=(await(await fetch(base+'/json/list')).json()).find(item=>item.id===targetId);
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0,fixture='error';const pending=new Map(),errors=[],requests=[],checks=[];
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const user={id:'qa-contract-user',email:'qa@example.invalid',fullName:'QA Contract',role:'USER',planTier:'FREE'};
  ws.onmessage=async e=>{
    const m=JSON.parse(e.data);
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
    if(m.method==='Fetch.requestPaused'){
      const {requestId,request}=m.params;requests.push({url:request.url,method:request.method,body:request.postData?JSON.parse(request.postData):null});
      await pause(250);
      const me=request.url.endsWith('/me'),ok=me||fixture==='success';
      await send('Fetch.fulfillRequest',{requestId,responseCode:ok?200:fixture==='duplicate'?409:401,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify({success:ok,data:ok?(me?user:{token:'qa-synthetic-token',user}):null,message:ok?'OK':fixture==='duplicate'?'Email đã được sử dụng':'Thông tin đăng nhập chưa đúng'})).toString('base64')});
    }
    pending.get(m.id)?.(m.result);pending.delete(m.id);
  };
  const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
  const until=async expression=>{for(let n=0;n<150;n++){if(await run(expression))return;await pause(60)}throw Error('Timed out: '+expression)};
  const visit=async(path,ready=`!!document.querySelector('.lovea-public-page h1')`)=>{await send('Page.navigate',{url:'http://127.0.0.1:5173'+path});await until(ready);await run('document.fonts.ready')};
  const click=async(selector,touch=false)=>{
    await send('Page.bringToFront');await run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);await pause(100);
    const point=await run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    if(touch){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await pause(80);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
    else{await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1})}
    await pause(180);
  };
  const key=async(selector,key,code,value)=>{await send('Page.bringToFront');await run(`document.querySelector(${JSON.stringify(selector)}).focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:value,...(key==='Enter'?{text:'\r'}:{})});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:value});await pause(120)};
  const fill=async(selector,value)=>run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Page.bringToFront');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,mobile:false,deviceScaleFactor:1});
  await visit('/ve-lovea');
  assert.deepEqual(await run(`[...document.querySelectorAll('.lovea-desktop-nav a')].map(a=>a.getAttribute('href'))`),['/ve-lovea','/mau-thiep','/bang-gia','/ho-tro']);
  assert.equal(await run(`document.querySelectorAll('.lovea-desktop-nav [aria-current="page"]').length`),1);
  for(const route of ['ve-lovea','mau-thiep','bang-gia','ho-tro','dang-nhap','dang-ky']){await visit('/'+route);assert.ok((await run('document.title')).endsWith('Lovea'));assert.equal(await run('document.documentElement.scrollWidth>innerWidth'),false)}
  checks.push('Six direct routes, Lovea metadata, four nav destinations/no Home item, active page, no desktop overflow');
  await key('header .lovea-brand-link','Enter','Enter',13);await until(`location.pathname==='/'&&!!document.querySelector('.lovea-gallery')`);
  checks.push('Logo Enter returns to preserved homepage gallery');
  await visit('/mau-thiep');assert.equal(await run(`document.querySelectorAll('.lovea-catalog-card').length`),12);
  const first=await run(`document.querySelector('.lovea-catalog-code').innerText`);
  await click('.lovea-pagination > span:nth-of-type(2) button');await until(`new URLSearchParams(location.search).get('page')==='2'`);
  assert.notEqual(await run(`document.querySelector('.lovea-catalog-code').innerText`),first);
  await run('window.qaBeforeReload=true');await send('Page.reload');await until(`!window.qaBeforeReload&&!!document.querySelector('.lovea-pagination [aria-current="page"]')&&document.querySelector('.lovea-pagination [aria-current="page"]').innerText==='2'`);
  checks.push('Catalog real count, twelve cards, page2 changes results and survives reload');
  await fill('#lovea-template-query','qa-no-such-template-xxx');await click('.lovea-page-search button');await until(`!!document.querySelector('.lovea-empty')`);await click('.lovea-empty button');await until(`document.querySelectorAll('.lovea-catalog-card').length===12`);
  await fill('#lovea-template-query','CL-122');await click('.lovea-page-search button');await until(`document.querySelectorAll('.lovea-catalog-card').length===1`);await click('.lovea-catalog-actions button:first-child');await until(`location.pathname==='/template/thiep-cuoi-122/preview'`);
  checks.push('Catalog search, zero-state/reset and CL122 actual preview');
  await visit('/mau-thiep');await run(`(()=>{const e=document.querySelector('select[aria-label="Màu sắc"]');e.selectedIndex=1;e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await until(`new URLSearchParams(location.search).has('color')`);
  await pause(150);
  assert.ok(await run(`(()=>{const e=document.querySelector('select[aria-label="Màu sắc"]'),label=e.selectedOptions[0].text;return [...document.querySelectorAll('.lovea-catalog-card p')].every(p=>p.innerText.includes(label))})()`));
  checks.push('Color filter uses actual option and all displayed results match');
  await visit('/bang-gia');assert.equal(await run(`document.querySelectorAll('.lovea-full-plan').length`),3);assert.ok(await run(`document.querySelector('.lovea-full-plan-grid').innerText.includes('199.000')`));assert.equal(await run(`getComputedStyle(document.querySelector('.lovea-full-plan.is-featured .lovea-button')).color`),'rgb(122, 16, 39)');assert.equal(await run(`document.querySelector('.lovea-public-page').innerText.includes('188')`),false);
  await key('.lovea-page-faq summary',' ','Space',32);assert.equal(await run(`document.querySelector('.lovea-page-faq details').open`),true);
  checks.push('Three actual plan prices, comparison, reconciled catalog copy, featured CTA contrast and FAQ Space');
  await visit('/ho-tro');await fill('#lovea-help-query','qa-no-help-xxx');await click('.lovea-page-search button');await until(`!!document.querySelector('.lovea-empty')`);await click('.lovea-empty button');await until(`!!document.querySelector('.lovea-support-article')`);
  const articleTitle=await run(`document.querySelector('.lovea-support-article h3').innerText`);await click('.lovea-support-article');await until(`location.pathname==='/huong-dan'`);assert.ok(await run(`document.body.innerText.includes(${JSON.stringify(articleTitle)})`));
  checks.push('Support search zero/reset and selected real guide route');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});await send('Emulation.setTouchEmulationEnabled',{enabled:true});await visit('/ve-lovea');await click('.lovea-menu-button',true);await click('.lovea-mobile-nav a[href="/ho-tro"]',true);await until(`location.pathname==='/ho-tro'&&!document.querySelector('.lovea-mobile-nav')`);await click('.lovea-menu-button',true);await key('.lovea-menu-button','Escape','Escape',27);assert.ok(await run(`document.activeElement===document.querySelector('.lovea-menu-button')`));
  checks.push('Mobile touch standalone navigation closes menu; Escape restores focus');
  for (const width of [390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:844,mobile:true,deviceScaleFactor:1});
    await visit('/bang-gia');
    assert.equal(await run('innerWidth'),width);
    assert.ok(await run(`document.querySelector('.lovea-menu-button').getBoundingClientRect().right`)<=width);
    for (const route of ['/dang-nhap','/dang-ky']) {
      await visit(route);
      assert.ok(await run(`document.querySelector('.lovea-account-form').getBoundingClientRect().top<document.querySelector('.lovea-social-options').getBoundingClientRect().top`));
    }
  }
  checks.push('Pricing mobile viewport/header remain320/390 wide; working email form precedes unavailable providers');
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,mobile:false,deviceScaleFactor:1});
  await send('Fetch.enable',{patterns:[{urlPattern:'*/api/v1/auth/*',requestStage:'Request'}]});
  await visit('/dang-nhap');assert.equal(await run(`document.querySelectorAll('.lovea-social-options button:disabled').length`),2);
  await fill('#lovea-email','invalid');await fill('#lovea-password','test-password');await click('.lovea-account-submit');assert.equal(requests.length,0);
  await fill('#lovea-email',user.email);await click('.lovea-account-submit');await until(`!!document.querySelector('[role="alert"]')`);assert.ok(await run(`document.querySelector('[role="alert"]').innerText.includes('chưa đúng')`));assert.equal(await run(`localStorage.getItem('tc_auth_token')`),null);
  await click('.lovea-password-field button');assert.equal(await run(`document.querySelector('#lovea-password').type`),'text');
  checks.push('Auth contract simulation: invalid email blocks request; 401 error retry state; password reveal; no token on failure; social disabled');
  fixture='success';await click('.lovea-account-submit');await until(`location.pathname==='/pages'`);await until(`!!document.querySelector('.lovea-session-logout')`);assert.equal(await run(`localStorage.getItem('tc_auth_token')`),'qa-synthetic-token');await click('.lovea-session-logout');await until(`!document.querySelector('.lovea-session-logout')`);assert.equal(await run(`localStorage.getItem('tc_auth_token')`),null);
  checks.push('Auth contract simulation: login success token, My invitations destination, header session and logout');
  await visit('/dang-ky');await fill('#lovea-full-name','QA Contract');await fill('#lovea-email',user.email);await fill('#lovea-password','test-password');const before=requests.length;await click('.lovea-account-submit');assert.equal(requests.length,before);await click('.lovea-agreement input');fixture='duplicate';await click('.lovea-account-submit');await until(`!!document.querySelector('[role="alert"]')`);assert.ok(await run(`document.querySelector('[role="alert"]').innerText.includes('đã được sử dụng')`));fixture='success';await click('.lovea-account-submit');await until(`location.pathname==='/pages'`);assert.ok(requests.some(request=>request.url.endsWith('/register')&&request.body.fullName==='QA Contract'));
  await run(`localStorage.removeItem('tc_auth_token');window.dispatchEvent(new Event('lovea-session-change'))`);
  checks.push('Auth contract simulation: register agreement required, duplicate email feedback, retry success and exact register fields');
  await send('Fetch.disable');assert.deepEqual(errors,[]);
  fs.mkdirSync('specs/086-lovea-public-pages/evidence',{recursive:true});fs.writeFileSync('specs/086-lovea-public-pages/evidence/interactions.json',JSON.stringify({checks,errors,auth:'Synthetic intercepted API contracts; not live account creation or OAuth',requestShapes:requests.map(({url,method,body})=>({url,method,fields:body?Object.keys(body):[]}))},null,2));
  console.log('PASS',checks.length,'browser checks; auth requests simulated; zero runtime exceptions');ws.close();await browserSend('Target.disposeBrowserContext',{browserContextId});browser.close();
})();
