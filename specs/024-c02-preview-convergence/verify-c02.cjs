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
  const wait = async (expr, max = 160) => {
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
    await pause(140);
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

    // Part 1: C02 Video demo /preview/thiep-cuoi-2 across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + '/preview/thiep-cuoi-2' });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-2"]')`);
      await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
      await pause(1600);
      if (width === 390) await shot('c02-video-demo-390');
      if (width === 1280) await shot('c02-video-demo-1280');

      const toolbarHidden = await evalJs(`[...fd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].every(el => {
        const s = fd.defaultView.getComputedStyle(el);
        return s.display === 'none' || s.visibility === 'hidden' || (el.offsetWidth === 0 && el.offsetHeight === 0);
      })`);
      assert.equal(toolbarHidden, true, 'Legacy Cinelove toolbar & pink pill must be hidden in Video demo');

      // Verify 3 v2 repaired photos, 0 old broken versions, 0 watermarked /restored/ photos, 0 broken images
      const imgAudit = await evalJs(`(() => {
        const imgs = [...fd.querySelectorAll('img')];
        const broken = imgs.filter(i => (i.getAttribute('src') || '').startsWith('/') && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
        const cleanRestoredAllowlist = ['4f9cc258-948c-4b45-b2fb-9075905dc57f'];
        const hasWatermarked = [...fd.querySelectorAll('[style],img')].map(el => (el.getAttribute('style') || '') + ' ' + (el.getAttribute('src') || ''))
          .filter(v => /\\/restored\\//.test(v) && !cleanRestoredAllowlist.some(id => v.includes(id)));
        const html = fd.documentElement.innerHTML;
        const v2 = ['ecfe2ea7aabf27f60538cb3f-v2', '6f285b198e1d634239961d6e-v2', 'c8d32820c941fe36a0543b7a-v2'];
        const oldBroken = ['ecfe2ea7aabf27f60538cb3f.webp', '6f285b198e1d634239961d6e.webp', 'c8d32820c941fe36a0543b7a.webp'];
        return {
          broken,
          hasWatermarked,
          v2Found: v2.filter(k => html.includes(k)),
          oldBrokenFound: oldBroken.filter(k => html.includes(k)),
        };
      })()`);
      assert.deepEqual(imgAudit.broken, [], JSON.stringify(imgAudit));
      assert.deepEqual(imgAudit.hasWatermarked, [], JSON.stringify(imgAudit));
      assert.equal(imgAudit.v2Found.length, 3, JSON.stringify(imgAudit));
      assert.deepEqual(imgAudit.oldBrokenFound, [], JSON.stringify(imgAudit));

      // Check C02 text bounds, MaterialBox shapes, Calendar, Countdown, Map & Scrubbed venue label
      const layoutAudit = await evalJs(`(() => {
        const root = fd.querySelector('[data-source-template="thiep-cuoi-2"]') || fd.body;
        const rootRect = root.getBoundingClientRect();
        const checkNode = id => {
          const el = fd.querySelector('[data-node-id="' + id + '"]');
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            id,
            text: el.textContent.replace(/\\s+/g, ' ').trim(),
            left: Math.round(r.left - rootRect.left),
            right: Math.round(r.right - rootRect.left),
            rootWidth: Math.round(rootRect.width),
            overflowRight: Math.round(r.right - rootRect.right),
            overflowLeft: Math.round(r.left - rootRect.left),
          };
        };
        const mapOuter = fd.querySelector('[data-node-id="QTyN3xTbor"]');
        const mapFrame = mapOuter?.querySelector('iframe');
        const mapLink = mapOuter?.querySelector('[data-cl-map-address]');
        const venueText = fd.querySelector('[data-node-id="vqZ6IVuMYl"]')?.textContent?.trim() || '';
        const cal = fd.querySelector('[data-node-id="t_9NomLv6h"]');
        const countdown = fd.querySelector('[data-node-id="lXcloMzp9O"]');
        const rectShapesOk = ['cf5ZRdkd5e', 'Ai-5GZ7_gP'].every(id => {
          const fill = fd.querySelector('[data-node-id="' + id + '"] [data-cl-material-fill]');
          return Boolean(fill && fill.offsetWidth > 0 && fill.offsetHeight > 0 && fd.defaultView.getComputedStyle(fill).backgroundColor !== 'rgba(0, 0, 0, 0)');
        });
        const dividerSvg = fd.querySelector('[data-node-id="FH5miMTtwn"] svg');
        const dividerHasStyle = Boolean(dividerSvg?.querySelector('style'));
        const residualCinelove = [...fd.querySelectorAll('.text-box-component [contenteditable]')].some(el => /cinelove/i.test(el.textContent || ''));
        const poemSharpened = ['-MGpE2LcJA', 'ZZ-BO4mFEc', 'zVShdSTOul', 'GCUL2lULLr', 'yEJeKVjFdt'].every(id => {
          const ed = fd.querySelector('[data-node-id="' + id + '"] [contenteditable]');
          if (!ed) return false;
          const st = fd.defaultView.getComputedStyle(ed);
          return Number(st.fontWeight) >= 600 && !st.webkitTextStroke.startsWith('0px');
        });
        const whiteShadowOk = ['p_5BijVme-', '6tJI5g6w7X', 'ze6NkkVjti', 'TgIzUvsFMg'].every(id => {
          const ed = fd.querySelector('[data-node-id="' + id + '"] [contenteditable]');
          if (!ed) return false;
          const ts = fd.defaultView.getComputedStyle(ed).textShadow;
          return Boolean(ts && ts !== 'none' && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/i.test(ts));
        });
        return {
          textChecks: ['Hn71xiO_3f', '8_Hm1R3U-7', 'EqAsle3Atj', 'dIcL36Uhjb', 'tKrUer3a3k', '-MGpE2LcJA', 'ZZ-BO4mFEc', 'GCUL2lULLr', 'yEJeKVjFdt', 'htnCY6Ay8P'].map(checkNode),
          rectShapesOk,
          dividerRendered: Boolean(dividerSvg && !dividerHasStyle),
          poemSharpened,
          whiteShadowOk,
          calendarPresent: Boolean(cal && cal.offsetHeight > 0),
          countdownPresent: Boolean(countdown && countdown.offsetHeight > 0),
          mapSrc: mapFrame?.src || '',
          mapLinkText: mapLink?.textContent || '',
          mapLinkHref: mapLink?.href || '',
          venueText,
          residualCinelove,
        };
      })()`);
      assert.ok(layoutAudit.textChecks.every(t => t && t.overflowLeft >= 0 && t.overflowRight <= 0), JSON.stringify(layoutAudit.textChecks));
      assert.equal(layoutAudit.rectShapesOk, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.dividerRendered, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.poemSharpened, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.whiteShadowOk, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.calendarPresent, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.countdownPresent, true, JSON.stringify(layoutAudit));
      assert.ok(decodeURIComponent(layoutAudit.mapSrc).includes('52 Miếu Đầm'), JSON.stringify(layoutAudit));
      assert.ok(layoutAudit.mapLinkText.includes('52 Miếu Đầm') && layoutAudit.mapLinkHref.includes('query='), JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.venueText, 'Trung Tâm Tiệc Cưới Grand Palace', JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.residualCinelove, false, JSON.stringify(layoutAudit));

      if (width === 390) {
        await evalJs(`fd.querySelector('[data-node-id="FjQz5o0O0j"]').scrollIntoView({block:'center'})`);
        await pause(1200);
        await shot('c02-repaired-dress-390');

        await evalJs(`fd.querySelector('[data-node-id="t_9NomLv6h"]').scrollIntoView({block:'center'})`);
        await pause(1200);
        await shot('c02-calendar-390');

        await evalJs(`fd.querySelector('[data-node-id="QTyN3xTbor"]').scrollIntoView({block:'center'})`);
        await pause(1200);
        await shot('c02-map-390');
      }

      // RSVP interaction on X9yjGloHKo (enableAttendeeCount=false on C02)
      await frameClick('iframe', 'input[name="rsvp-name"]');
      await send('Input.insertText', { text: 'Khách mời C02' });
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-name"]').value`), 'Khách mời C02');
      await frameClick('iframe', 'input[name="rsvp-attendance"][value="no"] + span');
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="no"]').checked`), true);
      // Test keyboard ArrowUp inside radio group to switch back to 'yes'
      await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="no"]').focus()`);
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="yes"]').checked`), true);
      if (await evalJs(`Boolean(fd.querySelector('#rsvp-attendee-count'))`)) {
        await frameClick('iframe', '#rsvp-attendee-count');
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        assert.equal(await evalJs(`fd.querySelector('#rsvp-attendee-count').value`), '2');
      }
      await frameClick('iframe', 'form button[type="submit"]');
      await wait(`fd.querySelector('[data-demo-submit-notice]')?.textContent.includes('Đây là bản demo nên không thể gửi thông tin')`);
      if (width === 390) {
        await pause(1500);
        await shot('c02-rsvp-390');
      }

      results.push({ mode: 'video-demo', width, toolbarHidden, v2Count: imgAudit.v2Found.length, venueText: layoutAudit.venueText, rsvpOk: true });
    }

    // Part 2: C02 Detail modal from /mau-thiep/cinelove across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + '/mau-thiep/cinelove' });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: 'CL-002' });
      await wait(`Boolean(document.querySelector('[data-template-id="cl-thiep-cuoi-2"]'))`);
      await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-2"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="cl-thiep-cuoi-2"]').click()`);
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
      await shot(`c02-detail-${width}`);

      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`track.paused`), true);
      results.push({ mode: 'detail-modal', width, ...modalCheck });
    }

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'c02-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('C02 VERIFICATION PASSED:', JSON.stringify(results, null, 2));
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
