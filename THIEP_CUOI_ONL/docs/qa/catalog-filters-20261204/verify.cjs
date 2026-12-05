const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { ensureChrome, stopChrome } = require('../../../tests/layout-qa/chrome-harness');
const out = path.resolve(process.env.QA_OUTPUT_DIR || __dirname);
const frontendUrl = process.env.BASE_URL || 'http://127.0.0.1:5183';
fs.mkdirSync(out, { recursive: true });
const report = { checks: [], captures: [], exceptions: [] };
const check = (name, condition) => { assert(condition, name); report.checks.push(name); };
(async () => {
  await ensureChrome();
  const base = 'http://127.0.0.1:9333';
  const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') report.exceptions.push(message.params.exceptionDetails.text);
    const item = pending.get(message.id);
    if (item) { clearTimeout(item.timer); pending.delete(message.id); message.error ? item.reject(message.error) : item.resolve(message.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id; const timer = setTimeout(() => reject(Error(method)), 20000);
    pending.set(n, { resolve, reject, timer }); ws.send(JSON.stringify({ id: n, method, params }));
  });
  const run = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const until = async expression => {
    for (let n = 0; n < 100; n++) { if (await run(expression)) { await new Promise(r => setTimeout(r, 100)); return; } await new Promise(r => setTimeout(r, 50)); }
    throw Error('Timeout: ' + expression);
  };
  const navigate = async query => {
    await run('window.__qaPreviousDocument=true');
    await send('Page.navigate', { url: frontendUrl + '/mau-thiep' + (query || '') });
    await until('!window.__qaPreviousDocument && !!document.querySelector(".lovea-filter-results")');
    await run('document.fonts.ready');
  };
  const viewport = (width, height = 1000) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 701 });
  const click = selector => run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const count = () => run('Number(document.querySelector(".lovea-filter-results strong").textContent)');
  const select = (label, value) => run(`(()=>{const s=document.querySelector('select[aria-label="${label}"]');s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const screenshot = async name => {
    await run('window.scrollTo(0, document.querySelector(".lovea-catalog-filters").getBoundingClientRect().top + window.scrollY - 100)');
    await run('Promise.all([...document.querySelectorAll(".lovea-filter-posters img")].map(img=>img.decode().catch(()=>{})))');
    await new Promise(r => setTimeout(r, 250));
    const image = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(image.data, 'base64')); report.captures.push(name + '.png');
  };
  try {
    await send('Page.enable'); await send('Runtime.enable'); await viewport(1440); await navigate();
    check('Initial total 157, eight style choices, 18 cards', await count() === 157 && await run('document.querySelectorAll(".lovea-filter-styles button").length===8 && document.querySelectorAll(".lovea-catalog-card").length===18'));
    await screenshot('desktop-1440');
    if(await run('!!document.querySelector(".lovea-filter-posters")')) {
      report.posterByStyle=[];
      for(let index=1; index<=8; index++) {
        await click(`.lovea-filter-styles button:nth-child(${index})`);
        await new Promise(r=>setTimeout(r,120));
        await run('Promise.all([...document.querySelectorAll(".lovea-filter-posters img")].map(img=>img.decode().catch(()=>{})))');
        const posters=await run('[...document.querySelectorAll(".lovea-filter-posters img")].map(img=>({src:img.getAttribute("src"),loaded:img.naturalWidth>0,fit:getComputedStyle(img).objectFit}))');
        report.posterByStyle.push({index,posters});
        check(`Style ${index}: two loaded uncropped non-cover images`,posters.length===2&&posters.every(p=>p.loaded&&p.fit==='contain'&&!p.src.includes('/covers/')));
      }
      await click('.lovea-filter-reset');await until('!location.search');
    }
    await click('.lovea-filter-styles button:nth-child(2)'); await until('location.search.includes("style=ROMANTIC")');
    check('Romantic style filters 34 templates and exposes removable condition', await count() === 34 && await run('document.querySelectorAll(".lovea-filter-active button").length===1'));
    await click('.lovea-filter-reset'); await until('!location.search');
    const raw = require('../../../fe/web/src/services/fullTemplateCatalog.json').filter(t => t.eventType === 'WEDDING');
    await click('.lovea-filter-swatch:nth-child(2)'); await until('location.search.includes("color=DO_HY")');
    check('Red palette filters matching data', await count() === raw.filter(t => t.colorTag === 'DO_HY').length);
    check('Palette selection has non-color state', await run('!!document.querySelector(".lovea-filter-swatch[aria-pressed=true] span svg")'));
    await select('Hi\u1ec7u \u1ee9ng m\u1edf thi\u1ec7p', 'ENVELOPE'); await until('location.search.includes("effect=ENVELOPE")');
    check('Color and effect combine correctly', await count() === raw.filter(t => t.colorTag === 'DO_HY' && t.openingEffectType === 'ENVELOPE').length);
    await select('S\u1eafp x\u1ebfp theo', 'name'); await until('location.search.includes("sort=name")');
    await screenshot('desktop-filtered');
    await click('.lovea-filter-active button'); await until('!location.search.includes("color=")');
    check('Remove one condition preserves others and restores focus', await run('location.search.includes("effect=ENVELOPE") && document.activeElement===document.querySelector(".lovea-filter-styles button")'));
    await click('.lovea-filter-reset'); await until('location.search==="?sort=name"');
    check('Reset keeps selected sort', await count() === 157);
    await click('.lovea-pagination button[aria-label="Trang sau"]'); await until('location.search.includes("page=2")');
    await click('.lovea-filter-styles button:nth-child(2)'); await until('!location.search.includes("page=")');
    check('Changing filters resets pagination', await run('document.querySelector(".lovea-pagination button[aria-current=page]").textContent==="1"'));
    await navigate();
    await run('window.__query=document.querySelector("#lovea-template-query");window.__query.value="CL-122";window.__query.focus()');
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await until('location.search.includes("q=CL-122")');
    check('Enter search retains input node and keyboard focus', await count() === 1 && await run('window.__query===document.activeElement'));
    await run('window.__query.value="z".repeat(120);document.querySelector(".lovea-page-search").requestSubmit()');
    await until('!!document.querySelector(".lovea-empty")');
    check('Empty result with long query stays inside viewport', await count() === 0 && await run('document.documentElement.scrollWidth<=innerWidth'));
    await screenshot('desktop-empty'); await click('.lovea-empty button'); await until('!location.search');
    check('Empty recovery clears search field and returns all templates', await count() === 157 && await run('document.querySelector("#lovea-template-query").value===""'));
    for (const width of [320, 390, 768, 1024, 1440]) {
      await viewport(width); await navigate();
      check(`Viewport ${width}: no document overflow`, await run('document.documentElement.scrollWidth<=innerWidth'));
      check(`Viewport ${width}: filter control target sizes`, await run('[...document.querySelectorAll(".lovea-catalog-filters button,.lovea-catalog-filters select")].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height>=43.5)'));
      check(`Viewport ${width}: style font >=14px`, await run('parseFloat(getComputedStyle(document.querySelector(".lovea-filter-styles button")).fontSize)>=14'));
      if (width < 701) {
        check(`Viewport ${width}: extra filters collapsed`, await run('getComputedStyle(document.querySelector(".lovea-filter-options")).display==="none"'));
        await run('document.querySelector(".lovea-filter-toggle").focus()');
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
        await until('document.querySelector(".lovea-filter-toggle").getAttribute("aria-expanded")==="true"');
        check(`Viewport ${width}: Space expands options`, await run('getComputedStyle(document.querySelector(".lovea-filter-options")).display==="grid"'));
        await screenshot(`mobile-${width}-expanded`);
        await send('Emulation.setTouchEmulationEnabled', { enabled: true });
        const rect=await run('(()=>{const r=document.querySelector(".lovea-filter-toggle").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
        await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await until('document.querySelector(".lovea-filter-toggle").getAttribute("aria-expanded")==="false"');
        check(`Viewport ${width}: tap collapses options`, true);
        await screenshot(`mobile-${width}-collapsed`);
        await navigate('?style=MINIMALIST');
        check(`Viewport ${width}: URL-selected last style is visible in rail`, await run('(()=>{const r=document.querySelector(".lovea-filter-styles").getBoundingClientRect();const b=document.querySelector(".lovea-filter-styles button[aria-pressed=true]").getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1})()'));
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await run('document.querySelector(".lovea-filter-styles button[aria-pressed=true]").focus({preventScroll:true})');
        check(`Viewport ${width}: keyboard focus ring fits inside scrolling rail`, await run('(()=>{const r=document.querySelector(".lovea-filter-styles").getBoundingClientRect();const b=document.activeElement.getBoundingClientRect();return b.left-6>=r.left&&b.right+6<=r.right})()'));
        await screenshot(`mobile-${width}-focus`);
      } else await screenshot(`viewport-${width}`);
    }
    await viewport(720); await navigate();
    check('200% desktop zoom equivalent viewport has no overflow', await run('document.documentElement.scrollWidth<=innerWidth'));
    await navigate('?style=invalid&color=invalid&effect=invalid&sort=invalid&page=999');
    check('Invalid URL filters safely fall back and page clamps', await count() === 157 && await run('document.querySelectorAll(".lovea-catalog-card").length===13'));
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    check('Reduced motion disables filter transitions', await run('getComputedStyle(document.querySelector(".lovea-filter-swatch span")).transitionDuration==="0s"'));
    check('No browser JavaScript exceptions', report.exceptions.length === 0);
    report.status='passed';
  } finally {
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
    ws.close();await fetch(base+'/json/close/'+tab.id);stopChrome();
  }
  console.log(JSON.stringify({status:report.status,checks:report.checks.length,captures:report.captures.length}));
})().catch(e=>{console.error(e);stopChrome();process.exit(1)});
