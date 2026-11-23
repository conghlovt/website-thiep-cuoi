const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5178;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = __dirname;
const pause = ms => new Promise(r => setTimeout(r, ms));

const TEMPLATES = [
  {
    code: 'CL-038',
    id: 'cl-thiep-cuoi-38',
    slug: 'thiep-cuoi-38',
    v2: ['73f7fda3ccf8398e450002d1-v2', 'bd20191eab6c5b73724323e2-v2', '80bf2bf8358aa1d2e78ed3eb-v2'],
    oldBroken: ['73f7fda3ccf8398e450002d1.webp', 'bd20191eab6c5b73724323e2.webp', '80bf2bf8358aa1d2e78ed3eb.png'],
    restoredAllowlist: ['53c33969-00d5-46a3-a565-cfabf5daf72e'],
    expectedMapText: '52 Miếu Đầm',
    hasQrBox: false,
  },
  {
    code: 'CL-165',
    id: 'cl-thiep-cuoi-165',
    slug: 'thiep-cuoi-165',
    v2: ['60349461a0c0f9371211e52f-v2', '9bd4e08eb6129a46be76cf03-v2', '0c936265dbd487553ed0d47c-v2', '8a76c846d38f42c0a68421f6-v2', 'bddf2afa008b4d39a52e626e-v2', 'a7246b0f69b99a96370d8563-v2', '2f7e5c0b5d80a5246c1fe683-v2'],
    oldBroken: ['60349461a0c0f9371211e52f.webp', '9bd4e08eb6129a46be76cf03.webp', '0c936265dbd487553ed0d47c.webp'],
    restoredAllowlist: ['182f3f31-447c-4c4c-924c-0c1450242f5f', '51060618-d3e2-4e8f-96bd-5eb511eda567'],
    expectedMapText: 'Khách sạn Grand Palace',
    hasQrBox: false,
  },
  {
    code: 'CL-157',
    id: 'cl-thiep-cuoi-157',
    slug: 'thiep-cuoi-157',
    v2: ['6940c85d85e0e0df3c7a8039-v2', 'a65866ab772491f1654c1897-v2'],
    oldBroken: ['6940c85d85e0e0df3c7a8039.webp', 'a65866ab772491f1654c1897.webp'],
    restoredAllowlist: ['c297b4e4-0ea2-4e7a-aeca-b800184734b8'],
    expectedMapText: 'Khách sạn Grand Palace',
    hasQrBox: true,
  },
  {
    code: 'CL-163',
    id: 'cl-thiep-cuoi-163',
    slug: 'thiep-cuoi-163',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['32b6d266-fd68-4056-b9e1-d93efa817f34', '51d8a704-c4d1-46f2-9ec3-224a35c8f0a7', 'dc12f1db-1465-4236-a9b5-8c1a93eced0c'],
    expectedMapText: 'Khách sạn Grand Palace',
    hasQrBox: false,
  },
  {
    code: 'CL-036',
    id: 'cl-thiep-cuoi-36',
    slug: 'thiep-cuoi-36',
    v2: ['d9cd7988bbc93a80c20594c0-v2', '3cd61656a24a4340bc6f4f3c-v2', '8bef1de724ca8eaca2499adb-v2', '82dc7f3114986273b9c38216-v2', '0acd94fc13260bc93874474c-v2', '4c7516827c690317702feb63-v2', 'c1f11a07a62509ec46632fb3-v2', '133fadb11a2adff3d9d45530-v2', '98c9cd7740f59545b7cee38a-v2'],
    oldBroken: ['d9cd7988bbc93a80c20594c0.webp', '3cd61656a24a4340bc6f4f3c.webp'],
    restoredAllowlist: [
      '0d1d35f1-a4d9-49eb-9a95-1e2d20b6f8fd', '11461f52-056d-4ca8-b438-e320c132d561',
      '124103e3-b1e3-42bf-8d9f-c109eb5c62d5', '176c1b49-b240-447d-b5ad-fa724d4668c9',
      '2159fd12-de00-4536-9351-d4d4f9914fb3', '22a0a5bc-c8da-4486-a70d-b4ef6a59936e',
      '2405b3e9-97ce-4557-84d3-afd8d779a1f0', '3dbe9113-b78d-44e4-b62f-b561fd8e9c1e',
      '3dec8a32-1ad7-4e5d-aded-76d984b99400', '55347187-63ca-4b14-8de2-3d4ca51256ee',
      '6dc059f9-50ed-4f81-947c-c62144d81c9d', '83471352-a8ae-4ac1-8912-be1d511c433b',
      'b1cf4fa5-81e3-4958-87e1-a7472ca07931', 'bb96c387-4b9e-4256-a57b-3888917fd382',
      'c03e1bef-aa23-4270-9b97-375202055f8c', 'c7a7baec-0dbd-4001-ab12-9cc36d8d5531',
      'e13630ae-f092-421e-8d6a-38fc39598991', 'f3da1724-e3d3-4fdc-9810-7570206d0ecd'
    ],
    expectedMapText: 'Trung Tâm Tiệc Cưới Grand Palace',
    expectedCardThumb: '3cd61656a24a4340bc6f4f3c-v2.webp',
    hasQrBox: false,
  },
];

async function waitForServer(url) {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(url); if (r.ok) return; } catch {}
    await pause(250);
  }
  throw new Error('Preview server failed to start');
}

async function main() {
  const server = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: FRONTEND, stdio: 'ignore'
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

    for (const tpl of TEMPLATES) {
      for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
        await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 500 });
        await send('Page.navigate', { url: `${BASE}/preview/${tpl.slug}` });
        await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="${tpl.slug}"]')`);
        await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
        await pause(1200);
        if (vp.width === 390) await shot(`batch-${tpl.slug}-cover-390`);

        const audit = await evalJs(`(() => {
          const toolbarHidden = [...fd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].every(el => {
            const s = fd.defaultView.getComputedStyle(el);
            return s.display === 'none' || s.visibility === 'hidden' || (el.offsetWidth === 0 && el.offsetHeight === 0);
          });
          const imgs = [...fd.querySelectorAll('img')];
          const brokenImgs = imgs.filter(i => (i.getAttribute('src') || '').startsWith('/') && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
          const allow = ${JSON.stringify(tpl.restoredAllowlist)};
          const unexpectedRestored = [...fd.querySelectorAll('[style],img')]
            .map(el => (el.getAttribute('style') || '') + ' ' + (el.getAttribute('src') || ''))
            .filter(v => /\\/restored\\//.test(v) && !allow.some(id => v.includes(id)));
          const html = fd.documentElement.innerHTML;
          const v2Expected = ${JSON.stringify(tpl.v2)};
          const oldBroken = ${JSON.stringify(tpl.oldBroken)};
          const v2Found = v2Expected.filter(k => html.includes(k));
          const oldBrokenFound = oldBroken.filter(k => html.includes(k));
          const residualCinelove = [...fd.querySelectorAll('.text-box-component [contenteditable]')].filter(el => /\\bcin+elove(?:\\.me)?\\b/i.test(el.textContent || '')).map(el => el.textContent.trim());
          const mapFrame = fd.querySelector('iframe[src*="maps.google.com"]');
          const mapLink = fd.querySelector('[data-cl-map-address]');
          const cal = fd.querySelector('.calendar-wrapper, [data-source-Component="PluginCalendar"], [data-source-component="PluginCalendar"]');
          const countdown = fd.querySelector('.countdown, [data-source-component="PluginCountDown"]');
          const qrBox = fd.querySelector('[data-source-component="PluginQrBox"]');
          return {
            toolbarHidden,
            totalImgs: imgs.length,
            brokenImgs,
            unexpectedRestored,
            v2FoundCount: v2Found.length,
            v2ExpectedCount: v2Expected.length,
            oldBrokenFound,
            residualCinelove,
            mapSrcDecoded: mapFrame?.src ? decodeURIComponent(mapFrame.src) : '',
            mapLinkText: mapLink?.textContent || '',
            mapLinkHref: mapLink?.href || '',
            calendarPresent: Boolean(cal && cal.offsetHeight > 0),
            countdownPresent: Boolean(countdown && countdown.offsetHeight > 0),
            qrBoxPresent: Boolean(qrBox && qrBox.offsetHeight > 0),
          };
        })()`);

        assert.equal(audit.toolbarHidden, true, `${tpl.code} toolbarHidden`);
        assert.deepEqual(audit.brokenImgs, [], `${tpl.code} brokenImgs: ${JSON.stringify(audit.brokenImgs)}`);
        assert.deepEqual(audit.unexpectedRestored, [], `${tpl.code} unexpectedRestored: ${JSON.stringify(audit.unexpectedRestored)}`);
        assert.equal(audit.v2FoundCount, audit.v2ExpectedCount, `${tpl.code} v2 count: ${JSON.stringify(audit)}`);
        assert.deepEqual(audit.oldBrokenFound, [], `${tpl.code} oldBroken: ${JSON.stringify(audit.oldBrokenFound)}`);
        assert.deepEqual(audit.residualCinelove, [], `${tpl.code} residualCinelove: ${JSON.stringify(audit.residualCinelove)}`);
        assert.ok(audit.mapSrcDecoded.includes(tpl.expectedMapText), `${tpl.code} mapSrc: ${audit.mapSrcDecoded}`);
        assert.ok(!audit.mapSrcDecoded.toLowerCase().includes('thiệp cưới online'), `${tpl.code} slogan leaked into map: ${audit.mapSrcDecoded}`);
        assert.ok(audit.mapLinkText.includes(tpl.expectedMapText) && audit.mapLinkHref.includes('query='), `${tpl.code} mapLink: ${audit.mapLinkText}`);
        assert.equal(audit.calendarPresent, true, `${tpl.code} calendar`);
        assert.equal(audit.countdownPresent, true, `${tpl.code} countdown`);
        if (tpl.hasQrBox) assert.equal(audit.qrBoxPresent, true, `${tpl.code} qrBox`);

        if (vp.width === 390) {
          await evalJs(`fd.querySelector('[data-cl-map-address]')?.scrollIntoView({block:'center'})`);
          await pause(800);
          await shot(`batch-${tpl.slug}-map-390`);
        }

        // RSVP interaction check
        const hasPopupTrigger = await evalJs(`Boolean(fd.querySelector('.rsvp-form-container button[aria-haspopup="dialog"]') && !fd.querySelector('input[name="rsvp-name"]'))`);
        if (hasPopupTrigger) {
          await frameClick('iframe', '.rsvp-form-container button[aria-haspopup="dialog"]');
          await wait(`Boolean(fd.querySelector('[data-cl-rsvp-dialog="true"] input[name="rsvp-name"]'))`);
        }
        await frameClick('iframe', 'input[name="rsvp-name"]');
        await send('Input.insertText', { text: `Khách ${tpl.code}` });
        assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-name"]').value`), `Khách ${tpl.code}`);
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
        if (await evalJs(`Boolean(fd.querySelector('[data-cl-rsvp-dialog="true"]'))`)) {
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
          await wait(`!fd.querySelector('[data-cl-rsvp-dialog="true"]') && fd.querySelector('.rsvp-form-container button[aria-haspopup="dialog"]')?.getAttribute('aria-expanded') === 'false'`);
        }

        results.push({ code: tpl.code, mode: 'video-demo', width: vp.width, height: vp.height, mapLinkText: audit.mapLinkText, v2Count: audit.v2FoundCount, rsvpOk: true });
      }

      // Check Listing & Detail Modal at 390 and 1280
      for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
        await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 500 });
        await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
        await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
        await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
        await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
        await send('Input.insertText', { text: tpl.code });
        await wait(`Boolean(document.querySelector('[data-template-id="${tpl.id}"]'))`);
        const cardThumb = await evalJs(`document.querySelector('[data-template-id="${tpl.id}"] img')?.getAttribute('src') || ''`);
        if (tpl.expectedCardThumb) assert.ok(cardThumb.includes(tpl.expectedCardThumb), `${tpl.code} cardThumb: ${cardThumb}`);
        await evalJs(`document.querySelector('[data-template-id="${tpl.id}"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="${tpl.id}"]').click()`);
        await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
        await pause(280);
        await evalJs(`window.dfd = document.querySelector('[data-detail-preview] iframe').contentDocument; window.track = dfd.querySelector('audio'); true`);
        const openPt = await evalJs(`(() => { const r=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });
        await wait(`dfd.querySelector('[data-autoscroll-root]').scrollTop > 15`);
        await pause(450);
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
        assert.equal(modalCheck.legacyVisible, false);
        assert.equal(modalCheck.eyeButtons, 0);
        assert.equal(modalCheck.qrOk, true);
        if (tpl.code === 'CL-036' && vp.width === 1280) await shot('batch-cl036-detail-1280');
        if (tpl.code === 'CL-165' && vp.width === 1280) await shot('batch-cl165-detail-1280');
        await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
        await wait(`!document.querySelector('[role="dialog"]')`);
        assert.equal(await evalJs(`track ? track.paused : true`), true);
        results.push({ code: tpl.code, mode: 'detail-modal', width: vp.width, cardThumb, ...modalCheck });
      }
    }

    // Check matching Chung Doi cards CD-38 & CD-36 on /mau-thiep/chungdoi
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/mau-thiep/chungdoi` });
    await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
    const cdCheck = await evalJs(`['cd-hoang-kim-lam', 'cd-hoang-kim-ii-tim'].map(id => {
      const card = document.querySelector('[data-template-id="' + id + '"]');
      const img = card?.querySelector('img');
      return { id, present: Boolean(card), imgOk: Boolean(img && img.complete && img.naturalWidth > 0) };
    })`);
    results.push({ mode: 'chungdoi-cards', cdCheck });

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'batch-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('BATCH VERIFICATION PASSED:', results.length, 'checks');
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
