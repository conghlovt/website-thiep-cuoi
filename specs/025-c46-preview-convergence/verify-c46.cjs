const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5175;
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

    // Part 1: C46 Video demo /preview/thiep-cuoi-46 across 390x844 and 1280x800
    for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 500 });
      await send('Page.navigate', { url: BASE + '/preview/thiep-cuoi-46' });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-46"]')`);
      await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
      await pause(1500);
      await shot(`c46-cover-${vp.width}`);

      const toolbarHidden = await evalJs(`[...fd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].every(el => {
        const s = fd.defaultView.getComputedStyle(el);
        return s.display === 'none' || s.visibility === 'hidden' || (el.offsetWidth === 0 && el.offsetHeight === 0);
      })`);
      assert.equal(toolbarHidden, true, 'Legacy Cinelove toolbar & pink pill must be hidden');

      // Audit clean v2 repaired photos, 0 old broken versions, 0 unexpected /restored/ photos, 0 broken imgs
      const imgAudit = await evalJs(`(() => {
        const imgs = [...fd.querySelectorAll('img')];
        const broken = imgs.filter(i => (i.getAttribute('src') || '').startsWith('/') && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
        const cleanDecorativeAllowlist = [
          '016b5d70-8d6b-4f3c-b16c-2d93e447544c',
          '1faee750-3c82-4fdb-badb-f258477bd1c4',
          '89df9cd1-5f2a-4dea-ac2d-34bcf25ce777',
          'a6d0b3c8-29c5-4cfd-b056-90a77cad3837'
        ];
        const unexpectedRestored = [...fd.querySelectorAll('[style],img')]
          .map(el => (el.getAttribute('style') || '') + ' ' + (el.getAttribute('src') || ''))
          .filter(v => /\\/restored\\//.test(v) && !cleanDecorativeAllowlist.some(id => v.includes(id)));
        const html = fd.documentElement.innerHTML;
        const v2 = ['9d479095c31c3222fc1ed7f3-v2', '8285c8ea2200e5ce61446fbf-v2', 'ea2cccb16715b86e8fd2702e-v2'];
        const oldBroken = ['9d479095c31c3222fc1ed7f3.webp', '8285c8ea2200e5ce61446fbf.webp', 'ea2cccb16715b86e8fd2702e.webp'];
        return {
          totalImgs: imgs.length,
          broken,
          unexpectedRestored,
          v2Found: v2.filter(k => html.includes(k)),
          oldBrokenFound: oldBroken.filter(k => html.includes(k)),
        };
      })()`);
      assert.deepEqual(imgAudit.broken, [], JSON.stringify(imgAudit));
      assert.deepEqual(imgAudit.unexpectedRestored, [], JSON.stringify(imgAudit));
      assert.equal(imgAudit.v2Found.length, 3, JSON.stringify(imgAudit));
      assert.deepEqual(imgAudit.oldBrokenFound, [], JSON.stringify(imgAudit));

      // Audit direction buttons, text bounds, calendar, countdown, QR, scrubbed brand
      const layoutAudit = await evalJs(`(() => {
        const root = fd.querySelector('[data-source-template="thiep-cuoi-46"]') || fd.body;
        const rootRect = root.getBoundingClientRect();
        const dirIds = ['9AU_53rdki', 'lbU2J61wmo', 'rSyPUHsOKW'];
        const dirButtons = dirIds.map(id => {
          const el = fd.querySelector('[data-node-id="' + id + '"]');
          const a = el?.querySelector('a[data-cl-hyperlink="true"]');
          return {
            id,
            text: el?.textContent?.normalize('NFC').replace(/\\s+/g, ' ').trim() || '',
            href: a?.href || '',
            decodedHref: a?.href ? decodeURIComponent(a.href) : '',
          };
        });
        const cal = fd.querySelector('[data-node-id="DSWo1uR0t8"]');
        const countdown = fd.querySelector('[data-node-id="xS5uZJ9yBt"]');
        const qr = fd.querySelector('[data-node-id="3OO_79sfzW"]');
        const residualCinelove = [...fd.querySelectorAll('.text-box-component [contenteditable]')].some(el => /cinelove/i.test(el.textContent || ''));
        const textOverflow = [...fd.querySelectorAll('.text-box-component')].filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.left < rootRect.left - 8 || r.right > rootRect.right + 8);
        }).map(el => el.getAttribute('data-node-id'));
        return {
          dirButtons,
          calendarPresent: Boolean(cal && cal.offsetHeight > 0),
          countdownPresent: Boolean(countdown && countdown.offsetHeight > 0),
          qrPresent: Boolean(qr && qr.offsetHeight > 0),
          residualCinelove,
          textOverflow,
        };
      })()`);
      assert.equal(layoutAudit.dirButtons.length, 3);
      for (const btn of layoutAudit.dirButtons) {
        assert.ok(btn.href.startsWith('https://www.google.com/maps/search/?api=1&query='), JSON.stringify(btn));
        assert.ok(!btn.href.includes('cinelove.me'), JSON.stringify(btn));
      }
      assert.equal(layoutAudit.calendarPresent, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.countdownPresent, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.qrPresent, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.residualCinelove, false, JSON.stringify(layoutAudit));

      if (vp.width === 390) {
        const scrollToEl = async sel => {
          await evalJs(`(() => {
            const root = fd.querySelector('[data-autoscroll-root]') || fd.scrollingElement;
            const el = fd.querySelector(${JSON.stringify(sel)});
            if (!el || !root) return;
            const r = el.getBoundingClientRect();
            const rr = root.getBoundingClientRect();
            root.scrollTop = Math.max(0, root.scrollTop + r.top - rr.top - rr.height * 0.28);
          })()`);
          await pause(900);
        };
        await scrollToEl('[data-node-id="9AU_53rdki"]');
        await shot('c46-directions-390');

        await scrollToEl('img[src*="8285c8ea2200e5ce61446fbf-v2"]');
        await shot('c46-repaired-e134-390');

        await scrollToEl('img[src*="9d479095c31c3222fc1ed7f3-v2"]');
        await shot('c46-repaired-be64-390');

        await scrollToEl('[data-node-id="DSWo1uR0t8"]');
        await shot('c46-calendar-390');
      }

      // Test RSVP interaction (fa9OGZN4ZZ has enableAttendeeCount=true)
      await frameClick('iframe', 'input[name="rsvp-name"]');
      await send('Input.insertText', { text: 'Khách mời C46' });
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-name"]').value`), 'Khách mời C46');
      await frameClick('iframe', 'input[name="rsvp-attendance"][value="no"] + span');
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="no"]').checked`), true);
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
      if (vp.width === 390) await shot('c46-rsvp-390');

      results.push({ mode: 'video-demo', width: vp.width, height: vp.height, toolbarHidden, v2Count: imgAudit.v2Found.length, dirButtons: layoutAudit.dirButtons, textOverflow: layoutAudit.textOverflow, rsvpOk: true });
    }

    // Part 2: C46 Listing card (clean thumbnail 9d479095...-v2.webp) & Detail modal across 390x844 and 1280x800
    for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 500 });
      await send('Page.navigate', { url: BASE + '/mau-thiep/cinelove' });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: 'CL-046' });
      await wait(`Boolean(document.querySelector('[data-template-id="cl-thiep-cuoi-46"]'))`);
      const cardThumb = await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-46"] img')?.getAttribute('src') || ''`);
      assert.ok(cardThumb.includes('9d479095c31c3222fc1ed7f3-v2.webp'), 'Catalog card must use repaired v2 thumbnail: ' + cardThumb);
      await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-46"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="cl-thiep-cuoi-46"]').click()`);
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      await pause(350);
      await evalJs(`window.dfd = document.querySelector('[data-detail-preview] iframe').contentDocument; window.track = dfd.querySelector('audio'); true`);
      assert.equal(await evalJs(`track ? track.paused : true`), true);

      const openPt = await evalJs(`(() => { const r=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });
      await wait(`dfd.querySelector('[data-autoscroll-root]').scrollTop > 20`);
      await pause(600);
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
      await shot(`c46-detail-${vp.width}`);

      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`track ? track.paused : true`), true);
      results.push({ mode: 'detail-modal', width: vp.width, height: vp.height, cardThumb, ...modalCheck });
    }

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'c46-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('C46 VERIFICATION PASSED:', JSON.stringify(results, null, 2));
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
