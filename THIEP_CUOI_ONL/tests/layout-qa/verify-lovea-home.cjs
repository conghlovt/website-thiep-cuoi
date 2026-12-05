const fs = require('fs');
const assert = require('node:assert/strict');
const { ensureChrome, CDP_PORT } = require('./chrome-harness');
const output = 'specs/085-lovea-introduction/implementation';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  await ensureChrome();
  const base = `http://127.0.0.1:${CDP_PORT}`;
  const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => ws.onopen = resolve);
  let id = 0; const pending = new Map(); const errors = []; const navigations = [];
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Page.navigatedWithinDocument') navigations.push(message.params.url);
    if (message.id) { pending.get(message.id)?.(message.result); pending.delete(message.id); }
  };
  const send = (method, params = {}) => new Promise(resolve => { pending.set(++id, resolve); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result?.value;
  };
  const until = async expression => {
    for (let i = 0; i < 250; i++) { if (await run(expression)) return; await pause(80); }
    throw Error('Timed out: ' + expression);
  };
  const visit = async (path, ready = `!!document.querySelector('.lovea-marketing h1')`) => { await send('Page.navigate', { url: 'http://127.0.0.1:5173' + path }); await until(ready); await run('document.fonts.ready'); };
  const point = async selector => {
    await run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`); await pause(100);
    return run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  };
  const click = async (selector, touch = false) => {
    const p = await point(selector);
    if (touch) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await pause(80); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 }); }
    await pause(180);
  };
  const key = async (selector, key, code, value) => {
    await send('Page.bringToFront');
    await run(`document.querySelector(${JSON.stringify(selector)}).focus()`);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: value, ...(key === 'Enter' ? { text: '\r' } : {}) });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: value }); await pause(150);
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Page.bringToFront');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  fs.mkdirSync(output, { recursive: true }); const checks = [];

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, mobile: false, deviceScaleFactor: 1 });
  await visit('/');
  assert.equal(await run(`document.title.endsWith('| Lovea')`), true);
  assert.equal(await run(`document.querySelector('meta[property="og:site_name"]').content`), 'Lovea');
  assert.equal(await run(`document.body.innerText.includes('CineLove')`), false);
  assert.equal(await run(`new Set([...document.querySelectorAll('[data-lovea-region]')].map(e=>e.dataset.loveaRegion)).size`), 13);
  assert.equal(await run(`document.querySelectorAll('video,iframe').length`), 0);
  assert.equal(await run(`document.querySelectorAll('.lovea-price-card').length`), 3);
  assert.equal(await run(`document.querySelector('.lovea-about-facts strong').innerText`), '157');
  checks.push('13 regions; Lovea title/OG; verified count; 3 prices; no video/iframe autoplay');

  await key('.lovea-cinema-view-switch button:last-child', ' ', 'Space', 32);
  assert.equal(await run(`document.querySelector('.lovea-cinema-frame').dataset.view`), 'invitation');
  assert.equal(await run(`document.querySelector('.lovea-cinema-invitation').getAttribute('aria-hidden')`), 'false');
  assert.equal(await run(`getComputedStyle(document.querySelector('.lovea-cinema-invitation')).opacity`), '1');
  await key('.lovea-cinema-view-switch button:first-child', 'Enter', 'Enter', 13);
  assert.equal(await run(`document.querySelector('.lovea-cinema-frame').dataset.view`), 'story');
  checks.push('Cinematic hero Space/Enter toggles actual cover/photo with announced state under reduced motion');

  await run(`document.querySelector('#lovea-guest-name').focus()`);
  await send('Input.insertText', {text:'Khách thử & gia đình 087'});
  await until(`document.querySelector('.lovea-guest-recipient').innerText==='Khách thử & gia đình 087'`);
  assert.equal(await run(`Object.values(localStorage).some(value=>value.includes('Khách thử & gia đình 087'))`), false);
  await click('.lovea-guest-input button');
  assert.equal(await run(`document.querySelector('#lovea-guest-name').value`), '');
  assert.equal(await run(`document.querySelector('.lovea-guest-recipient').innerText`), 'Bạn và người thương');
  checks.push('Controlled guest-name illustration updates, escapes text, resets and does not persist the demo name');

  await key('.lovea-faq summary', ' ', 'Space', 32);
  assert.equal(await run(`document.querySelector('.lovea-faq details').open`), true);
  await key('.lovea-faq summary', ' ', 'Space', 32);
  assert.equal(await run(`document.querySelector('.lovea-faq details').open`), false);
  checks.push('FAQ toggles with Space');

  await key('#lovea-step-1', ' ', 'Space', 32);
  assert.equal(await run(`document.querySelector('#lovea-step-1').getAttribute('aria-expanded')`), 'true');
  assert.ok(await run(`document.querySelector('#lovea-step-detail').innerText.includes('Thay ảnh')`));
  await key('#lovea-step-3', 'Enter', 'Enter', 13);
  assert.equal(await run(`document.querySelector('#lovea-step-detail a').getAttribute('href')`), '/pages');
  await key('#lovea-step-0', 'Enter', 'Enter', 13);
  assert.equal(await run(`document.querySelectorAll('.lovea-step[aria-expanded="true"]').length`), 1);
  checks.push('Process steps support Space/Enter, repeat activation and correct contextual destination');

  await click('.lovea-guide');
  await until(`location.pathname==='/huong-dan'&&document.body.innerText.includes('Cẩm nang cách viết lời mời cưới')`);
  checks.push('Guide card opens the actual selected article');
  await key('header .lovea-brand-link', 'Enter', 'Enter', 13);
  await until(`location.pathname==='/'&&!!document.querySelector('.lovea-marketing')`);
  await run('scrollTo(0,document.documentElement.scrollHeight)');
  await key('header .lovea-brand-link', 'Enter', 'Enter', 13);
  await until('scrollY<5'); checks.push('Logo Enter returns home and top on same route');

  await click('.lovea-cinema-hero .lovea-button--outline');
  await until(`location.pathname==='/template/thiep-cuoi-122/preview'&&document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover]')`);
  assert.equal(await run(`document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`), false);
  const coverButton = await run(`(()=>{const f=document.querySelector('iframe'),e=f.contentDocument.querySelector('.v5-open'),r=e.getBoundingClientRect(),p=f.getBoundingClientRect();return{x:p.x+(r.x+r.width/2)*p.width/f.clientWidth,y:p.y+(r.y+r.height/2)*p.height/f.clientHeight}})()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...coverButton, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...coverButton, button: 'left', clickCount: 1 });
  await until(`document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`);
  checks.push('Hero opens CL122; cover waits for real activation and finishes opening');

  await visit('/'); await click('.lovea-template-select');
  await until(`(location.pathname.startsWith('/editor/')||location.pathname.startsWith('/editor-template/'))&&document.body.innerText.includes('Lưu nháp')`);
  assert.ok(navigations.some(url => url.includes('/editor-template/cl-thiep-cuoi-122')));
  checks.push('Use-template action opens the actual CL122 editor; no publication performed');

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, mobile: true, deviceScaleFactor: 1 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await visit('/'); await click('.lovea-menu-button', true);
  assert.equal(await run(`document.querySelector('.lovea-menu-button').getAttribute('aria-expanded')`), 'true');
  await key('.lovea-menu-button', 'Escape', 'Escape', 27);
  assert.equal(await run(`document.querySelector('.lovea-menu-button').getAttribute('aria-expanded')`), 'false');
  assert.equal(await run(`document.activeElement===document.querySelector('.lovea-menu-button')`), true);
  await key('.lovea-menu-button', ' ', 'Space', 32);
  assert.equal(await run(`document.querySelector('.lovea-menu-button').getAttribute('aria-expanded')`), 'true');
  await click('.lovea-mobile-nav a[href="/ve-lovea"]', true);
  await until(`location.pathname==='/ve-lovea'&&!document.querySelector('.lovea-mobile-nav')`);
  checks.push('Mobile touch menu; Space opens; Escape closes/returns focus; standalone About route closes menu');

  await visit('/');
  await click('.lovea-collection-controls button:last-child', true);
  assert.ok(await run(`document.querySelector('.lovea-gallery-description').innerText.includes('02 / 04')`));
  await key('.lovea-gallery-stage', 'ArrowRight', 'ArrowRight', 39);
  assert.ok(await run(`document.querySelector('.lovea-gallery-description').innerText.includes('03 / 04')`));
  await key('.lovea-gallery-stage', 'End', 'End', 35);
  await until(`document.querySelector('.lovea-collection-controls button:last-child').disabled`);
  assert.equal(await run(`document.querySelector('.lovea-collection-controls button:first-child').disabled`), false);
  await key('.lovea-gallery-stage', 'Home', 'Home', 36);
  assert.ok(await run(`document.querySelector('.lovea-gallery-description').innerText.includes('01 / 04')`));
  checks.push('Gallery touch control, ArrowRight, Home/End update selection and boundary controls under reduced motion');
  const swipe = await point('.lovea-gallery-stage');
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{x:swipe.x+60,y:swipe.y}] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{x:swipe.x-60,y:swipe.y}] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await until(`document.querySelector('.lovea-gallery-description').innerText.includes('02 / 04')`);
  await pause(900);
  assert.ok(await run(`document.querySelector('.lovea-gallery-description').innerText.includes('02 / 04')`));
  await key('.lovea-gallery-index button:last-child', ' ', 'Space', 32);
  await until(`document.querySelector('.lovea-gallery-description').innerText.includes('04 / 04')`);
  await click('.lovea-gallery-footer .lovea-button--outline');
  await until(`location.pathname==='/template/thiep-cuoi-149/preview'`);
  checks.push('Real horizontal swipe selects one card; no autoplay; selected CL149 preview opens correct route');

  await send('Network.setBlockedURLs', { urls: ['*images/covers/v5/CL122/*'] });
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await visit('/'); await until(`document.querySelectorAll('.lovea-image-fallback').length>=2`);
  assert.ok(await run(`!!document.querySelector('.lovea-cinema-hero .lovea-button')`));
  assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`), false);
  const failureShot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  fs.writeFileSync(output + '/image-fallback-390.jpg', Buffer.from(failureShot.data, 'base64'));
  checks.push('Blocked images use fallback; CTA remains usable; no horizontal overflow');
  await send('Network.setBlockedURLs', { urls: [] }); await send('Network.setCacheDisabled', { cacheDisabled: false });
  assert.deepEqual(errors, []);
  fs.writeFileSync(output + '/interaction-checks.json', JSON.stringify({ checks, errors, reducedMotion: true, publicationPerformed: false }, null, 2));
  console.log('PASS', checks.length, 'end-to-end checks; no runtime exceptions');
  ws.close(); await fetch(base + '/json/close/' + tab.id);
})();
