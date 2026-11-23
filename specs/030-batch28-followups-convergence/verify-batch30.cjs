const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('d:/developer/Website/THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5186;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = __dirname;
const pause = ms => new Promise(r => setTimeout(r, ms));

async function waitForServer(url) {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(url); if (r.ok) return; } catch {}
    await pause(250);
  }
  throw new Error('Server timeout');
}

(async () => {
  const server = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: FRONTEND, stdio: 'ignore',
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

  const results = {};
  const failedRequests = [];

  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    ws.addEventListener('message', ev => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Network.loadingFailed' && !m.params.blockedReason) {
        failedRequests.push(m.params);
      }
    });

    // 1. CL-028 Catalog desktop & search 'cl28' + mobile + hover
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
    await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
    await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
    await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
    await send('Input.insertText', { text: 'cl28' });
    await wait(`Boolean(document.querySelector('[data-template-id="cl-thiep-cuoi-28"]'))`);
    await pause(400);
    results.cl028Desktop = await evalJs(`(() => {
      const card = document.querySelector('[data-template-id="cl-thiep-cuoi-28"]');
      const img = card?.querySelector('img');
      return img ? { src: img.getAttribute('src'), complete: img.complete, nw: img.naturalWidth, nh: img.naturalHeight } : null;
    })()`);
    await shot('v30_cl028_desktop');

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
    await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
    await evalJs(`(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.includes('Xem thêm')); if (b) b.click(); })()`);
    await wait(`Boolean(document.querySelector('[data-template-id="cl-thiep-cuoi-28"]'))`);
    await evalJs(`document.querySelector('[data-template-id="cl-thiep-cuoi-28"]').scrollIntoView({ block: 'center' })`);
    await pause(500);
    results.cl028Mobile = await evalJs(`(() => {
      const card = document.querySelector('[data-template-id="cl-thiep-cuoi-28"]');
      const img = card?.querySelector('img');
      return img ? { src: img.getAttribute('src'), complete: img.complete, nw: img.naturalWidth, nh: img.naturalHeight } : null;
    })()`);
    await shot('v30_cl028_mobile');

    // 2. CL-110 & CL-060 Modal Curtain + Emblem + Post-click Hero Animations (Desktop 1280)
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    for (const [code, id, slug, checkIds] of [
      ['CL-110', 'cl-thiep-cuoi-tone-xanh', 'thiep-cuoi-tone-xanh', ['Xb7WjJTVlB', 'CSgt3WFzXM', 'zGFJ9hO5ek', 'ixOWKJxMuL']],
      ['CL-060', 'cl-thiep-cuoi-60', 'thiep-cuoi-60', ['FLdlfnNg0M', 'yVBwEU9zaz', 'zmjuWD2yMc', 'rI9u7gpFyx']],
    ]) {
      await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: code });
      await wait(`Boolean(document.querySelector('[data-template-id="${id}"]'))`);
      await evalJs(`document.querySelector('[data-template-id="${id}"]').click()`);
      await wait(`(() => { const ifr = document.querySelector('[role="dialog"] iframe'); return ifr && ifr.classList.contains('opacity-100') && !!ifr.contentDocument?.querySelector('[data-cl-curtain-emblem]'); })()`);
      await pause(300);

      const before = await evalJs(`(() => {
        const d = document.querySelector('[role="dialog"] iframe').contentDocument;
        const w = d.defaultView;
        const panelL = d.querySelector('.card-opening-panel.l');
        const bgImg = panelL ? w.getComputedStyle(panelL).backgroundImage : '';
        const emblem = d.querySelector('[data-cl-curtain-emblem]');
        const heroOps = ${JSON.stringify(checkIds)}.map(nid => {
          const el = d.querySelector('[data-cl-animation-bound][data-node-id="' + nid + '"]') || d.querySelector('[data-node-id="' + nid + '"] [data-cl-animation-bound]') || d.querySelector('[data-node-id="' + nid + '"]');
          return { nid, op: el ? w.getComputedStyle(el).opacity : null, animType: el?.dataset?.clAnimType };
        });
        return {
          bgImgLocal: bgImg.includes('/legacy/cinelove/_external/assets.cinelove.me/assets/opening-effects/') && !bgImg.includes('https://'),
          emblemText: emblem?.textContent?.replace(/\\s+/g, ' ').trim(),
          heroBefore: heroOps,
        };
      })()`);
      await shot(`v30_${slug}_modal_before`);

      // Click curtain badge/container to open
      await evalJs(`(() => {
        const d = document.querySelector('[role="dialog"] iframe').contentDocument;
        (d.querySelector('.cl-curtain-badge') || d.querySelector('.card-opening-container')).click();
      })()`);
      await pause(280);
      const during = await evalJs(`(() => {
        const d = document.querySelector('[role="dialog"] iframe').contentDocument;
        const w = d.defaultView;
        const c = d.querySelector('.card-opening-container');
        const heroState = ${JSON.stringify(checkIds)}.map(nid => {
          const el = d.querySelector('[data-cl-animation-bound][data-node-id="' + nid + '"]') || d.querySelector('[data-node-id="' + nid + '"] [data-cl-animation-bound]') || d.querySelector('[data-node-id="' + nid + '"]');
          return { nid, rev: el?.classList.contains('is-revealed'), tr: el ? w.getComputedStyle(el).transitionDuration : null, op: el ? w.getComputedStyle(el).opacity : null };
        });
        return { hasClassO: c?.classList.contains('o'), clCoverOpen: d.documentElement.dataset.clCoverOpen, heroDuring: heroState };
      })()`);
      await shot(`v30_${slug}_modal_during`);

      await pause(1500);
      const after = await evalJs(`(() => {
        const d = document.querySelector('[role="dialog"] iframe').contentDocument;
        const w = d.defaultView;
        const heroAfter = ${JSON.stringify(checkIds)}.map(nid => {
          const el = d.querySelector('[data-cl-animation-bound][data-node-id="' + nid + '"]') || d.querySelector('[data-node-id="' + nid + '"] [data-cl-animation-bound]') || d.querySelector('[data-node-id="' + nid + '"]');
          return { nid, op: el ? w.getComputedStyle(el).opacity : null };
        });
        return { heroAfter };
      })()`);
      await shot(`v30_${slug}_modal_after`);

      results[code] = { before, during, after };
    }

    // 3. CL-008 Verification on Mobile Video Demo (390x844) + overlap bounding check
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: `${BASE}/preview/thiep-cuoi-8` });
    await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-8"]')`);
    await pause(800);
    results.cl008 = await evalJs(`(() => {
      const d = document.querySelector('iframe').contentDocument;
      const w = d.defaultView;
      const hiddenStubs = ['uNsbRSIVMs', 'nBLw8LaZvG', '4epIi9bDSU', '0ADGls6QqG', 'FHZWNW8_B1', '9HJzXw4Hym', 'vGLx1ZNIiH', 'gtW4UQxtjJ', '3NI4KTNbma', '5NlxvTmXX4', '5ixtxEtlBG', 'q85Crwttrr']
        .map(id => ({ id, disp: d.querySelector('[data-node-id="' + id + '"]') ? w.getComputedStyle(d.querySelector('[data-node-id="' + id + '"]')).display : 'missing' }));
      const whiteShadows = d.querySelectorAll('[data-cl-sharp="white-shadow"]').length;
      const overlapPair = (aId, bId) => {
        const a = d.querySelector('[data-node-id="' + aId + '"]')?.getBoundingClientRect();
        const b = d.querySelector('[data-node-id="' + bId + '"]')?.getBoundingClientRect();
        if (!a || !b) return null;
        const xo = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
        const yo = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        return { pair: aId + '<->' + bId, xOv: Math.round(xo), yOv: Math.round(yo) };
      };
      const overlaps = [
        overlapPair('fM12om4JsW', 'wPi7E0uqdl'),
        overlapPair('fM12om4JsW', '7jGKn-_p1O'),
        overlapPair('JdY-4pCT-H', 'ZVgg6_h-XS'),
        overlapPair('JdY-4pCT-H', 'lbimBsoD8x'),
        overlapPair('JdY-4pCT-H', 'BnVd7H-G6S'),
        overlapPair('Dfcaigpj4c', 'qrmj6sZdYG'),
      ];
      const tasteBox = d.querySelector('[data-node-id="T0susAG5vS"]')?.getBoundingClientRect();
      const rootBox = d.getElementById('root-page-container')?.getBoundingClientRect();
      const bottomPolaroidH = d.querySelector('[data-node-id="sZq9pnqnKT"]')?.style?.height || '';
      return {
        hiddenStubsOk: hiddenStubs.every(x => x.disp === 'none'),
        whiteShadows,
        overlaps,
        tasteRightMargin: tasteBox && rootBox ? Math.round(rootBox.right - tasteBox.right) : null,
        bottomPolaroidH,
      };
    })()`);
    // Scroll & wait settle on key CL-008 bands
    for (const [tag, yScroll] of [['s1', 1200], ['s3', 2880], ['s5', 4560], ['s6', 5320], ['s7', 6020], ['s8', 6660], ['s9', 7100]]) {
      await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${yScroll}`);
      await pause(1200);
      await shot(`v30_cl008_${tag}`);
    }
    // Capture CL-008 fM12om4JsW & JdY-4pCT-H explicitly centered via node bounding box
    for (const [tag, nid] of [['poem_fM12', 'fM12om4JsW'], ['poem_JdY', 'JdY-4pCT-H']]) {
      await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const r = d.querySelector('[data-autoscroll-root]');
        const el = d.querySelector('[data-node-id="${nid}"]');
        if (r && el) {
          const top = parseFloat(el.style.top || '0') * (r.clientWidth / 500);
          r.scrollTop = Math.max(0, top - 90);
        }
      })()`);
      await pause(1200);
      await shot(`v30_cl008_${tag}`);
    }

    // 4. CL-023 Motion Choreography Check (390x844 + 1280x800)
    await send('Page.navigate', { url: `${BASE}/preview/thiep-cuoi-23` });
    await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-23"]')`);
    await pause(500);
    const c23Init = await evalJs(`(() => {
      const d = document.querySelector('iframe').contentDocument;
      const w = d.defaultView;
      const bound = [...d.querySelectorAll('[data-cl-animation-bound="true"]')];
      const animated = bound.filter(el => el.dataset.clAnimType && el.dataset.clAnimType !== 'none');
      const unrevealedBelow = animated.filter(el => !el.classList.contains('is-revealed') && w.getComputedStyle(el).opacity === '0');
      return { totalBound: bound.length, animatedCount: animated.length, unrevealedBelowStart: unrevealedBelow.length };
    })()`);
    await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = 900`);
    await pause(900);
    await shot('v30_cl023_scrolled_390');
    const c23After = await evalJs(`(() => {
      const d = document.querySelector('iframe').contentDocument;
      const midRevealed = [...d.querySelectorAll('[data-cl-animation-bound="true"].is-revealed')].filter(el => el.dataset.clAnimType !== 'none').length;
      return { midRevealed };
    })()`);
    results.cl023 = { ...c23Init, ...c23After };

    // 5. CL-011 Clean Portrait Photos Check (390x844 + 1280x800)
    await send('Page.navigate', { url: `${BASE}/preview/thiep-cuoi-11` });
    await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-11"]')`);
    await pause(600);
    results.cl011 = await evalJs(`(() => {
      const d = document.querySelector('iframe').contentDocument;
      const w = d.defaultView;
      const imgs = [...d.querySelectorAll('img')].map(el => el.getAttribute('src') || '');
      const bgs = [...d.querySelectorAll('[style*="background-image"]')].map(el => w.getComputedStyle(el).backgroundImage);
      const allSrc = [...imgs, ...bgs].join('\\n');
      return {
        hasOldDirtyE28b: allSrc.includes('inpainted/e28b3d7090e87845b7e95e89.webp'),
        hasCleanV2E28b: allSrc.includes('repaired/e28b3d7090e87845b7e95e89-v2.webp'),
        hasCleanV35ae1: allSrc.includes('repaired/5ae1ecce8e410179f907b7e3-v3.webp'),
        hasCleanV3932d: allSrc.includes('repaired/932d788a74a039a92e600378-v3.webp'),
        hasCleanV2E707: allSrc.includes('repaired/e707e45ec9cde131cf3b207f-v2.webp'),
        hasCleanV2132f: allSrc.includes('repaired/132fe766f7a046701fcc777a-v2.webp'),
        brokenImgs: [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length,
      };
    })()`);
    // Scroll directly to the e28b node outer wrapper and center it in viewport
    await evalJs(`(() => {
      const d = document.querySelector('iframe').contentDocument;
      const r = d.querySelector('[data-autoscroll-root]');
      const target = [...d.querySelectorAll('img,[style*="background-image"]')].find(el => (el.getAttribute('src') || el.getAttribute('style') || '').includes('e28b3d70'));
      const rect = target?.getBoundingClientRect();
      if (r && rect) r.scrollTop = Math.max(0, r.scrollTop + rect.top - 160);
    })()`);
    await pause(900);
    await shot('v30_cl011_e28b_portrait');
    await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = 0`);
    await pause(600);
    await shot('v30_cl011_cover');

    // Desktop 1280 sanity check on CL-011, CL-023, CL-008
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/preview/thiep-cuoi-23` });
    await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-23"]')`);
    await pause(600);
    await shot('v30_cl023_1280');

    results.failedRequests = failedRequests;
    fs.writeFileSync(path.join(OUT, 'batch30-verification.json'), JSON.stringify(results, null, 2));
    console.log('VERIFICATION RESULTS:', JSON.stringify(results, null, 2));
  } finally {
    ws.close();
    stopChrome();
    try { execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
  }
})();
