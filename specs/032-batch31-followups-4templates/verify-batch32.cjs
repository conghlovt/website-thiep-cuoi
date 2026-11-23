const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('d:/developer/Website/THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5191;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.join(__dirname, 'screenshots_final');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await pause(250);
  }
  throw new Error('Server timeout: ' + url);
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const server = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: FRONTEND,
    stdio: 'ignore',
  });
  await waitForServer(`${BASE}/mau-thiep/cinelove`);
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let seq = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    const p = pending.get(m.id);
    if (p) {
      pending.delete(m.id);
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
    }
  };
  await new Promise((r) => { ws.onopen = r; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++seq, { resolve, reject });
    ws.send(JSON.stringify({ id: seq, method, params }));
  });
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result?.value;
  };
  const wait = async (expr, max = 140) => {
    for (let i = 0; i < max; i++) {
      if (await evalJs(expr)) return;
      await pause(100);
    }
    throw new Error('Timeout waiting for: ' + expr);
  };
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, name + '.png'), Buffer.from(r.data, 'base64'));
  };

  const results = {
    mobile390: {},
    desktop1280: {},
    catalogHoverCL018: null,
    consoleErrors: [],
  };

  try {
    await send('Page.enable');
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') {
        results.consoleErrors.push(m.params.exceptionDetails?.text || 'exception');
      }
    });

    async function inspectTemplate(slug, targetNodeId, shotName, assertFnJs) {
      await send('Page.navigate', { url: `${BASE}/preview/${slug}` });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="${slug}"]')`);
      await pause(550);
      // Open envelope / curtain if present (especially CL-041 animated envelope DJpDZITzxk)
      await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const b = d.querySelector('.envelope-container, .cl-curtain-badge, .card-opening-container, [data-cl-open-trigger]');
        if (b && d.documentElement.dataset.clCoverOpen !== 'true') {
          try { b.click(); } catch {}
        }
      })()`);
      await pause(800);

      // Sweep scroll from top to bottom so reveals finish
      const totalH = await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const r = d.querySelector('[data-autoscroll-root]');
        return r ? r.scrollHeight : 4000;
      })()`);
      for (let y = 0; y <= totalH; y += 520) {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${y}`);
        await pause(120);
      }

      // Scroll directly to target band
      await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const r = d.querySelector('[data-autoscroll-root]');
        const el = d.querySelector('[data-node-id="${targetNodeId}"]');
        if (r && el) {
          const rect = el.getBoundingClientRect();
          r.scrollTop = Math.max(0, r.scrollTop + rect.top - 220);
        }
      })()`);
      await pause(850);

      const data = await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const w = d.defaultView;
        const brokenImgs = [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src') || 'empty');
        const hOverflow = document.documentElement.scrollWidth > window.innerWidth + 4 || d.documentElement.scrollWidth > d.documentElement.clientWidth + 4;
        const specific = (${assertFnJs})(d, w);
        return { brokenImgs, hOverflow, ...specific };
      })()`);
      await shot(shotName);
      return data;
    }

    const assertCL041 = `(d, w) => {
      const poem = d.querySelector('[data-node-id="cE-m8sQEzQ"]');
      const cd = d.querySelector('[data-node-id="AkHJ6zTISE"]');
      const photo = d.querySelector('[data-node-id="Esgo6wZlhK"]');
      const pr = poem?.getBoundingClientRect();
      const cr = cd?.getBoundingClientRect();
      const lr = photo?.getBoundingClientRect();
      return {
        poemText: poem?.innerText?.replace(/\\s+/g, ' ').trim(),
        hasFixedLangDong: Boolean(poem?.innerText?.includes('lắng đọng')),
        cdRect: cr ? { w: Math.round(cr.width), h: Math.round(cr.height), top: Math.round(cr.top), bottom: Math.round(cr.bottom) } : null,
        isHorizontal: Boolean(cr && cr.width > cr.height * 2.5),
        overlapsPoem: Boolean(pr && cr && pr.bottom > cr.top - 10),
        overlapsLakePhoto: Boolean(cr && lr && cr.bottom > lr.top - 10),
        lakeTop: lr ? Math.round(lr.top) : null,
      };
    }`;

    const assertCL014 = `(d, w) => {
      const en = d.querySelector('[data-node-id="SGrhJTolzD"]');
      const tTop = d.querySelector('[data-node-id="t2RvsxEB6l"]');
      const poemAbove = d.querySelector('[data-node-id="oMnqoob6U2"]');
      const tBot = d.querySelector('[data-node-id="_q-tp6gcks"]');
      const pL = d.querySelector('[data-node-id="T5FsV-SyJ8"]');
      const pR = d.querySelector('[data-node-id="a-aSppPvUs"]');
      const cap = d.querySelector('[data-node-id="4IaiNBtRq7"]');
      const rect = (el) => el ? (() => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), cx: Math.round((r.left + r.right) / 2) }; })() : null;
      const hit = (a, b) => Boolean(a && b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1);
      const rEn = rect(en), rTop = rect(tTop), rPoem = rect(poemAbove), rBot = rect(tBot), rPL = rect(pL), rPR = rect(pR), rCap = rect(cap);
      const cxs = [rEn?.cx, rTop?.cx, rPoem?.cx].filter(x => typeof x === 'number');
      return {
        enTextFixed: Boolean(en && !en.innerText?.includes('you.y')),
        tTopText: tTop?.innerText?.trim(),
        centerAlignedDelta: cxs.length === 3 ? Math.max(...cxs) - Math.min(...cxs) : null,
        poemClearsPhotos: Boolean(rPoem && rPL && rPoem.bottom <= rPL.top - 12),
        tBotText: tBot?.innerText?.replace(/\\n+/g, ' / ').trim(),
        tBotRect: rBot,
        overlapsLeftPhoto: hit(rBot, rPL),
        overlapsRightPhoto: hit(rBot, rPR),
        overlapsPhotos: hit(rBot, rPL) || hit(rBot, rPR),
        overlapsNextText: hit(rBot, rCap),
      };
    }`;

    const assertCL010 = `(d, w) => {
      const fL = d.querySelector('[data-node-id="bhsE7hftyw"]');
      const iL = d.querySelector('[data-node-id="N4k4bH1Pms"]');
      const tL = d.querySelector('[data-node-id="BFqJqd08hy"]');
      const fR = d.querySelector('[data-node-id="AHOnPKACSW"]');
      const iR = d.querySelector('[data-node-id="bsT8vQdCS3"]');
      const tR = d.querySelector('[data-node-id="JHg6wqiO7F"]');
      const rect = (el) => el ? (() => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })() : null;
      const rfL = rect(fL), riL = rect(iL), rtL = rect(tL);
      const rfR = rect(fR), riR = rect(iR), rtR = rect(tR);
      return {
        leftFrame: rfL,
        leftIcon: riL,
        leftText: rtL,
        leftTextInsideFrame: Boolean(rfL && rtL && rtL.left >= rfL.left && rtL.right <= rfL.right + 1),
        leftClearsIcon: Boolean(riL && rtL && rtL.left >= riL.right - 2),
        rightFrame: rfR,
        rightIcon: riR,
        rightText: rtR,
        rightTextInsideFrame: Boolean(rfR && rtR && rtR.left >= rfR.left && rtR.right <= rfR.right + 1),
        rightClearsIcon: Boolean(riR && rtR && rtR.left >= riR.right - 2),
      };
    }`;

    const assertCL018 = `(d, w) => {
      const cal = d.querySelector('[data-node-id="f6ZwczMyi0"]');
      const inner = cal?.querySelector('[data-transition-key] > div');
      const day20 = cal?.querySelector('.colorF');
      return {
        outerOpacity: cal ? w.getComputedStyle(cal).opacity : null,
        innerOpacity: inner ? w.getComputedStyle(inner).opacity : null,
        innerBg: inner ? w.getComputedStyle(inner).backgroundColor : null,
        day20Color: day20 ? w.getComputedStyle(day20).color : null,
      };
    }`;

    // 1. Mobile 390x844
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    results.mobile390['CL-041'] = await inspectTemplate('thiep-cuoi-41', 'cE-m8sQEzQ', 'after_cl41_390', assertCL041);
    results.mobile390['CL-014'] = await inspectTemplate('thiep-cuoi-14', 't2RvsxEB6l', 'after_cl14_390', assertCL014);
    results.mobile390['CL-010'] = await inspectTemplate('thiep-cuoi-10', 'BFqJqd08hy', 'after_cl10_390', assertCL010);
    results.mobile390['CL-018'] = await inspectTemplate('thiep-cuoi-18', 'f6ZwczMyi0', 'after_cl18_390', assertCL018);

    // 2. Desktop 1280x800
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    results.desktop1280['CL-041'] = await inspectTemplate('thiep-cuoi-41', 'cE-m8sQEzQ', 'after_cl41_1280', assertCL041);
    results.desktop1280['CL-014'] = await inspectTemplate('thiep-cuoi-14', 't2RvsxEB6l', 'after_cl14_1280', assertCL014);
    results.desktop1280['CL-010'] = await inspectTemplate('thiep-cuoi-10', 'BFqJqd08hy', 'after_cl10_1280', assertCL010);
    results.desktop1280['CL-018'] = await inspectTemplate('thiep-cuoi-18', 'f6ZwczMyi0', 'after_cl18_1280', assertCL018);

    // 3. CL-018 catalog hover regression check on 1280x800
    await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
    await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
    await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
    await pause(120);
    await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
    await send('Input.insertText', { text: 'CL-018' });
    await wait(`Boolean(document.querySelector('[data-template-id="cl-thiep-cuoi-18"]'))`);
    await pause(250);
    await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-18"]').scrollIntoView({ behavior: 'instant', block: 'center' })`);
    await pause(200);
    const box18 = await evalJs(`(() => { const r = document.querySelector('[data-template-id="cl-thiep-cuoi-18"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5, pointerType: 'mouse' });
    await pause(80);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box18.x, y: box18.y, pointerType: 'mouse' });
    await pause(2000);
    results.catalogHoverCL018 = await evalJs(`(() => {
      const card = document.querySelector('[data-template-id="cl-thiep-cuoi-18"]');
      const ifr = card?.querySelector('iframe');
      const d = ifr?.contentDocument;
      const w = d?.defaultView;
      const root = d?.querySelector('[data-autoscroll-root]');
      const bound = d ? [...d.querySelectorAll('[data-cl-animation-bound="true"]')] : [];
      const inView = bound.filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < (w?.innerHeight || 800) && r.width > 2 && r.height > 2; });
      const vis = inView.filter(el => parseFloat(w.getComputedStyle(el).opacity || '1') >= 0.85);
      const brokenImgs = d ? [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length : -1;
      return {
        hasIframe: Boolean(ifr),
        scrollTop: root ? Math.round(root.scrollTop) : 0,
        inViewVisibleRatio: inView.length > 0 ? Number((vis.length / inView.length).toFixed(2)) : 0,
        brokenImgs,
      };
    })()`);

    fs.writeFileSync(path.join(OUT_DIR, 'batch32-results.json'), JSON.stringify(results, null, 2));
    console.log('BATCH32 RESULTS:');
    console.log(JSON.stringify(results, null, 2));
  } finally {
    try { ws.close(); } catch {}
    stopChrome();
    try { execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
  }
})();
