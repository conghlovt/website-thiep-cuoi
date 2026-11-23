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
    code: 'CL-048',
    id: 'cl-thiep-cuoi-48',
    slug: 'thiep-cuoi-48',
    v2: ['1065f210b3c1e7c1db9edf71-v2', '825353a2f3cb3fff0c17e55c-v2'],
    oldBroken: ['1065f210b3c1e7c1db9edf71.webp', '825353a2f3cb3fff0c17e55c.webp'],
    restoredAllowlist: ['89cc9278-5912-44ab-9d58-e8dfe7cfba74', '933d8506-6eef-44f7-99dd-e713d84b166b', 'a4575674-74a4-4283-a7cd-ff2d64f7c490', 'bd7bf8f4-643f-47c8-995f-3bd8ce3235d1'],
    hasMapIframe: false,
    hasDirectionLink: true,
    hasEnvelope: true,
    hasGallery: false,
    expectedCardThumb: '825353a2f3cb3fff0c17e55c-v2.webp',
  },
  {
    code: 'CL-061',
    id: 'cl-thiep-cuoi-61',
    slug: 'thiep-cuoi-61',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['c36e7adc-ce39-4034-9bf5-985850217142'],
    hasMapIframe: true,
    expectedMapText: 'Grand Palace',
    hasDirectionLink: false,
    hasEnvelope: false,
    hasGallery: false,
  },
  {
    code: 'CL-053',
    id: 'cl-thiep-cuoi-53',
    slug: 'thiep-cuoi-53',
    v2: ['a14e727c12ab28bdc3e3f63d-v2', '5e9c5c52-0e58-4ac5-b2fc-6e3e49e7d03f-v2', '78d1aa2b-c456-464d-b5e7-9434ac1a55e7-v2'],
    oldBroken: ['a14e727c12ab28bdc3e3f63d.webp', '5e9c5c52-0e58-4ac5-b2fc-6e3e49e7d03f.jpg', '78d1aa2b-c456-464d-b5e7-9434ac1a55e7.jpg'],
    restoredAllowlist: [],
    hasMapIframe: false,
    hasDirectionLink: true,
    hasEnvelope: true,
    hasGallery: true,
    expectedCardThumb: '4234ce963d2444635e59da5e.webp',
  },
  {
    code: 'CL-040',
    id: 'cl-thiep-cuoi-40',
    slug: 'thiep-cuoi-40',
    v2: ['10ef43a8e1d0f88062d3a357-v2', 'aaa177a867efdccb5cf87c01-v2'],
    oldBroken: ['10ef43a8e1d0f88062d3a357.webp', 'aaa177a867efdccb5cf87c01.webp'],
    restoredAllowlist: ['56434bb5-365d-43fa-ac0f-c693c899b213', 'b3ced83a-1a6e-40e2-90f1-b283afa0fbcf'],
    hasMapIframe: true,
    expectedMapText: '12 Trần Phú',
    hasDirectionLink: false,
    hasEnvelope: false,
    hasGallery: false,
  },
  {
    code: 'CL-001',
    id: 'cl-thiep-cuoi-1',
    slug: 'thiep-cuoi-1',
    v2: ['c7ea51f2-70eb-48f6-9bff-515e25b9cc5a-v2', '619f36a107f0155d571d8b8d-v2', 'f247a858478c84afe7645896-v2', 'c9993dccc08798b3499db885-v2', '35ba5944e1fff724e3b0ca20-v2'],
    oldBroken: ['c7ea51f2-70eb-48f6-9bff-515e25b9cc5a.png'],
    restoredAllowlist: [
      '1f6b3ba4-87e6-43e8-b9f3-0f8ba60503b8', '3093a861-5a92-4311-8ff9-403efffd426f',
      '39058fb3-f16b-494e-8fd5-6ed5741c50f8', '403dc6ea-c12d-4f6d-99cd-51380494a183',
      '84f24b83-d711-4c85-84b1-7771fa8f0e42', '97a9320c-1252-4015-b38b-5d8f6c487649',
      'a2ba6105-701f-426a-aa0e-c63acab84e09', 'bfed8f21-a117-4297-8e28-3e0e37a61540',
      'f11a4405-bb2b-4d32-affb-83e1d6bcddb1'
    ],
    hasMapIframe: true,
    expectedMapText: '52 Miếu Đầm',
    hasDirectionLink: false,
    hasEnvelope: false,
    hasGallery: false,
  },
  {
    code: 'CL-019',
    id: 'cl-thiep-cuoi-19',
    slug: 'thiep-cuoi-19',
    v2: ['ab155e05265f8ed6e8b76a4a-v2', '61e407fad6de681646b76564-v2', '3a7091e6db5de2d240965314.svg'],
    oldBroken: ['ab155e05265f8ed6e8b76a4a.webp', '61e407fad6de681646b76564.webp', '549ff9646a94cfb1021b5422.webp'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapText: '52 Miếu Đầm',
    hasDirectionLink: false,
    hasEnvelope: false,
    hasGallery: false,
  },
  {
    code: 'CL-016',
    id: 'cl-thiep-cuoi-16',
    slug: 'thiep-cuoi-16',
    v2: ['938b076d1c4ff2cc6a1b5d28.svg', '75645bb6c05b7715e6b09847.webp'],
    oldBroken: ['b6837a6a-a808-4cf3-8aea-e02fe8c80e22.jpg'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapText: '52 Miếu Đầm',
    hasDirectionLink: false,
    hasEnvelope: false,
    hasGallery: false,
  },
  {
    code: 'CL-056',
    id: 'cl-thiep-cuoi-56',
    slug: 'thiep-cuoi-56',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [
      '0114a3f4-678f-4b0e-8ac2-eb5198fec58b', '0317409d-d715-4181-b1c8-077df030a423',
      '1d036cab-72b5-4314-b847-f9fa76ec904d', '43397c52-109e-492e-bbdb-c18025b53c33',
      '4d0b61d0-f9f4-4464-844b-c0f08ee19594', '8f47f670-5afd-486e-9f8c-2db0cee9b830',
      '9c01aa31-3bae-48ba-aa73-64b67b69668a', 'c05f1b73-52d7-4db5-b1b7-ebe97abdb927',
      'e5164f40-b0a1-4939-a0a1-c7d4c59d22e4'
    ],
    hasMapIframe: true,
    expectedMapText: 'hoàng mai',
    hasDirectionLink: false,
    hasEnvelope: false,
    hasGallery: false,
  },
];

const CHUNGDOI_CARDS = [
  { code: 'CD-48', id: 'cd-long-phung-v2-do' },
  { code: 'CD-61', id: 'cd-minimalism-xanh' },
  { code: 'CD-53', id: 'cd-mai-lan-trang' },
  { code: 'CD-40', id: 'cd-kim-dien-vang' },
  { code: 'CD-01', id: 'cd-anh-dao-hong' },
  { code: 'CD-19', id: 'cd-hoa-dai-hong' },
  { code: 'CD-16', id: 'cd-floral-fiesta-vang' },
  { code: 'CD-56', id: 'cd-minimalism-do' },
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
        await pause(1000);
        if (vp.width === 390) await shot(`batch27-${tpl.slug}-cover-390`);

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
          const renderedUrls = [...fd.querySelectorAll('[style],img,image')]
            .map(el => (el.getAttribute('style') || '') + ' ' + (el.getAttribute('src') || '') + ' ' + (el.getAttribute('href') || ''))
            .join('\\n');
          const html = fd.documentElement.innerHTML;
          const v2Expected = ${JSON.stringify(tpl.v2)};
          const oldBroken = ${JSON.stringify(tpl.oldBroken)};
          const v2Found = v2Expected.filter(k => renderedUrls.includes(k) || html.includes(k));
          const oldBrokenFound = oldBroken.filter(k => renderedUrls.includes(k));
          const residualCinelove = [...fd.querySelectorAll('.text-box-component [contenteditable]')].filter(el => /\\bcin+elove(?:\\.me)?\\b|designed\\s+by/i.test(el.textContent || '')).map(el => el.textContent.trim());
          const mapFrame = fd.querySelector('iframe[src*="maps.google.com"]');
          const mapLink = fd.querySelector('[data-cl-map-address]');
          const dirLinks = [...fd.querySelectorAll('a[data-cl-hyperlink="true"]')].map(a => a.href);
          const cal = fd.querySelector('.calendar-wrapper, [data-source-Component="PluginCalendar"], [data-source-component="PluginCalendar"]');
          const countdown = fd.querySelector('.countdown, [data-source-component="PluginCountDown"]');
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
            dirLinks,
            calendarPresent: Boolean(cal && cal.offsetHeight > 0),
            countdownPresent: Boolean(countdown && countdown.offsetHeight > 0),
          };
        })()`);

        assert.equal(audit.toolbarHidden, true, `${tpl.code} toolbarHidden`);
        assert.deepEqual(audit.brokenImgs, [], `${tpl.code} brokenImgs: ${JSON.stringify(audit.brokenImgs)}`);
        assert.deepEqual(audit.unexpectedRestored, [], `${tpl.code} unexpectedRestored: ${JSON.stringify(audit.unexpectedRestored)}`);
        assert.equal(audit.v2FoundCount, audit.v2ExpectedCount, `${tpl.code} v2 count: ${JSON.stringify(audit)}`);
        assert.deepEqual(audit.oldBrokenFound, [], `${tpl.code} oldBroken: ${JSON.stringify(audit.oldBrokenFound)}`);
        assert.deepEqual(audit.residualCinelove, [], `${tpl.code} residualCinelove: ${JSON.stringify(audit.residualCinelove)}`);
        if (tpl.hasMapIframe) {
          assert.ok(audit.mapSrcDecoded.includes(tpl.expectedMapText), `${tpl.code} mapSrc: ${audit.mapSrcDecoded}`);
          assert.ok(audit.mapLinkText.includes(tpl.expectedMapText) && audit.mapLinkHref.includes('query='), `${tpl.code} mapLink: ${audit.mapLinkText}`);
        }
        if (tpl.hasDirectionLink) {
          assert.ok(audit.dirLinks.length >= 1, `${tpl.code} dirLinks: ${JSON.stringify(audit.dirLinks)}`);
        }
        if (tpl.code !== 'CL-019') assert.equal(audit.calendarPresent, true, `${tpl.code} calendar`);
        assert.equal(audit.countdownPresent, true, `${tpl.code} countdown`);

        // Check envelope opening if present
        if (tpl.hasEnvelope && vp.width === 390) {
          await frameClick('iframe', '.envelope-container');
          await wait(`fd.querySelector('.envelope-container')?.classList.contains('open')`);
          await pause(600);
          const envState = await evalJs(`(() => {
            const env = fd.querySelector('.envelope-container');
            const img = env?.querySelector('img.letter-image');
            const wordsHidden = [...(env?.querySelectorAll('.words') || [])].every(w => fd.defaultView.getComputedStyle(w).display === 'none');
            return { open: env?.classList.contains('open'), imgSrc: img?.getAttribute('src') || '', wordsHidden };
          })()`);
          assert.equal(envState.open, true, `${tpl.code} envelope open`);
          assert.ok(envState.imgSrc.length > 0, `${tpl.code} envelope letter-image src`);
          assert.equal(envState.wordsHidden, true, `${tpl.code} envelope words hidden`);
          await shot(`batch27-${tpl.slug}-envelope-open-390`);
        }

        // Check PhotoGallery navigation if present (C53)
        if (tpl.hasGallery && vp.width === 390) {
          const galBefore = await evalJs(`fd.querySelector('.photo-gallery-wrapper img')?.getAttribute('src') || ''`);
          assert.ok(galBefore.includes('a14e727c12ab28bdc3e3f63d-v2') || galBefore.includes('5e9c5c52-0e58-4ac5-b2fc-6e3e49e7d03f-v2'), `C53 gallery initial photo: ${galBefore}`);
          await frameClick('iframe', '.photo-gallery-wrapper button[aria-label="Ảnh tiếp theo"]');
          await pause(600);
          const galAfter = await evalJs(`fd.querySelector('.photo-gallery-wrapper img')?.getAttribute('src') || ''`);
          assert.ok(galAfter !== galBefore, `C53 gallery navigation changed photo: ${galBefore} -> ${galAfter}`);
          await shot(`batch27-${tpl.slug}-gallery-390`);
        }

        // RSVP interaction check (when template has RSVP form)
        const hasRsvp = await evalJs(`Boolean(fd.querySelector('input[name="rsvp-name"]') || fd.querySelector('.rsvp-form-container button[aria-haspopup="dialog"]'))`);
        if (hasRsvp) {
          const hasPopupTrigger = await evalJs(`Boolean(fd.querySelector('.rsvp-form-container button[aria-haspopup="dialog"]') && !fd.querySelector('input[name="rsvp-name"]'))`);
          if (hasPopupTrigger) {
            await frameClick('iframe', '.rsvp-form-container button[aria-haspopup="dialog"]');
            await wait(`Boolean(fd.querySelector('[data-cl-rsvp-dialog="true"] input[name="rsvp-name"]'))`);
          }
          await frameClick('iframe', 'input[name="rsvp-name"]');
          await send('Input.insertText', { text: `Khách ${tpl.code}` });
          assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-name"]').value`), `Khách ${tpl.code}`);
          await frameClick('iframe', 'form button[type="submit"]');
          await wait(`fd.querySelector('[data-demo-submit-notice]')?.textContent.includes('Đây là bản demo nên không thể gửi thông tin')`);
          if (await evalJs(`Boolean(fd.querySelector('[data-cl-rsvp-dialog="true"]'))`)) {
            await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
            await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
            await wait(`!fd.querySelector('[data-cl-rsvp-dialog="true"]')`);
          }
        }

        results.push({ code: tpl.code, mode: 'video-demo', width: vp.width, height: vp.height, v2Count: audit.v2FoundCount, rsvpOk: true });
      }

      // Check Listing & Detail Modal at 1280x800
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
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
      await pause(1000);
      const modalCheck = await evalJs(`(() => {
        const legacyVisible = [...dfd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].some(el => {
          const s = dfd.defaultView.getComputedStyle(el);
          return s.display !== 'none' && s.visibility !== 'hidden' && (el.offsetWidth > 0 || el.offsetHeight > 0);
        });
        const openingOverlay = dfd.querySelector('.ip-opening-container, .card-opening-overlay');
        const openingDismissed = !openingOverlay || dfd.defaultView.getComputedStyle(openingOverlay).display === 'none' || dfd.defaultView.getComputedStyle(openingOverlay).opacity === '0';
        const eyeButtons = document.querySelectorAll('[aria-label="Ẩn hiệu ứng lời chúc"], [aria-label="Hiện hiệu ứng lời chúc"]').length;
        const qr = document.querySelector('[role="dialog"] img[alt*="QR"]');
        return {
          legacyVisible,
          openingDismissed,
          eyeButtons,
          qrOk: Boolean(qr && qr.complete && qr.naturalWidth > 0 && qr.src.startsWith('data:image/svg+xml')),
          scrollTop: Math.round(dfd.querySelector('[data-autoscroll-root]').scrollTop),
        };
      })()`);
      assert.equal(modalCheck.legacyVisible, false, `${tpl.code} modal legacyVisible`);
      assert.equal(modalCheck.openingDismissed, true, `${tpl.code} modal openingDismissed`);
      assert.equal(modalCheck.eyeButtons, 0, `${tpl.code} modal eyeButtons`);
      assert.equal(modalCheck.qrOk, true, `${tpl.code} modal qrOk`);
      if (['CL-048', 'CL-061', 'CL-053', 'CL-001'].includes(tpl.code)) {
        await shot(`batch27-${tpl.slug}-detail-1280`);
      }
      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`track ? track.paused : true`), true);
      results.push({ code: tpl.code, mode: 'detail-modal', width: 1280, cardThumb, ...modalCheck });
    }

    // Check matching Chung Doi cards on /mau-thiep/chungdoi (expand all pages via "Xem thêm mẫu")
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/mau-thiep/chungdoi` });
    await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
    for (let i = 0; i < 6; i++) {
      const clicked = await evalJs(`(() => {
        const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Xem thêm mẫu'));
        if (btn) { btn.click(); return true; }
        return false;
      })()`);
      if (!clicked) break;
      await pause(120);
    }
    const cdCheck = await evalJs(`${JSON.stringify(CHUNGDOI_CARDS)}.map(item => {
      const card = document.querySelector('[data-template-id="' + item.id + '"]');
      const img = card?.querySelector('img');
      return { code: item.code, id: item.id, present: Boolean(card), imgOk: Boolean(img && img.complete && img.naturalWidth > 0) };
    })`);
    for (const c of cdCheck) {
      assert.equal(c.present, true, `ChungDoi card present: ${c.id}`);
    }
    results.push({ mode: 'chungdoi-cards', cdCheck });

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'batch27-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('BATCH 27 VERIFICATION PASSED:', results.length, 'checks');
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
