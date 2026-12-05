const fs = require('node:fs');
const { connect } = require('./browser.cjs');
const routes = ['/ve-lovea', '/', '/mau-thiep', '/bang-gia', '/ho-tro', '/dang-nhap', '/dang-ky', '/huong-dan', '/phap-ly', '/pages'];
const prefix = process.env.QA_BROWSER === 'edge' ? 'edge' : 'chrome';
let stage = 'start';

(async () => {
  const browser = await connect();
  const result = { renders: [], interactions: [], signedIn: [], errors: [] };
  try {
    for (const width of [320, 390, 820, 1024, 1440]) {
      await browser.viewport(width, 900, width < 600);
      await browser.send('Emulation.setTouchEmulationEnabled', { enabled: width <= 820 });
      let reference;
      for (const route of routes) {
        stage = `render ${route} ${width}`;
        await browser.navigate(route, '!!document.querySelector(".lovea-header") && !!document.querySelector("#lovea-main").firstElementChild');
        await browser.until('!document.querySelector("#lovea-main > [role=status]")');
        const metrics = await browser.run(`(() => {
          const node = document.querySelector('.lovea-header');
          const inner = node.querySelector('.lovea-header-inner');
          const nav = node.querySelector('.lovea-desktop-nav');
          const link = nav.querySelector('a');
          const brand = node.querySelector('.lovea-brand');
          const action = node.querySelector('.lovea-header-create');
          const menu = node.querySelector('.lovea-menu-button');
          const box = inner.getBoundingClientRect();
          const visible = [...node.querySelectorAll('a,button')].filter(item => item.getClientRects().length && !item.classList.contains('lovea-skip'));
          return {reference:node.classList.contains('lovea-reference-header'),headerHeight:box.height,brandSize:getComputedStyle(brand).fontSize,brandIconWidth:getComputedStyle(brand.querySelector('svg')).width,navSize:getComputedStyle(link).fontSize,navDisplay:getComputedStyle(nav).display,navPosition:getComputedStyle(nav).position,navPadding:getComputedStyle(link).padding,actionSize:getComputedStyle(action).fontSize,actionRadius:getComputedStyle(action).borderRadius,actionHeight:action.getBoundingClientRect().height,actionDisplay:getComputedStyle(action).display,menuWidth:menu.getBoundingClientRect().width,menuHeight:menu.getBoundingClientRect().height,menuDisplay:getComputedStyle(menu).display,headerFits:box.left>=0&&box.right<=innerWidth,controlsFit:visible.every(item=>{const r=item.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}),noHeaderOverlap:getComputedStyle(nav).display==='none'||(node.querySelector('.lovea-brand-link').getBoundingClientRect().right<=nav.getBoundingClientRect().left&&nav.getBoundingClientRect().right<=node.querySelector('.lovea-header-actions').getBoundingClientRect().left),activeCorrect:[...nav.querySelectorAll('a')].every(item=>item.getAttribute('aria-current')===(location.pathname.startsWith(new URL(item.href).pathname)?'page':null))};
        })()`);
        const geometry = Object.fromEntries(Object.entries(metrics).filter(([key]) => !['headerFits', 'controlsFit', 'noHeaderOverlap', 'activeCorrect'].includes(key)));
        if (!reference) reference = geometry;
        const matchesAbout = JSON.stringify(geometry) === JSON.stringify(reference);
        result.renders.push({ route, width, matchesAbout, ...metrics });
        fs.writeFileSync(__dirname+'/'+prefix+'-render-results.json',JSON.stringify(result.renders,null,2));
        if ([390, 1440].includes(width) && routes.indexOf(route) < 7) await browser.shot(`${prefix}-${route.replaceAll('/', '') || 'home'}-${width}`);
      }
    }

    fs.writeFileSync(__dirname+'/'+prefix+'-render-results.json',JSON.stringify(result.renders,null,2));
    console.log(JSON.stringify({renders:result.renders.length,renderFailures:result.renders.filter(item=>!item.matchesAbout||!item.headerFits||!item.controlsFit||!item.noHeaderOverlap||!item.activeCorrect)}));
    await browser.viewport(390, 900, true);
    await browser.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    for (const route of routes.slice(0, 7)) {
      stage = `menu ${route}`;
      await browser.navigate(route, '!!document.querySelector(".lovea-header")');
      await browser.touch('.lovea-menu-button');
      await browser.until('!!document.querySelector("#lovea-mobile-menu")');
      const opened = await browser.run(`(() => {const node=document.querySelector('#lovea-mobile-menu'),r=node.getBoundingClientRect();return {rows:[...node.querySelectorAll('a,button')].map(item=>({text:item.textContent.trim(),height:item.getBoundingClientRect().height})),width:r.width,fits:r.left>=0&&r.right<=innerWidth,expanded:document.querySelector('.lovea-menu-button').getAttribute('aria-expanded')==='true'};})()`);
      await browser.shot(`${prefix}-menu-${route.replaceAll('/', '') || 'home'}`);
      await browser.press('Escape', 'Escape', 27);
      const escape = await browser.run('!document.querySelector("#lovea-mobile-menu") && document.activeElement.classList.contains("lovea-menu-button")');
      await browser.touch('.lovea-menu-button');
      await browser.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 6, y: 500 }] });
      await browser.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      const outside = await browser.run('!document.querySelector("#lovea-mobile-menu")');
      await browser.touch('.lovea-menu-button');
      await browser.run('const main=document.querySelector("#lovea-main"); main.tabIndex=-1; main.focus()');
      const outsideFocus = await browser.run('!document.querySelector("#lovea-mobile-menu")');
      await browser.touch('.lovea-menu-button');
      await browser.touch('#lovea-mobile-menu a[href="/bang-gia"]');
      await browser.until('location.pathname==="/bang-gia" && !document.querySelector("#lovea-mobile-menu")');
      const routeClosed = true;
      result.interactions.push({ route, popupFits:opened.fits, popupWidth:opened.width, expanded:opened.expanded, touchRows:opened.rows.every(item=>item.height>=44), items:opened.rows.map(item=>item.text), escape, outside, outsideFocus, routeClosed });
    }

    await browser.viewport(1440, 900, false);
    await browser.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    const endMock = browser.on('Fetch.requestPaused', async event => {
      await browser.send('Fetch.fulfillRequest', { requestId:event.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify({success:true,data:{id:'ui-only',email:'ui-only@lovea.invalid',fullName:'UI preview',role:'USER',planTier:'FREE'}})).toString('base64') });
    });
    await browser.send('Fetch.enable', { patterns:[{urlPattern:'*/api/v1/auth/me'}] });
    await browser.run('localStorage.setItem("tc_auth_token","qa-ui-only")');
    for (const route of ['/', '/ve-lovea', '/dang-nhap', '/bang-gia']) {
      stage = `session ${route}`;
      await browser.navigate(route, '!!document.querySelector(".lovea-session-logout")');
      const top = await browser.run(`(()=>{const h=document.querySelector('.lovea-header'),n=h.querySelector('.lovea-session-logout'),r=n.getBoundingClientRect(),nav=h.querySelector('.lovea-desktop-nav').getBoundingClientRect(),actions=h.querySelector('.lovea-header-actions').getBoundingClientRect();return {color:getComputedStyle(n).color,height:r.height,fits:r.right<=innerWidth&&r.left>=0,noOverlap:nav.right<=actions.left,dark:h.classList.contains('lovea-catalog-header')}})()`);
      if (top.dark) {
        await browser.run('scrollTo({top:600,behavior:"instant"})');
        await browser.until('document.querySelector(".lovea-header").dataset.scrolled==="true"');
        await browser.shot(`${prefix}-scrolled-${route.replaceAll('/', '') || 'home'}`);
      }
      const paperColor = await browser.run('getComputedStyle(document.querySelector(".lovea-session-logout")).color');
      result.signedIn.push({route,topColor:top.color,topReadable:top.color===(top.dark?'rgb(255, 244, 231)':'rgb(121, 12, 36)'),paperReadable:paperColor==='rgb(121, 12, 36)',target:top.height>=44,fits:top.fits,noOverlap:top.noOverlap});
    }
    await browser.run('localStorage.removeItem("tc_auth_token")');
    endMock(); await browser.send('Fetch.disable');
    result.errors = browser.exceptions;
    result.allPassed = result.renders.every(item=>item.matchesAbout&&item.reference&&item.headerFits&&item.controlsFit&&item.noHeaderOverlap&&item.activeCorrect) && result.interactions.every(item=>item.popupFits&&item.popupWidth===240&&item.expanded&&item.touchRows&&item.escape&&item.outside&&item.outsideFocus&&item.routeClosed) && result.signedIn.every(item=>item.topReadable&&item.paperReadable&&item.target&&item.fits&&item.noOverlap) && result.errors.length===0;
    fs.writeFileSync(__dirname+'/'+prefix+'-results.json',JSON.stringify(result,null,2));
    console.log(JSON.stringify({renders:result.renders.length,renderFailures:result.renders.filter(item=>!item.matchesAbout||!item.headerFits||!item.controlsFit||!item.noHeaderOverlap||!item.activeCorrect),interactions:result.interactions,signedIn:result.signedIn,errors:result.errors,allPassed:result.allPassed}));
    if (!result.allPassed) process.exitCode=1;
  } finally { await browser.close(); }
})().catch(error=>{console.error(stage+': '+error.message);process.exitCode=1});
