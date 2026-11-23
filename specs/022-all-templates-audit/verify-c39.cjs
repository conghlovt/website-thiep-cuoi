const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5174;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = __dirname;
const pause = ms => new Promise(r => setTimeout(r, ms));

async function waitForServer(url) {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(url); if (r.ok) return; } catch {}
    await pause(250);
  }
  throw new Error('Preview server failed to start');
}

async function main() {
  const server = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: FRONTEND,
    stdio: 'ignore',
  });
  await waitForServer(BASE + '/mau-thiep/cinelove');
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  const writes = [];
  let seq = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === 'Network.requestWillBeSent' && !['GET', 'HEAD', 'OPTIONS'].includes(m.params.request.method)) {
      writes.push({ method: m.params.request.method, url: m.params.request.url });
    }
    const p = pending.get(m.id);
    if (p) { pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  };
  await new Promise(r => { ws.onopen = r; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++seq, { resolve, reject });
    ws.send(JSON.stringify({ id: seq, method, params }));
  });
  const evalJs = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const wait = async (expr, max = 140) => {
    for (let i = 0; i < max; i++) {
      if (await evalJs(expr)) return;
      await pause(100);
    }
    throw new Error('Timeout: ' + expr);
  };
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
  };
  const frameClick = async (frameSel, selector) => {
    await evalJs(`document.querySelector(${JSON.stringify(frameSel)}).contentDocument.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);
    await pause(120);
    const pt = await evalJs(`(() => { const f=document.querySelector(${JSON.stringify(frameSel)}).getBoundingClientRect(), r=document.querySelector(${JSON.stringify(frameSel)}).contentDocument.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:f.left+r.left+r.width/2, y:f.top+r.top+r.height/2}; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...pt });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...pt });
  };

  const results = [];
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });

    // Part 1: C39 Video demo /preview/thiep-cuoi-39 across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + '/preview/thiep-cuoi-39' });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-39"]')`);
      await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
      await pause(1600);
      if (width === 390) await shot('c39-video-demo-390');

      const toolbarHidden = await evalJs(`[...fd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].every(el => {
        const s = fd.defaultView.getComputedStyle(el);
        return s.display === 'none' || s.visibility === 'hidden' || (el.offsetWidth === 0 && el.offsetHeight === 0);
      })`);
      assert.equal(toolbarHidden, true, 'Legacy Cinelove toolbar & pink pill must be hidden in Video demo');

      // Map address & fallback link on C39
      const mapInfo = await evalJs(`(() => {
        const outer = fd.querySelector('[data-node-id="82xck_UfOM"]');
        const iframe = outer?.querySelector('iframe');
        const link = outer?.querySelector('[data-cl-map-address]');
        return { src: iframe?.src || '', text: link?.textContent || '', href: link?.href || '' };
      })()`);
      assert.ok(decodeURIComponent(mapInfo.src).includes('Bãi Cháy'), JSON.stringify(mapInfo));
      assert.ok(mapInfo.text.includes('Bãi Cháy') && mapInfo.href.includes('query='), JSON.stringify(mapInfo));
      if (width === 390) {
        await evalJs(`fd.querySelector('[data-node-id="82xck_UfOM"]').scrollIntoView({block:'center'})`);
        await pause(1300);
        await shot('c39-map-390');
      }

      // Clean images (zero /restored/ for couple photos, all local images loaded, repaired C39 photo used)
      const imgAudit = await evalJs(`(() => {
        const imgs = [...fd.querySelectorAll('img')];
        const broken = imgs.filter(i => (i.getAttribute('src') || '').startsWith('/') && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
        const hasWatermarked = [...fd.querySelectorAll('[style],img')].map(el => (el.getAttribute('style') || '') + ' ' + (el.getAttribute('src') || ''))
          .filter(v => /\\/restored\\//.test(v) && !v.includes('ee967957-18a5-41b2-bbdb-7f13c7c82321'));
        const html = fd.documentElement.innerHTML;
        return { broken, hasWatermarked, hasRepairedV2: html.includes('e0b2f7b75ea3c4d08f32c9ca-v2.webp'), hasOldBroken: html.includes('e0b2f7b75ea3c4d08f32c9ca.webp') };
      })()`);
      assert.deepEqual(imgAudit.broken, []);
      assert.deepEqual(imgAudit.hasWatermarked, []);
      assert.equal(imgAudit.hasRepairedV2, true, JSON.stringify(imgAudit));
      assert.equal(imgAudit.hasOldBroken, false, JSON.stringify(imgAudit));
      if (width === 390) {
        await evalJs(`fd.querySelector('[style*="e0b2f7b75ea3c4d08f32c9ca-v2.webp"]').scrollIntoView({block:'center'})`);
        await pause(1300);
        await shot('c39-repaired-bride-390');
      }

      // RSVP typing, radio, count keyboard, demo guard notice
      await frameClick('iframe', 'input[name="rsvp-name"]');
      await send('Input.insertText', { text: 'Khách mời C39' });
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-name"]').value`), 'Khách mời C39');
      await frameClick('iframe', 'input[name="rsvp-attendance"][value="no"] + span');
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="no"]').checked`), true);
      await frameClick('iframe', 'input[name="rsvp-attendance"][value="yes"] + span');
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="yes"]').checked`), true);
      await frameClick('iframe', '#rsvp-attendee-count');
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      assert.equal(await evalJs(`fd.querySelector('#rsvp-attendee-count').value`), '2');
      await frameClick('iframe', 'form button[type="submit"]');
      await wait(`fd.querySelector('[data-demo-submit-notice]')?.textContent.includes('Đây là bản demo nên không thể gửi thông tin')`);
      if (width === 390) await shot('c39-rsvp-390');

      results.push({ mode: 'video-demo', width, toolbarHidden, mapOk: true, rsvpOk: true });
    }

    // Part 2: C39 Detail modal from /mau-thiep/cinelove across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + '/mau-thiep/cinelove' });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      for (let i = 0; i < 6; i++) {
        if (await evalJs(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-39"]')`)) break;
        await evalJs(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Xem thêm'))?.click()`);
        await pause(120);
      }
      await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-39"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="cl-thiep-cuoi-39"]').click()`);
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      await pause(300);
      await evalJs(`window.dfd = document.querySelector('[data-detail-preview] iframe').contentDocument; window.track = dfd.querySelector('audio'); true`);
      assert.equal(await evalJs(`track.paused`), true);

      const openPt = await evalJs(`(() => { const r=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });
      await wait(`dfd.querySelector('[data-autoscroll-root]').scrollTop > 20 && !track.paused`);
      await wait(`!!document.querySelector('[data-floating-wishes]')`);
      const modalCheck = await evalJs(`(() => {
        const legacyVisible = [...dfd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].some(el => {
          const s = dfd.defaultView.getComputedStyle(el);
          return s.display !== 'none' && s.visibility !== 'hidden' && (el.offsetWidth > 0 || el.offsetHeight > 0);
        });
        const eyeButtons = document.querySelectorAll('[aria-label="Ẩn hiệu ứng lời chúc"], [aria-label="Hiện hiệu ứng lời chúc"]').length;
        const qr = document.querySelector('[role="dialog"] img[alt*="QR"]');
        return {
          legacyVisible,
          eyeButtons,
          qrOk: Boolean(qr && qr.complete && qr.naturalWidth > 0 && qr.src.startsWith('data:image/svg+xml')),
          scrollTop: Math.round(dfd.querySelector('[data-autoscroll-root]').scrollTop),
        };
      })()`);
      assert.equal(modalCheck.legacyVisible, false, JSON.stringify(modalCheck));
      assert.equal(modalCheck.eyeButtons, 0, JSON.stringify(modalCheck));
      assert.equal(modalCheck.qrOk, true, JSON.stringify(modalCheck));
      await shot(`c39-detail-${width}`);

      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`track.paused`), true);
      results.push({ mode: 'detail-modal', width, ...modalCheck });
    }

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'c39-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('C39 VERIFICATION PASSED:', results);
  } finally {
    try { await send('Page.close'); } catch {}
    try { ws.close(); } catch {}
    stopChrome();
    if (server.pid) {
      try { execFileSync('taskkill', ['/pid', String(server.pid), '/f', '/t'], { stdio: 'ignore' }); } catch {}
    }
  }
}

main().catch(e => { console.error(e); process.exitCode = 1; });
