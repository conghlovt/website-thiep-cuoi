const fs = require('node:fs');
const { connect } = require('./browser.cjs');
const engine = process.env.QA_BROWSER === 'edge' ? 'edge' : 'chrome';
const report = { engine, fixtureDisclosure:'Only final authenticated avatar case intercepts /api/v1/auth/me with QA-only user and initials; all public route/menu/logo checks use the actual app and API.', checks:[], layouts:[], exceptions:[] };
const file = __dirname + `/regression-${engine}.json`;
const save = () => fs.writeFileSync(file, JSON.stringify(report, null, 2));
const check = (name, passed, details) => { report.checks.push({ name, passed:!!passed, ...(details ? { details } : {}) }); save(); };

(async () => {
  const browser = await connect(); let remove;
  try {
    for (const width of [1440,390]) {
      await browser.viewport(width,1000,width<600);
      await browser.send('Emulation.setTouchEmulationEnabled',{enabled:width<600});
      for (const route of ['/ve-lovea','/mau-thiep','/bang-gia','/ho-tro','/dang-nhap']) {
        await browser.navigate(route,'!!document.querySelector(".lovea-header") && !!document.querySelector("h1")');
        await browser.wait(150);
        const metrics = await browser.run(`(()=>{const header=document.querySelector('.lovea-header'),logo=header.querySelector('.lovea-brand-link'),r=logo.getBoundingClientRect(),h=header.getBoundingClientRect();const desktop=header.querySelector('.lovea-desktop-nav');return{route:location.pathname,width:innerWidth,pageWidth:document.documentElement.scrollWidth,logoHref:logo.getAttribute('href'),logoText:logo.innerText,logoRect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},headerHeight:h.height,noOverflow:document.documentElement.scrollWidth<=innerWidth,logoFits:r.left>=0&&r.right<=innerWidth&&r.top>=h.top-1&&r.bottom<=h.bottom+1,noHomeEntry:![...desktop.querySelectorAll('a')].some(a=>a.textContent.trim()==='Trang chủ')}})()`);
        report.layouts.push(metrics);
        check(`shared header logo fits ${route} ${width}`,metrics.noOverflow&&metrics.logoFits&&metrics.logoHref==='/'&&metrics.noHomeEntry,metrics);
      }
    }
    await browser.viewport(390,1000,true);
    await browser.navigate('/','!!document.querySelector(".lovea-home-reference")');
    await browser.touch('.lovea-menu-button');
    await browser.until('!!document.querySelector(".lovea-mobile-nav")');
    const menu = await browser.run(`(()=>{const n=document.querySelector('.lovea-mobile-nav'),r=n.getBoundingClientRect();return{expanded:document.querySelector('.lovea-menu-button').getAttribute('aria-expanded')==='true',links:[...n.querySelectorAll('a')].map(a=>({text:a.textContent.trim(),href:a.getAttribute('href')})),fits:r.left>=0&&r.right<=innerWidth}})()`);
    check('Home mobile menu opens with four public sections and no Home entry',menu.expanded&&menu.fits&&['/ve-lovea','/mau-thiep','/bang-gia','/ho-tro'].every(h=>menu.links.some(a=>a.href===h))&&!menu.links.some(a=>a.text==='Trang chủ'),menu);
    await browser.press('Escape','Escape',27);
    check('Home mobile Escape closes menu and returns focus',await browser.run('!document.querySelector(".lovea-mobile-nav")&&document.activeElement.classList.contains("lovea-menu-button")'));
    await browser.touch('.lovea-menu-button');await browser.until('!!document.querySelector(".lovea-mobile-nav")');
    await browser.touch('.lovea-mobile-nav a[href="/ve-lovea"]');
    await browser.until('location.pathname==="/ve-lovea"&&!!document.querySelector(".about-hero")&&!document.querySelector(".lovea-mobile-nav")');
    check('Home mobile menu navigates to About and closes',await browser.run('!document.querySelector(".lovea-mobile-nav")&&!!document.querySelector(".about-hero")'));
    for (const width of [390,1440]) {
      await browser.viewport(width,1000,width<600);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:width<600});
      await browser.navigate('/ve-lovea','!!document.querySelector(".about-hero")');
      await browser.run('window.scrollTo({top:900,behavior:"instant"})');await browser.wait(100);
      if(width<600) await browser.touch('.lovea-brand-link');
      else { const p=await browser.run('(()=>{const r=document.querySelector(".lovea-brand-link").getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()');for(const type of ['mousePressed','mouseReleased'])await browser.send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...p}); }
      await browser.until('location.pathname==="/"&&!!document.querySelector(".lovea-home-reference")');
      await browser.wait(250);
      check(`About logo returns to Home top ${width}`,await browser.run('location.pathname==="/"&&scrollY<2'));
    }
    // Isolated synthetic account: never uses a real token, identity, profile photo or provider consent.
    remove=browser.on('Fetch.requestPaused',event=>{void browser.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify({success:true,data:{id:'66666666-6666-4666-8666-666666666666',email:'qa-home-menu@lovea.invalid',fullName:'Tài khoản QA',role:'USER',planTier:'FREE',googleLinked:true,avatarUrl:null}})).toString('base64')});});
    await browser.send('Fetch.enable',{patterns:[{urlPattern:'http://localhost:5183/api/v1/auth/me'}]});
    await browser.run('localStorage.setItem("tc_auth_token","qa-home-menu-only");window.dispatchEvent(new Event("lovea-session-change"))');
    await browser.until('!!document.querySelector(".account-menu-trigger")');
    await browser.run('document.querySelector(".account-menu-trigger").focus()');await browser.press('Enter','Enter',13);
    await browser.until('!!document.querySelector(".account-menu-popover")');
    const account=await browser.run(`(()=>{const p=document.querySelector('.account-menu-popover');return{links:[...p.querySelectorAll('nav a')].map(a=>[a.textContent.trim(),a.getAttribute('href')]),googleRefresh:p.querySelector('.account-menu-google')?.getAttribute('href'),noExcluded:!/Credit AI|Video dạm ngõ|Màn hình LED|Quà tặng/.test(p.textContent),initials:!document.querySelector('.account-menu-trigger img')&&document.querySelector('.account-menu-trigger').textContent.includes('TQ')}})()`);
    const expected=[['Tổng quan','/dashboard'],['Thiệp của tôi','/dashboard/invitations'],['Mẫu yêu thích','/dashboard/favorites'],['Tạo thiệp mới','/mau-thiep'],['Thông tin cá nhân','/dashboard/profile'],['Gói dịch vụ của tôi','/dashboard/plans'],['Hướng dẫn','/huong-dan']];
    check('Authenticated Home avatar retains seven requested menu routes and Google refresh',JSON.stringify(account.links)===JSON.stringify(expected)&&account.googleRefresh==='/oauth2/authorization/google'&&account.noExcluded&&account.initials,account);
    await browser.press('Escape','Escape',27);
    check('Authenticated Home avatar Escape returns focus',await browser.run('!document.querySelector(".account-menu-popover")&&document.activeElement.classList.contains("account-menu-trigger")'));
    report.exceptions=browser.exceptions;report.allPassed=report.checks.every(c=>c.passed)&&report.exceptions.length===0;save();
    console.log(JSON.stringify({engine,checks:report.checks.length,failed:report.checks.filter(c=>!c.passed),exceptions:report.exceptions,allPassed:report.allPassed}));
    if(!report.allPassed)process.exitCode=1;
  } catch(error) {report.failure=error.message;report.allPassed=false;report.exceptions=browser.exceptions;save();throw error;}
  finally {await browser.run('localStorage.removeItem("tc_auth_token")').catch(()=>{});remove?.();await browser.send('Fetch.disable').catch(()=>{});await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1});
