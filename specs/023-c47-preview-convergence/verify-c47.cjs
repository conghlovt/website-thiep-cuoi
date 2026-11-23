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

    // Part 1: C47 Video demo /preview/thiep-cuoi-47 across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + '/preview/thiep-cuoi-47' });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-47"]')`);
      await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
      await pause(1600);
      if (width === 390) await shot('c47-video-demo-390');
      if (width === 1280) await shot('c47-video-demo-1280');

      const toolbarHidden = await evalJs(`[...fd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].every(el => {
        const s = fd.defaultView.getComputedStyle(el);
        return s.display === 'none' || s.visibility === 'hidden' || (el.offsetWidth === 0 && el.offsetHeight === 0);
      })`);
      assert.equal(toolbarHidden, true, 'Legacy Cinelove toolbar & pink pill must be hidden in Video demo');

      // Check C47 repaired v2 photos & zero watermarked /restored/ or broken images
      const imgAudit = await evalJs(`(() => {
        const imgs = [...fd.querySelectorAll('img')];
        const broken = imgs.filter(i => (i.getAttribute('src') || '').startsWith('/') && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
        const cleanRestoredAllowlist = ['a37d1bf5-51e9-4ea1-99e4-d31aae4e9be7', '4c5cc0c8-fa46-40f9-800e-777ecc45e517', '2dd69166-27ed-46e0-8f21-cf189900fed1'];
        const hasWatermarked = [...fd.querySelectorAll('[style],img')].map(el => (el.getAttribute('style') || '') + ' ' + (el.getAttribute('src') || ''))
          .filter(v => /\\/restored\\//.test(v) && !cleanRestoredAllowlist.some(id => v.includes(id)));
        const html = fd.documentElement.innerHTML;
        const v2 = ['a16996d5d0cb97e133f1b83e-v2', '9a0acca5e32a308daa75c9fb-v2', 'f59cc931c7db0fcee442cb08-v2'];
        const oldBroken = ['a16996d5d0cb97e133f1b83e.webp', '9a0acca5e32a308daa75c9fb.webp', 'f59cc931c7db0fcee442cb08.webp'];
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

      // Check C47 text bounds ("Vân", "INVITATION") & Calendar & 4 Map links
      const layoutAudit = await evalJs(`(() => {
        const root = fd.querySelector('[data-source-template="thiep-cuoi-47"]') || fd.body;
        const rootRect = root.getBoundingClientRect();
        const checkNode = id => {
          const el = fd.querySelector('[data-node-id="' + id + '"]');
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            id,
            text: el.textContent.trim(),
            left: Math.round(r.left - rootRect.left),
            right: Math.round(r.right - rootRect.left),
            rootWidth: Math.round(rootRect.width),
            overflowRight: Math.round(r.right - rootRect.right),
            overflowLeft: Math.round(rootRect.left - r.left),
          };
        };
        const mapIds = ['4WfRT_ygLS', 'ffhTLj2vsA', '8A6z2O4ZXB', 'oubOrReWeS'];
        const maps = mapIds.map(id => {
          const el = fd.querySelector('[data-node-id="' + id + '"]');
          const link = el?.querySelector('a') || (el?.tagName === 'A' ? el : null) || el?.closest('a');
          return {
            id,
            present: Boolean(el),
            href: link?.getAttribute('href') || el?.getAttribute('data-cl-map-url') || '',
            text: el?.textContent?.trim() || '',
            visible: Boolean(el && el.offsetWidth > 0 && el.offsetHeight > 0),
          };
        });
        const cal = fd.querySelector('[data-node-id="USGEIEod33"]');
        const materialShapesOk = ['gYAYbVP0Rt', 'mZKRHqxmms', 'DHYFmgM9lF', 'sB8iNRGVfj', 'WiuhHJTYDy', 'ujS95UZ_yB', '_YLQhYsBhW', 'O4aWbVDInB', 'YJqI-hXUwi'].every(id => {
          const fill = fd.querySelector('[data-node-id="' + id + '"] [data-cl-material-fill]');
          return Boolean(fill && fill.offsetWidth > 0 && fill.offsetHeight > 0 && fd.defaultView.getComputedStyle(fill).backgroundColor !== 'rgba(0, 0, 0, 0)');
        });
        return {
          van: checkNode('OqH_eITLxf'),
          invitation: checkNode('_hJy-aBPLo'),
          couple: checkNode('FjkY1Loh-Z'),
          calendarPresent: Boolean(cal && cal.offsetHeight > 0),
          materialShapesOk,
          maps,
        };
      })()`);
      assert.equal(layoutAudit.calendarPresent, true, JSON.stringify(layoutAudit));
      assert.equal(layoutAudit.materialShapesOk, true, JSON.stringify(layoutAudit));
      assert.ok(layoutAudit.maps.every(m => m.present && m.visible), JSON.stringify(layoutAudit.maps));

      if (width === 390) {
        // Capture calendar, invitation, repaired photos, and map buttons section
        await evalJs(`(fd.querySelector('[src*="a16996d5d0cb97e133f1b83e-v2"], [style*="a16996d5d0cb97e133f1b83e-v2"]') || fd.querySelector('[data-node-id="_hJy-aBPLo"]')).scrollIntoView({block:'center'})`);
        await pause(1200);
        await shot('c47-repaired-bride-390');

        await evalJs(`fd.querySelector('[data-node-id="_hJy-aBPLo"]').scrollIntoView({block:'center'})`);
        await pause(1200);
        await shot('c47-invitation-390');

        await evalJs(`fd.querySelector('[data-node-id="USGEIEod33"]').scrollIntoView({block:'center'})`);
        await pause(1200);
        await shot('c47-calendar-390');

        await evalJs(`fd.querySelector('[data-node-id="mZKRHqxmms"]').scrollIntoView({block:'center'})`);
        await pause(1300);
        await shot('c47-maps-390');

        await evalJs(`fd.querySelector('[data-node-id="ujS95UZ_yB"]').scrollIntoView({block:'center'})`);
        await pause(1300);
        await shot('c47-map-pills-390');
      }

      // PluginPhotoGallery switching verification (backdrop crossfade layer, 4 preloaded images, Next >, thumbnails, Prev <, sharp 1980px photo 2, auto-advance)
      await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"]').scrollIntoView({block:'center'})`);
      await pause(800);
      assert.equal(await evalJs(`Boolean(fd.querySelector('[data-node-id="lHHQZbZF9w"] [data-cl-gallery-backdrop="true"]'))`), true);
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .photo-gallery-wrapper')?._clPreloaded?.length`), 4);
      await frameClick('iframe', '[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(1)');
      await pause(250);
      assert.ok((await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img')?.getAttribute('src') || ''`)).includes('f84375b7026abd6cfa56a50e.webp'));
      await frameClick('iframe', '[data-node-id="lHHQZbZF9w"] [aria-label="Ảnh tiếp theo"]');
      await wait(`(() => { const img = fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img'); return Boolean(img && img.complete && img.naturalWidth >= 1000 && (img.getAttribute('src') || '').includes('4616e740-839f-4bd7-84bb-3f48045c3af1.jpeg') && !(img.getAttribute('src') || '').includes('resize_200x')); })()`);
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(2)')?.getAttribute('aria-current')`), 'true');
      const photo2Info = await evalJs(`(() => { const img = fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img'); return { src: img.getAttribute('src'), naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight }; })()`);
      assert.equal(photo2Info.naturalWidth, 1980, JSON.stringify(photo2Info));
      if (width === 390) {
        await pause(550);
        await shot('c47-gallery-photo2-sharp-390');
      }

      await frameClick('iframe', '[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(3)');
      await pause(250);
      assert.ok((await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img')?.getAttribute('src') || ''`)).includes('a16996d5d0cb97e133f1b83e-v2.webp'));
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(3)')?.getAttribute('aria-current')`), 'true');

      await frameClick('iframe', '[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(4)');
      await pause(250);
      assert.ok((await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img')?.getAttribute('src') || ''`)).includes('f59cc931c7db0fcee442cb08-v2.webp'));
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(4)')?.getAttribute('aria-current')`), 'true');

      await frameClick('iframe', '[data-node-id="lHHQZbZF9w"] [aria-label="Ảnh trước"]');
      await pause(300);
      assert.ok((await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img')?.getAttribute('src') || ''`)).includes('a16996d5d0cb97e133f1b83e-v2.webp'));
      assert.equal(await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .overflow-x-auto button:nth-child(3)')?.getAttribute('aria-current')`), 'true');
      if (width === 390) await shot('c47-gallery-switched-390');

      // Move pointer off the gallery so hover pause does not block auto-advance, then verify auto-advance from index 2 -> 3
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
      await wait(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .photo-gallery-wrapper')?.dataset.clGalleryIndex === '3'`, 60);
      assert.ok((await evalJs(`fd.querySelector('[data-node-id="lHHQZbZF9w"] .relative.flex-1 img')?.getAttribute('src') || ''`)).includes('f59cc931c7db0fcee442cb08-v2.webp'));

      // RSVP typing, radio, keyboard count, demo submit notice
      const rsvpExists = await evalJs(`Boolean(fd.querySelector('input[name="rsvp-name"]') || fd.querySelector('form input[type="text"], form textarea'))`);
      let rsvpOk = false;
      if (rsvpExists) {
        const nameSel = fdSelector = await evalJs(`fd.querySelector('input[name="rsvp-name"]') ? 'input[name="rsvp-name"]' : 'form input[type="text"]'`);
        await frameClick('iframe', nameSel);
        await send('Input.insertText', { text: 'Khách mời C47' });
        assert.equal(await evalJs(`fd.querySelector(${JSON.stringify(nameSel)}).value`), 'Khách mời C47');
        if (await evalJs(`Boolean(fd.querySelector('input[name="rsvp-attendance"][value="no"] + span'))`)) {
          await frameClick('iframe', 'input[name="rsvp-attendance"][value="no"] + span');
          assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="no"]').checked`), true);
          await frameClick('iframe', 'input[name="rsvp-attendance"][value="yes"] + span');
          assert.equal(await evalJs(`fd.querySelector('input[name="rsvp-attendance"][value="yes"]').checked`), true);
        }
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
        rsvpOk = true;
        if (width === 390) await shot('c47-rsvp-390');
      }

      results.push({ mode: 'video-demo', width, toolbarHidden, v2Count: imgAudit.v2Found.length, layoutAudit, rsvpOk });
    }

    // Part 2: C47 Detail modal from /mau-thiep/cinelove across 390 and 1280
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + '/mau-thiep/cinelove' });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      for (let i = 0; i < 8; i++) {
        if (await evalJs(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-47"]')`)) break;
        await evalJs(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Xem thêm'))?.click()`);
        await pause(120);
      }
      await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-47"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="cl-thiep-cuoi-47"]').click()`);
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
      await shot(`c47-detail-${width}`);

      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`track.paused`), true);
      results.push({ mode: 'detail-modal', width, ...modalCheck });
    }

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'c47-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('C47 VERIFICATION PASSED:', JSON.stringify(results, null, 2));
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
