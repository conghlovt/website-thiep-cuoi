const fs = require('node:fs');
const { connect } = require('./browser.cjs');
const fixture = require('./fixtures.cjs');
const engine = process.env.QA_BROWSER === 'edge' ? 'edge' : 'chrome';
let stage = 'initialization';

(async () => {
  const browser = await connect();
  const result = { fixtureOnly: true, engine, checks: [], renders: [], errors: [], unexpectedApi: [], maxRsvpConcurrency: 0 };
  let mode = 'normal', avatarBroken = false, avatarMissing = false, activeRsvp = 0, maxRsvp = 0;
  let currentUser = 'a';
  const pending = new Set();
  const save = () => fs.writeFileSync(__dirname + `/${engine}-menu-results.json`, JSON.stringify(result, null, 2));
  const check = (name, passed, details) => { result.checks.push({ name, passed: !!passed, ...(details ? { details } : {}) }); save(); };
  const click = async selector => {
    const point = await browser.run(`(()=>{const node=document.querySelector(${JSON.stringify(selector)}); if(!node)throw Error('Missing QA target'); const r=node.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await browser.send('Input.dispatchMouseEvent', { type:'mouseMoved', ...point });
    await browser.send('Input.dispatchMouseEvent', { type:'mousePressed', button:'left', clickCount:1, ...point });
    await browser.send('Input.dispatchMouseEvent', { type:'mouseReleased', button:'left', clickCount:1, ...point });
  };
  const input = (selector, value) => browser.run(`(()=>{const node=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(node,${JSON.stringify(value)});node.dispatchEvent(new Event('input',{bubbles:true}));node.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const settle = async () => {
    await browser.until('!!document.querySelector(".account-dashboard") && !document.querySelector(".dash-skeleton")');
    await browser.wait(350);
  };
  const capture = async name => {
    await browser.run('document.fonts.ready');
    await browser.run('Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).map(i=>i.decode().catch(()=>{})))');
    await browser.wait(220);
    await browser.shot(`${engine}-${name}`);
  };
  const interceptor = async event => {
    pending.add(event.requestId);
    const url = new URL(event.request.url);
    let status = 200, payload;
    let isRsvp = false;
    try {
      if (url.hostname.endsWith('googleusercontent.com')) {
        await browser.send('Fetch.fulfillRequest', { requestId:event.requestId, responseCode:avatarBroken?404:200, responseHeaders:[{name:'Content-Type',value:'image/png'}], body:avatarBroken?'':fixture.googleMark.toString('base64') });
        return;
      }
      const pathname = url.pathname;
      const authorization = event.request.headers.Authorization || event.request.headers.authorization || '';
      const owner = authorization.includes('qa-user-b') ? 'b' : currentUser;
      if (pathname === '/api/v1/auth/login' || pathname === '/api/v1/auth/register') {
        const submitted = JSON.parse(event.request.postData || '{}');
        currentUser = submitted.email === fixture.users.b.email ? 'b' : 'a';
        payload = { token:`qa-user-${currentUser}`, user:fixture.users[currentUser] };
      } else if (pathname === '/api/v1/auth/me') payload = { ...fixture.users[owner], ...(avatarMissing ? { avatarUrl:null } : {}) };
      else if (pathname === '/api/v1/auth/oauth/providers') payload = [{id:'google',enabled:true,authorizationUrl:'/oauth2/authorization/google'}];
      else if (pathname === '/api/v1/invitations/my-invitations') {
        if (mode === 'error') { status = 503; payload = null; }
        else payload = mode === 'empty' ? [] : owner === 'b' ? [fixture.invitation(21,'b')] : Array.from({length:mode==='many'?8:2}, (_,index)=>fixture.invitation(index+1));
      } else if (/^\/api\/v1\/invitations\/[^/]+\/rsvp$/.test(pathname)) {
        isRsvp = true; activeRsvp += 1; maxRsvp = Math.max(maxRsvp, activeRsvp);
        await browser.wait(mode === 'many' ? 180 : 45);
        if (mode === 'rsvp-error') { status=503; payload=null; }
        else payload=fixture.responses(pathname.split('/')[4]);
      } else if (pathname.startsWith('/api/v1/invitations/')) {
        const id=pathname.split('/')[4]; payload=fixture.invitation(Number(id.split('-').at(-1))||1,owner);
      } else if (pathname === '/api/v1/templates') payload={items:fixture.templates.slice(0,50),page:0,size:50,totalElements:fixture.templates.length,totalPages:Math.ceil(fixture.templates.length/50)};
      else { status=404; payload=null; result.unexpectedApi.push({pathname,method:event.request.method}); }
      await browser.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify({success:status===200,data:payload,message:status===200?'QA fixture':'QA: dịch vụ tạm thời không sẵn sàng'})).toString('base64')});
    } catch (error) {
      // Aborted navigation requests may already have been cancelled by Chrome.
      if (!String(error.message).includes('Invalid InterceptionId')) result.interceptionIssue=error.message;
    } finally { pending.delete(event.requestId); if(isRsvp)activeRsvp-=1; }
  };
  const removeListener = browser.on('Fetch.requestPaused', event => { void interceptor(event); });
  await browser.send('Fetch.enable',{patterns:[{urlPattern:'*://*/api/*'},{urlPattern:'https://*.googleusercontent.com/*'}]});
  try {
    stage='email login and avatar';
    await browser.viewport(1440,1000,false);
    await browser.navigate('/dang-nhap','!!document.querySelector(".lovea-account-form")');
    await browser.run('localStorage.clear()');
    await input('input[name=email]',fixture.users.a.email); await input('input[name=password]','QaOnlyPassword123');
    await click('.lovea-account-submit');
    await browser.until('location.pathname==="/dashboard" && !!document.querySelector(".account-dashboard")');
    await settle();
    check('email login enters owner dashboard',await browser.run('location.pathname==="/dashboard" && document.body.innerText.includes("Nguyễn Minh QA")'));
    await browser.run(`localStorage.setItem('cinelove_pages_v1',${JSON.stringify(JSON.stringify(fixture.localPages))})`);

    stage='responsive dashboard';
    for(const width of [320,390,820,1440,1920]) {
      await browser.viewport(width,1000,width<600); await browser.send('Emulation.setTouchEmulationEnabled',{enabled:width<980});
      await browser.navigate('/dashboard','!!document.querySelector(".account-dashboard")'); await settle();
      const metrics=await browser.run(`(()=>{const main=document.querySelector('.account-dashboard');const avatar=[...document.querySelectorAll('.account-avatar img')].find(i=>i.getClientRects().length);return{noOverflow:document.documentElement.scrollWidth<=innerWidth,avatarLoaded:!!avatar&&avatar.complete&&avatar.naturalWidth>0,excludedAbsent:!(/Video dạm ngõ|Màn hình LED|Quà tặng|Credit AI/i.test(main.innerText)),deviceLabel:main.innerText.includes('trên thiết bị'),sidebarVisible:getComputedStyle(document.querySelector('.dash-sidebar')).display!=='none',menuVisible:getComputedStyle(document.querySelector('.dash-menu-button')).display!=='none'};})()`);
      result.renders.push({width,...metrics});
      check(`dashboard layout ${width}`,metrics.noOverflow&&metrics.avatarLoaded&&metrics.excludedAbsent&&metrics.deviceLabel,{...metrics});
      if(width<980) {
        await browser.touch('.dash-menu-button'); await browser.until('document.querySelector(".dash-drawer")?.open===true');
        const drawer=await browser.run('({modal:document.querySelector(".dash-drawer").matches(":modal"),fits:document.querySelector(".dash-drawer").getBoundingClientRect().right<=innerWidth})');
        await capture(`drawer-${width}`); await browser.press('Escape','Escape',27);
        check(`drawer touch Escape ${width}`,drawer.modal&&drawer.fits&&await browser.run('!document.querySelector(".dash-drawer").open'));
      }
      await capture(`overview-${width}`);
    }

    stage='public header account menu';
    await browser.viewport(1440,1000,false); await browser.send('Emulation.setTouchEmulationEnabled',{enabled:false});
    await browser.navigate('/ve-lovea','!!document.querySelector(".account-menu-trigger")');
    await browser.run('document.activeElement?.blur()');
    for(let n=0;n<30;n+=1){await browser.press('Tab','Tab',9);if(await browser.run('document.activeElement.classList.contains("account-menu-trigger")'))break;}
    const tabFocused=await browser.run('document.activeElement.classList.contains("account-menu-trigger")&&getComputedStyle(document.activeElement).outlineColor==="rgb(121, 12, 36)"');
    await browser.press('Enter','Enter',13); await browser.until('!!document.querySelector(".account-menu-popover")');
    await capture('public-account-menu-desktop');
    const menu=await browser.run('({name:document.querySelector(".account-menu-popover").textContent.includes("Nguyễn Minh QA"),links:document.querySelectorAll(".account-menu-popover nav a").length,expanded:document.querySelector(".account-menu-trigger").getAttribute("aria-expanded")==="true"})');
    await browser.press('Tab','Tab',9);
    check('account popup keyboard focus stays Wine on paper',await browser.run('!!document.activeElement.closest(".account-menu-popover")&&getComputedStyle(document.activeElement).outlineColor==="rgb(121, 12, 36)"'));
    await browser.press('Escape','Escape',27);
    check('public account menu Tab Enter Escape',tabFocused&&menu.name&&menu.links===7&&menu.expanded&&await browser.run('!document.querySelector(".account-menu-popover") && document.activeElement.classList.contains("account-menu-trigger")'));
    await click('.account-menu-trigger');
    check('account dropdown matches requested seven entries and routes',await browser.run(`JSON.stringify([...document.querySelectorAll('.account-menu-popover nav a')].map(a=>[a.textContent,a.getAttribute('href')]))===${JSON.stringify(JSON.stringify([['Tổng quan','/dashboard'],['Thiệp của tôi','/dashboard/invitations'],['Mẫu yêu thích','/dashboard/favorites'],['Tạo thiệp mới','/mau-thiep'],['Thông tin cá nhân','/dashboard/profile'],['Gói dịch vụ của tôi','/dashboard/plans'],['Hướng dẫn','/huong-dan']]))}`));
    check('Google account can refresh actual profile photo',await browser.run('document.querySelector(".account-menu-google")?.getAttribute("href")==="/oauth2/authorization/google"'));
    check('account dropdown has real upgrade and no AI credits',await browser.run('document.querySelector(".account-menu-plan a")?.getAttribute("href")==="/dashboard/plans"&&!/Credit AI|Quà tặng|Màn hình LED|Video dạm ngõ/i.test(document.querySelector(".account-menu-popover").textContent)'));
    await click('.account-menu-popover nav a[href="/dashboard/favorites"]');await settle();
    check('favorite dropdown navigates and closes',await browser.run('location.pathname==="/dashboard/favorites"&&!document.querySelector(".account-menu-popover")'));
    await browser.navigate('/ve-lovea','!!document.querySelector(".account-menu-trigger")');
    await click('.account-menu-trigger'); await browser.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:3,y:450});await browser.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:3,y:450});
    check('public account menu outside click',await browser.run('!document.querySelector(".account-menu-popover")'));
    await browser.viewport(390,1000,true);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:true});
    await browser.touch('.account-menu-trigger');await browser.until('!!document.querySelector(".account-menu-popover")');await capture('public-account-menu-mobile');
    check('public avatar menu on phone',await browser.run('(()=>{const r=document.querySelector(".account-menu-popover").getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})()'));
    await browser.press('Escape','Escape',27);
    for(const [width,height] of [[320,640],[844,390]]) {
      await browser.viewport(width,height,true);await browser.touch('.account-menu-trigger');await browser.until('!!document.querySelector(".account-menu-popover")');
      check(`account dropdown fits ${width}x${height}`,await browser.run('(()=>{const p=document.querySelector(".account-menu-popover"),r=p.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&p.scrollHeight>=p.clientHeight})()'));
      await browser.run('document.querySelector(".account-menu-logout").scrollIntoView({block:"nearest",behavior:"instant"})');
      check(`logout remains reachable ${width}x${height}`,await browser.run('(()=>{const r=document.querySelector(".account-menu-logout").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()'));
      await capture(`account-menu-${width}x${height}`);await browser.press('Escape','Escape',27);
    }
    avatarMissing=true;await browser.viewport(390,1000,true);await browser.navigate('/ve-lovea','!!document.querySelector(".account-menu-trigger")');await browser.touch('.account-menu-trigger');
    check('older Google account without photo has initials and working refresh action',await browser.run('!document.querySelector(".account-menu-trigger img")&&document.querySelector(".account-menu-trigger").textContent.includes("NQ")&&document.querySelector(".account-menu-google")?.getAttribute("href")==="/oauth2/authorization/google"'));
    await capture('google-legacy-menu');avatarMissing=false;await browser.press('Escape','Escape',27);

    stage='dashboard navigation and search';
    await browser.viewport(1440,1000,false);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:false});
    const views=['invitations','wedding-profile','websites','favorites','wishes','rsvp','plans','profile','support'];
    await browser.navigate('/dashboard','!!document.querySelector(".account-dashboard")');await settle();
    for(const view of views){await click(`.dash-sidebar a[href="/dashboard/${view}"]`);await browser.until(`location.pathname==='/dashboard/${view}'`);await browser.wait(120);check(`sidebar ${view}`,await browser.run(`!!document.querySelector('.dash-sidebar a[href="/dashboard/${view}"][aria-current="page"]')&&!!document.querySelector('.dash-panel')`));await capture(`view-${view}`);}
    await click('.dash-sidebar a[href="/dashboard/invitations"]');await input('#dashboard-search','An & Bình');await browser.wait(160);
    check('search filters invitations',await browser.run('document.querySelectorAll(".dash-invitation-card").length===1 && document.querySelector(".dash-invitation-card").innerText.includes("An & Bình")'));
    await input('#dashboard-search','nonexistent-qa-search');await browser.wait(130);
    check('search empty result is explicit',await browser.run('document.querySelectorAll(".dash-invitation-card").length===0 && document.body.innerText.includes("Chưa tìm thấy")'));
    await input('#dashboard-search','');
    stage='clipboard action';
    await browser.run('Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async value=>{window.__qaClipboard=value}}})');
    await click('.dash-invitation-card button[aria-label^="Sao chép link"]');
    check('copy action uses the published invitation link',await browser.run('window.__qaClipboard==="http://localhost:5183/thiep/qa-invitation-1"'));

    stage='favorites and account isolation';
    await click('.dash-sidebar a[href="/dashboard/favorites"]');await browser.until(`!!document.querySelector('button[aria-label^="Lưu "]')`);
    await click('button[aria-label^="Lưu "]');await browser.wait(100);
    check('favorite is stored per account',await browser.run(`JSON.parse(localStorage.getItem('lovea:dashboard:favorites:v1:${fixture.users.a.id}')||'[]').length===1&&document.querySelectorAll('button[aria-pressed="true"]').length===1`));
    await browser.run('localStorage.setItem("tc_auth_token","qa-user-b");window.dispatchEvent(new Event("lovea-session-change"))');currentUser='b';avatarBroken=true;
    await browser.navigate('/dashboard/favorites','!!document.querySelector(".account-dashboard")');await settle();
    check('second account does not inherit favorite or owner invitation',await browser.run('!document.querySelector("button[aria-pressed=true]") && !document.querySelector(".account-dashboard").innerText.includes("Thiệp An & Bình QA")'));
    await click('.dash-sidebar a[href="/dashboard/invitations"]');
    await browser.wait(150);
    check('second account never exposes a cached first-account server draft',await browser.run('!document.querySelector(".account-dashboard").innerText.includes("Thiệp An & Bình QA")&&document.querySelector(".account-dashboard").innerText.includes("Thiệp riêng tài khoản B")'));
    await capture('second-account-initials');
    check('broken Google photo falls back to initials',await browser.run('[...document.querySelectorAll(".account-avatar")].filter(i=>i.getClientRects().length).every(i=>!i.querySelector("img")&&i.textContent.includes("KB"))'));
    await click('.account-menu-trigger');check('email-only account never gets Google refresh action',await browser.run('!document.querySelector(".account-menu-google")'));await browser.press('Escape','Escape',27);

    stage='error empty retry and concurrency';
    currentUser='a';avatarBroken=false;await browser.run('localStorage.setItem("tc_auth_token","qa-user-a");localStorage.removeItem("cinelove_pages_v1")');
    mode='error';await browser.navigate('/dashboard','!!document.querySelector(".account-dashboard")');await browser.until('document.body.innerText.includes("Chưa tải được thiệp trong tài khoản")');
    check('account data error does not display successful zero',await browser.run('[...document.querySelectorAll(".dash-usage strong")].some(n=>n.textContent.includes("—"))'));
    await capture('account-api-error'); mode='normal';
    const retry=await browser.run('(()=>{const b=[...document.querySelectorAll(".account-dashboard button")].find(n=>/thử.*lại|tải lại/i.test(n.textContent));if(b){b.click();return true}return false})()');
    await settle();check('account data retry recovers',retry&&await browser.run('!document.body.innerText.includes("Chưa tải được thiệp trong tài khoản")'));
    mode='rsvp-error';await browser.navigate('/dashboard/rsvp','!!document.querySelector(".account-dashboard")');await browser.until('document.body.innerText.includes("Chưa tải được một số phản hồi")');
    check('RSVP error is distinct from true empty',await browser.run('!!document.querySelector("[role=alert]")&&!document.body.innerText.includes("Chưa có phản hồi tham dự")'));await capture('rsvp-api-error');
    mode='empty';await browser.navigate('/dashboard/rsvp','!!document.querySelector(".account-dashboard")');await browser.until('document.body.innerText.includes("Chưa có phản hồi tham dự")');
    check('real empty responses have an empty state',await browser.run('!document.querySelector("[role=alert]")'));await capture('rsvp-empty');
    await browser.wait(350);mode='many';maxRsvp=0;
    await browser.navigate('/dashboard','!!document.querySelector(".account-dashboard")');await settle();await browser.wait(450);
    result.maxRsvpConcurrency=maxRsvp;check('RSVP requests limited to four concurrent loads',maxRsvp>0&&maxRsvp<=4,{maxRsvp});
    await browser.send('Input.dispatchKeyEvent',{type:'keyDown',key:'k',code:'KeyK',windowsVirtualKeyCode:75,modifiers:2});
    await browser.send('Input.dispatchKeyEvent',{type:'keyUp',key:'k',code:'KeyK',windowsVirtualKeyCode:75,modifiers:2});
    check('Ctrl K focuses invitation search',await browser.run('document.activeElement.id==="dashboard-search"'));
    await browser.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    check('reduced motion removes control transitions',await browser.run('matchMedia("(prefers-reduced-motion: reduce)").matches&&getComputedStyle(document.querySelector(".dash-button")).transitionDuration==="0s"'));
    await browser.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});

    stage='logout and register';
    await click('.dash-sidebar-account button[aria-label="Đăng xuất"]');await browser.until('location.pathname==="/dang-nhap"');
    check('logout removes session and leaves dashboard',await browser.run('localStorage.getItem("tc_auth_token")===null&&!document.querySelector(".account-dashboard")'));
    mode='normal';await browser.navigate('/dang-ky','!!document.querySelector(".lovea-account-form")');await input('input[name=fullName]','Nguyễn Minh QA');await input('input[name=email]',fixture.users.a.email);await input('input[name=password]','QaOnlyPassword123');
    await browser.run('const checkbox=document.querySelector("input[name=agreement]");checkbox.checked=true;checkbox.dispatchEvent(new Event("change",{bubbles:true}))');await click('.lovea-account-submit');await browser.until('location.pathname==="/dashboard"&&!!document.querySelector(".account-dashboard")');await settle();
    check('registration enters dashboard',await browser.run('location.pathname==="/dashboard"&&!!document.querySelector(".account-menu-trigger")'));
    result.errors=browser.exceptions;result.allPassed=result.checks.every(item=>item.passed)&&result.errors.length===0&&!result.interceptionIssue;
    save();console.log(JSON.stringify({engine,checks:result.checks.length,failures:result.checks.filter(item=>!item.passed),renders:result.renders.length,maxRsvpConcurrency:result.maxRsvpConcurrency,errors:result.errors,interceptionIssue:result.interceptionIssue,unexpectedApi:result.unexpectedApi,allPassed:result.allPassed}));
    if(!result.allPassed)process.exitCode=1;
  } catch(error) { result.stage=stage;result.failure=error.message;result.errors=browser.exceptions;result.allPassed=false;try{result.debug=await browser.run('({path:location.pathname,formValid:document.querySelector(".lovea-account-form")?.checkValidity(),submitDisabled:document.querySelector(".lovea-account-submit")?.disabled,alerts:[...document.querySelectorAll("[role=alert]")].map(n=>n.textContent)})');await browser.shot(engine+'-failure');}catch{}save();throw Error(stage+': '+error.message); }
  finally {removeListener();await browser.send('Fetch.disable').catch(()=>{});await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1});
