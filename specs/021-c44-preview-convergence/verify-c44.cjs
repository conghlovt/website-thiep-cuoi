const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = __dirname;
const pause = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let seq = 0;
  const writes = [];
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
  const wait = async expr => {
    for (let i = 0; i < 160; i++) {
      if (await evalJs(expr)) return;
      await pause(100);
    }
    throw new Error('Timeout: ' + expr);
  };
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(r.data, 'base64'));
  };
  const readyC44 = async () => {
    await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-44"]')`);
    await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
    await evalJs(`Promise.race([fd.fonts.ready, new Promise(r => setTimeout(r, 2000))])`);
    await pause(300);
  };
  const frameClick = async (frameSel, selector) => {
    await evalJs(`document.querySelector(${JSON.stringify(frameSel)}).contentDocument.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);
    await pause(100);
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

    // Part 1: C44 direct /preview/thiep-cuoi-44 across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: baseUrl + '/preview/thiep-cuoi-44' });
      await readyC44();

      assert.equal(await evalJs(`fd.documentElement.dataset.clCoverOpen`), 'false', 'C44 must start closed');
      assert.equal(await evalJs(`fd.querySelector('.envelope-container').classList.contains('close')`), true);
      assert.equal(await evalJs(`fd.defaultView.getComputedStyle(fd.querySelector('[data-node-id="uNAvnXCWU6"]')).visibility`), 'visible');
      if (width === 390) await shot('c44-cover-390');

      // Touch open on envelope / hint
      const hintPt = await evalJs(`(() => { const f=document.querySelector('iframe').getBoundingClientRect(), r=fd.querySelector('[data-node-id="uNAvnXCWU6"]').getBoundingClientRect(); return {x:f.left+r.left+r.width/2, y:f.top+r.top+r.height/2}; })()`);
      await send('Emulation.setTouchEmulationEnabled', { enabled: true });
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...hintPt, radiusX: 1, radiusY: 1 }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await wait(`fd.documentElement.dataset.clCoverOpen === 'true'`);
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="uNAvnXCWU6"]').style.visibility`), 'hidden');
      const letterState = await evalJs(`(() => {
        const l = fd.querySelector('.envelope-container .letter');
        const img = l?.querySelector('img.letter-image');
        return { words: l?.querySelectorAll('.words').length ?? -1, hasImg: !!img, complete: !!img?.complete, naturalWidth: img?.naturalWidth || 0, src: img?.getAttribute('src') || '' };
      })()`);
      assert.equal(letterState.words, 0, JSON.stringify(letterState));
      assert.ok(letterState.hasImg && letterState.complete && letterState.naturalWidth > 0, JSON.stringify(letterState));

      // Google Maps button hyperlink on C44
      const mapInfo = await evalJs(`(() => {
        const box = fd.querySelector('[data-node-id="RYMiya0E69"]');
        const a = box?.querySelector('a[data-cl-hyperlink="true"]');
        return { text: box?.textContent.trim(), href: a?.getAttribute('href'), target: a?.getAttribute('target') };
      })()`);
      assert.equal(mapInfo.text, 'Xem đường đi');
      assert.match(mapInfo.href || '', /^https:\/\/www\.google\.com\/maps\/place\//);
      assert.equal(mapInfo.target, '_blank');

      // INVITATION text visibility & inside canvas
      const invInfo = await evalJs(`(() => {
        const w = fd.querySelector('[data-node-id="AQH9Xp_9iF"]');
        const i = fd.querySelector('[data-node-id="Jbo6px2iMv"]');
        const bg = fd.querySelector('[data-node-id="S22rLxL4ql"]');
        w.scrollIntoView({block:'center'});
        const wr = w.getBoundingClientRect(), ir = i.getBoundingClientRect(), br = bg.getBoundingClientRect();
        return { wedding: w.textContent.trim(), inv: i.textContent.trim(), irLeft: ir.left, irRight: ir.right, brLeft: br.left, brRight: br.right, brTop: br.top, brBottom: br.bottom, irTop: ir.top, irBottom: ir.bottom };
      })()`);
      await pause(1200);
      assert.equal(invInfo.wedding, 'WEDDING');
      assert.equal(invInfo.inv, 'INVITATION');
      assert.ok(invInfo.irLeft >= invInfo.brLeft - 1 && invInfo.irRight <= invInfo.brRight + 1 && invInfo.irTop >= invInfo.brTop && invInfo.irBottom <= invInfo.brBottom, JSON.stringify(invInfo));
      if (width === 390) await shot('c44-invitation-390');

      if (width === 390) {
        await evalJs(`fd.querySelector('[data-node-id="RYMiya0E69"]').scrollIntoView({block:'center'})`);
        await pause(1100);
        await shot('c44-map-390');
        await evalJs(`fd.querySelector('[style*="c9993dccc08798b3499db885-v2.webp"]').scrollIntoView({block:'center'})`);
        await pause(1100);
        await shot('c44-repaired-wave-390');
      }

      // Check all repaired photos on C44 are used instead of raw originals
      const mediaCheck = await evalJs(`(() => {
        const html = fd.documentElement.innerHTML;
        return {
          hasF247v2: html.includes('f247a858478c84afe7645896-v2.webp'),
          hasC999v2: html.includes('c9993dccc08798b3499db885-v2.webp'),
          has619fv2: html.includes('619f36a107f0155d571d8b8d-v2.webp'),
          has35bav2: html.includes('35ba5944e1fff724e3b0ca20-v2.webp'),
          hasMountain: html.includes('39e5d6c4f17ec43f91fbbb22'),
        };
      })()`);
      assert.ok(mediaCheck.hasF247v2 && mediaCheck.hasC999v2 && mediaCheck.has619fv2 && mediaCheck.has35bav2 && mediaCheck.hasMountain, JSON.stringify(mediaCheck));

      // Check RSVP form mouse, keyboard, and demo notice
      await frameClick('iframe', 'input[name="rsvp-name"]');
      await send('Input.insertText', { text: 'Khách mời C44' });
      assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-name"]').value`), 'Khách mời C44');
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
      if (width === 390) await shot('c44-rsvp-390');

      // Replay restores cover closed + hint visible
      await evalJs(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Phát lại')).click()`);
      await pause(600);
      await readyC44();
      assert.equal(await evalJs(`fd.documentElement.dataset.clCoverOpen`), 'false');
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="uNAvnXCWU6"]').style.visibility`), 'visible');

      results.push({ width, mapInfo, invInfo, mediaCheck, rsvpPassed: true, replayPassed: true });
    }

    // Part 2: Catalog -> C44 Detail modal (390 and 1280) with cover closed, click opens + audio plays + scrolls + wishes + close stops audio
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: baseUrl + '/mau-thiep/cinelove' });
      await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-44"]')`);
      await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-44"]').click()`);
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      await evalJs(`window.dfd = document.querySelector('[data-detail-preview] iframe').contentDocument; window.track = dfd.querySelector('audio'); true`);
      await wait(`getComputedStyle(document.querySelector('[data-detail-preview] iframe')).opacity === '1'`);

      assert.equal(await evalJs(`dfd.documentElement.dataset.clCoverOpen`), 'false');
      assert.equal(await evalJs(`dfd.querySelector('.envelope-container').classList.contains('close')`), true);
      assert.equal(await evalJs(`track.paused`), true);
      if (width === 390) await shot('c44-detail-closed-390');

      // Real mouse click on preview overlay to open & start music + scroll
      const openPt = await evalJs(`(() => { const r=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });

      await wait(`dfd.documentElement.dataset.clCoverOpen === 'true' && !track.paused && track.currentTime > 0.05`);
      assert.equal(await evalJs(`dfd.querySelector('[data-node-id="uNAvnXCWU6"]').style.visibility`), 'hidden');
      const modalLetter = await evalJs(`(() => {
        const l = dfd.querySelector('.envelope-container .letter');
        const img = l?.querySelector('img.letter-image');
        return { words: l?.querySelectorAll('.words').length ?? -1, hasImg: !!img, complete: !!img?.complete, naturalWidth: img?.naturalWidth || 0 };
      })()`);
      assert.equal(modalLetter.words, 0, JSON.stringify(modalLetter));
      assert.ok(modalLetter.hasImg && modalLetter.complete && modalLetter.naturalWidth > 0, JSON.stringify(modalLetter));
      await wait(`dfd.querySelector('[data-autoscroll-root]').scrollTop > 20`);
      await wait(`!!document.querySelector('[data-floating-wishes]')`);
      await shot(`c44-detail-opened-${width}`);

      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`document.querySelectorAll('iframe').length`), 0);
      assert.equal(await evalJs(`track.paused`), true);
      results.push({ width, detailOpened: true, detailAudioStarted: true, detailScrolled: true, detailCloseStoppedAudio: true });
    }

    assert.deepEqual(writes, [], 'Demo checks must never send network writes');
    fs.writeFileSync(path.join(out, 'production-c44.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('C44 comprehensive production checks passed:', results.length);
  } finally {
    try { await send('Page.close'); } catch {}
    try { ws.close(); } catch {}
    stopChrome();
  }
}

main().catch(e => { console.error(e); process.exitCode = 1; });
