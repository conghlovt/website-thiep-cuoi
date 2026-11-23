const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('d:/developer/Website/THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5187;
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
    catalogHover: {},
    templates390: {},
    desktop1280: {},
    failedRequests: [],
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
      if (m.method === 'Network.loadingFailed' && !m.params.blockedReason) {
        results.failedRequests.push(m.params);
      }
      if (m.method === 'Runtime.exceptionThrown') {
        results.consoleErrors.push(m.params.exceptionDetails?.text || 'exception');
      }
    });

    // =========================================================================
    // 1. CATALOG HOVER LIVE PREVIEW ("video"): CL-057, CL-018, CL-034, CL-055
    // =========================================================================
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const hoverTargets = [
      { code: 'CL-057', slug: 'thiep-cuoi-57' },
      { code: 'CL-018', slug: 'thiep-cuoi-18' },
      { code: 'CL-034', slug: 'thiep-cuoi-34' },
      { code: 'CL-055', slug: 'thiep-cuoi-55' },
    ];
    for (const { code, slug } of hoverTargets) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1, pointerType: 'mouse' });
      await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await pause(120);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: code });
      const tid = `cl-${slug}`;
      await wait(`Boolean(document.querySelector('[data-template-id="${tid}"]'))`);
      await pause(250);

      await evalJs(`document.querySelector('[data-template-id="${tid}"]').scrollIntoView({ behavior: 'instant', block: 'center' })`);
      await pause(200);
      const box = await evalJs(`(() => {
        const r = document.querySelector('[data-template-id="${tid}"]').getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) };
      })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5, pointerType: 'mouse' });
      await pause(80);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y, pointerType: 'mouse' });
      await pause(2100);

      const hoverCheck = await evalJs(`(() => {
        const card = document.querySelector('[data-template-id="${tid}"]');
        const img = card?.querySelector('img');
        const ifr = card?.querySelector('iframe');
        const d = ifr?.contentDocument;
        const w = d?.defaultView;
        const root = d?.querySelector('[data-autoscroll-root]');
        const bound = d ? [...d.querySelectorAll('[data-cl-animation-bound="true"]')] : [];
        const inView = bound.filter(el => {
          const r = el.getBoundingClientRect();
          return r.bottom > 0 && r.top < (w?.innerHeight || 800) && r.width > 2 && r.height > 2;
        });
        const visibleInView = inView.filter(el => {
          const op = parseFloat(w.getComputedStyle(el).opacity || '1');
          return op >= 0.85;
        });
        const brokenImgs = d ? [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length : -1;
        return {
          thumbLoaded: Boolean(img && img.complete && img.naturalWidth > 0),
          hasIframe: Boolean(ifr),
          scrollTop: root ? Math.round(root.scrollTop) : 0,
          scrollHeight: root ? Math.round(root.scrollHeight) : 0,
          inViewCount: inView.length,
          visibleInViewCount: visibleInView.length,
          inViewVisibleRatio: inView.length > 0 ? Number((visibleInView.length / inView.length).toFixed(2)) : 0,
          brokenImgs,
        };
      })()`);
      results.catalogHover[code] = hoverCheck;
      await shot(`f_hover_${code}`);
    }

    // =========================================================================
    // 2. ALL TEMPLATES ON /preview/<slug> AT 390x844 (MOBILE FIRST)
    // =========================================================================
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

    const previewTemplates = [
      { code: 'CL-023', slug: 'thiep-cuoi-23', captures: ['top', 'mid', 'rsvp'] },
      { code: 'CL-008', slug: 'thiep-cuoi-8', captures: ['top', 'poem'] },
      { code: 'CL-011', slug: 'thiep-cuoi-11', captures: ['top', 'mid', 'bot'] },
      { code: 'CL-030', slug: 'thiep-cuoi-30', captures: ['top', 'mid'] },
      { code: 'CL-012', slug: 'thiep-cuoi-12', captures: ['top', 'poem', 'story'] },
      { code: 'CL-004', slug: 'thiep-cuoi-4', captures: ['top', 'poem'] },
      { code: 'CL-041', slug: 'thiep-cuoi-41', captures: ['top', 'date', 'gift'] },
      { code: 'CL-021', slug: 'thiep-cuoi-21', captures: ['top', 'timeline', 'story'] },
      { code: 'CL-014', slug: 'thiep-cuoi-14', captures: ['top', 'inv', 'mid'] },
      { code: 'CL-006', slug: 'thiep-cuoi-6', captures: ['top', 'mid'] },
      { code: 'CL-010', slug: 'thiep-cuoi-10', captures: ['top', 'poem'] },
      { code: 'CL-031', slug: 'thiep-cuoi-31', captures: ['top', 'cal'] },
      { code: 'CL-003', slug: 'thiep-cuoi-3', captures: ['top', 'mid'] },
      { code: 'CL-015', slug: 'thiep-cuoi-15', captures: ['top', 'cal', 'bot'] },
      { code: 'CL-020', slug: 'thiep-cuoi-20', captures: ['top', 'cal', 'bot'] },
      { code: 'CL-050', slug: 'thiep-cuoi-50', captures: ['top', 'parents'] },
      { code: 'CL-055', slug: 'thiep-cuoi-55', captures: ['top'] },
      { code: 'CL-057', slug: 'thiep-cuoi-57', captures: ['top'] },
      { code: 'CL-018', slug: 'thiep-cuoi-18', captures: ['top'] },
      { code: 'CL-034', slug: 'thiep-cuoi-34', captures: ['top'] },
      { code: 'CL-002', slug: 'thiep-cuoi-2', captures: ['top', 'poem'] },
    ];

    for (const item of previewTemplates) {
      const { code, slug, captures } = item;
      await send('Page.navigate', { url: `${BASE}/preview/${slug}` });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="${slug}"]')`);
      await pause(600);

      // Open cover / curtain / envelope if still closed
      await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const badge = d.querySelector('.cl-curtain-badge, .card-opening-container, .envelope-container, [data-cl-open-trigger]');
        if (badge && d.documentElement.dataset.clCoverOpen !== 'true') {
          try { badge.click(); } catch {}
        }
      })()`);
      await pause(550);

      // Capture CL-050 anim delays BEFORE scrolling mutates anything (they're static attributes anyway)
      let extra = {};
      if (slug === 'thiep-cuoi-31') {
        // Test initial hero + interactive click on rdhccjuxnL / u68hT1884a
        const beforeClick = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const t = d.querySelector('[data-node-id="Tf2ZidyUhx"]');
          const boundHero = [...d.querySelectorAll('[data-cl-animation-bound="true"]')].filter(el => el.dataset.clAnimType && el.dataset.clAnimType !== 'none');
          return {
            tf2Rect: t ? (() => { const r = t.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), text: t.textContent?.trim() }; })() : null,
            activeHeroAnimCount: boundHero.length,
          };
        })()`);
        await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const btn = d.querySelector('[data-node-id="rdhccjuxnL"], [data-node-id="u68hT1884a"]');
          if (btn) btn.click();
        })()`);
        await pause(180);
        const duringClick = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const hero = [...d.querySelectorAll('[data-cl-animation-bound="true"]')].slice(0, 6).map(el => ({
            nid: el.closest('[data-node-id]')?.dataset?.nodeId || el.dataset?.nodeId,
            rev: el.classList.contains('is-revealed'),
            type: el.dataset.clAnimType,
          }));
          return { hero };
        })()`);
        await pause(900);
        extra.clickMotion = { beforeClick, duringClick };
      }

      if (slug === 'thiep-cuoi-50') {
        extra.layerDelays = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const layers = {
            L0: ['4E_OOLu_pV', 'aSlHlyYFmP', 'NQbmpaYkHz'],
            L1: ['_kPpGALz2k', '36Lmyihi4k', 'GyLt36LsHF'],
            L2: ['3ak24rsxfK', 'tRI9Emw4t5', 'FJBtMbnysT'],
            L3: ['7z7AQTr61T', 'nzO35u_DAx', 'JNAipqgQZJ'],
          };
          const out = { layers: {}, strictLayerOrder: false };
          const maxDelay = {};
          const minDelay = {};
          for (const [layerName, ids] of Object.entries(layers)) {
            out.layers[layerName] = {};
            const vals = [];
            for (const id of ids) {
              const node = d.querySelector('[data-node-id="' + id + '"]');
              const anim = node?.matches('[data-cl-animation-bound="true"]') ? node : node?.querySelector('[data-cl-animation-bound="true"]');
              const delayStr = anim?.dataset?.clAnimDelay ?? null;
              if (delayStr !== null) vals.push(Number(delayStr));
              out.layers[layerName][id] = {
                delay: delayStr,
                duration: anim?.dataset?.clAnimDuration ?? null,
                type: anim?.dataset?.clAnimType ?? null,
              };
            }
            maxDelay[layerName] = vals.length ? Math.max(...vals) : NaN;
            minDelay[layerName] = vals.length ? Math.min(...vals) : NaN;
          }
          out.strictLayerOrder =
            maxDelay.L0 < minDelay.L1 &&
            maxDelay.L1 < minDelay.L2 &&
            maxDelay.L2 < minDelay.L3;
          return out;
        })()`);
      }

      // Sweep scroll from top to bottom so every reveal settles cleanly
      const totalH = await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const r = d.querySelector('[data-autoscroll-root]');
        return r ? r.scrollHeight : 2500;
      })()`);

      await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = 0`);
      await pause(750);
      if (captures.includes('top')) await shot(`f_${slug}_top`);

      for (let y = 450; y <= totalH; y += 480) {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${y}`);
        await pause(280);
      }
      await pause(650);

      // Capture named bands per template
      const scrollAndShot = async (key, finderJs) => {
        if (!captures.includes(key)) return;
        const found = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const r = d.querySelector('[data-autoscroll-root]');
          const el = ${finderJs};
          if (!r || !el) return false;
          const rect = el.getBoundingClientRect();
          r.scrollTop = Math.max(0, r.scrollTop + rect.top - 140);
          return true;
        })()`);
        if (found) {
          await pause(700);
          await shot(`f_${slug}_${key}`);
        }
      };

      await scrollAndShot('mid', `d.querySelector('[data-node-id="jr_T7b84Mk"], [data-node-id="COIXaFVC2U"], [data-node-id="EgYPeysvFD"]') || d.querySelector('[data-section-id]')?.nextElementSibling`);
      await scrollAndShot('bot', `d.querySelector('[data-node-id="tJ-9N-21hR"], [data-node-id="fUIhhNOXa5"], .PluginForm') || [...d.querySelectorAll('[data-section-id], section')].slice(-1)[0]`);
      await scrollAndShot('rsvp', `d.querySelector('[data-node-id="5FgShL9Np_"], .PluginForm')`);
      await scrollAndShot('poem', `d.querySelector('[data-node-id="QWDKQJT-dp"], [data-node-id="FRppO_ofLD"]') || [...d.querySelectorAll('[data-node-id]')].find(el => el.innerText && el.innerText.length > 40)`);
      await scrollAndShot('story', `d.querySelector('[data-node-id="faWCtrVrfM"], [data-node-id="3aeEd8GOHd"]') || [...d.querySelectorAll('[data-node-id]')].find(el => /câu chuyện|story|yêu|love/i.test(el.innerText || ''))`);
      await scrollAndShot('date', `d.querySelector('.Countdown, [data-node-id="NKKWM6uHXO"]') || [...d.querySelectorAll('[data-node-id]')].find(el => /save the date|tháng/i.test(el.innerText || ''))`);
      await scrollAndShot('gift', `d.querySelector('[data-node-id="SXF3_cn67-"], [data-node-id="ucpjratkNS"], [data-node-id="FHCFv5uh4I"]')`);
      await scrollAndShot('timeline', `d.querySelector('[data-node-id="pCCVUyJdao"]')`);
      await scrollAndShot('inv', `d.querySelector('[data-node-id="kFLdq9Geby"], [data-node-id="4ZffkAWwjM"]')`);
      await scrollAndShot('cal', `d.querySelector('.calendar .template-two, .calendar .template-one, .calendar')`);
      await scrollAndShot('parents', `d.querySelector('[data-node-id="95oxLhjfhU"], [data-node-id="KLD1JUro-B"]')`);

      // For generic mid if not hit cleanly by nodeIds
      if (captures.includes('mid') && !fs.existsSync(path.join(OUT_DIR, `f_${slug}_mid.png`))) {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${Math.round(totalH * 0.42)}`);
        await pause(650);
        await shot(`f_${slug}_mid`);
      }

      if (slug === 'thiep-cuoi-11') {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${Math.round(totalH * 0.58)}`);
        await pause(650);
        await shot('f_thiep-cuoi-11_gal1');
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${Math.round(totalH * 0.80)}`);
        await pause(650);
        await shot('f_thiep-cuoi-11_gal2');
      }
      if (slug === 'thiep-cuoi-15') {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${Math.max(0, Math.round(totalH - 844))}`);
        await pause(650);
        await shot('f_thiep-cuoi-15_bot');
      }

      // Detailed template assertions
      const metrics = await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const w = d.defaultView;
        const imgs = [...d.querySelectorAll('img')];
        const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src') || 'empty');
        const allText = d.body?.innerText || '';
        const cineloveMentions = (allText.match(/cinelove/gi) || []).length;
        return {
          imgCount: imgs.length,
          brokenImgs,
          cineloveMentions,
          scrollHeight: ${Math.round(totalH)},
        };
      })()`);

      if (slug === 'thiep-cuoi-23') {
        extra.rsvpCheck = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const f = d.querySelector('[data-node-id="5FgShL9Np_"]');
          const n = d.querySelector('[data-node-id="5HfYBGdflM"]');
          const fr = f?.getBoundingClientRect();
          const nr = n?.getBoundingClientRect();
          return {
            rsvpWidth: fr ? Math.round(fr.width) : null,
            rsvpBottom: fr ? Math.round(fr.bottom) : null,
            nextTextTop: nr ? Math.round(nr.top) : null,
            overlapsNext: Boolean(fr && nr && fr.bottom > nr.top + 2),
          };
        })()`);
      }

      if (slug === 'thiep-cuoi-11') {
        extra.cleanAssets = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const w = d.defaultView;
          const srcs = [
            ...[...d.querySelectorAll('img')].map(el => el.getAttribute('src') || ''),
            ...[...d.querySelectorAll('[style*="background-image"]')].map(el => w.getComputedStyle(el).backgroundImage || ''),
          ].join('\\n');
          const expected = [
            '76e0a2db6b91bfd0865ad33a-v2.webp',
            '132fe766f7a046701fcc777a-v3.webp',
            '5ae1ecce8e410179f907b7e3-v4.webp',
            '932d788a74a039a92e600378-v4.webp',
            '91a1e7c1170255ddae6f77ea-v2.webp',
            'e707e45ec9cde131cf3b207f-v3.webp',
          ];
          const found = {};
          for (const e of expected) found[e] = srcs.includes(e);
          return found;
        })()`);
      }

      if (slug === 'thiep-cuoi-41') {
        extra.giftCheck = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const poem = d.querySelector('[data-node-id="NKKWM6uHXO"]')?.getBoundingClientRect();
          const gifts = ['SXF3_cn67-', 'ucpjratkNS', 'FHCFv5uh4I'].map(id => {
            const r = d.querySelector('[data-node-id="' + id + '"]')?.getBoundingClientRect();
            return {
              id,
              left: r ? Math.round(r.left) : null,
              right: r ? Math.round(r.right) : null,
              top: r ? Math.round(r.top) : null,
              bottom: r ? Math.round(r.bottom) : null,
              overlaps: Boolean(r && poem && r.left < poem.right - 2 && r.right > poem.left + 2 && r.top < poem.bottom - 2 && r.bottom > poem.top + 2),
            };
          });
          const overlapPoem = gifts.some(g => g.overlaps);
          return { poemBottom: poem ? Math.round(poem.bottom) : null, poemTop: poem ? Math.round(poem.top) : null, gifts, overlapPoem };
        })()`);
      }

      if (slug === 'thiep-cuoi-21') {
        extra.timelineCheck = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const w = d.defaultView;
          const confetti = d.querySelector('[data-node-id="pCCVUyJdao"]');
          return { confettiZ: confetti ? w.getComputedStyle(confetti).zIndex : null };
        })()`);
      }

      if (slug === 'thiep-cuoi-15') {
        extra.calOneCheck = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const w = d.defaultView;
          const one = d.querySelector('.calendar .template-one');
          const back = d.querySelector('.calendar .template-one .one-back');
          return {
            opacity: one ? w.getComputedStyle(one).opacity : null,
            backBg: back ? w.getComputedStyle(back).backgroundColor : null,
          };
        })()`);
        extra.rsvpPoemCheck = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const rsvp = d.querySelector('[data-node-id="I_ExZ8e8Me"]')?.getBoundingClientRect();
          const poem = d.querySelector('[data-node-id="BtQr6Cxltb"]')?.getBoundingClientRect();
          return {
            rsvpBottom: rsvp ? Math.round(rsvp.bottom) : null,
            poemTop: poem ? Math.round(poem.top) : null,
            overlapsPoem: Boolean(rsvp && poem && rsvp.bottom > poem.top - 4),
          };
        })()`);
      }

      if (slug === 'thiep-cuoi-31' || slug === 'thiep-cuoi-20') {
        extra.calTwoCheck = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const w = d.defaultView;
          const shadow = d.querySelector('.calendar .template-two .shadow');
          const week = d.querySelector('.calendar .template-two .body-week');
          const day = d.querySelector('.calendar .template-two .date-day');
          return {
            shadowTop: shadow ? w.getComputedStyle(shadow).top : null,
            shadowBg: shadow ? w.getComputedStyle(shadow).backgroundColor : null,
            weekColor: week ? w.getComputedStyle(week).color : null,
            dayColor: day ? w.getComputedStyle(day).color : null,
          };
        })()`);
      }

      results.templates390[code] = { ...metrics, ...extra };
    }

    // =========================================================================
    // 3. DESKTOP 1280x800 SANITY & LAYOUT CHECKS
    // =========================================================================
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const desktopSlugs = [
      'thiep-cuoi-23',
      'thiep-cuoi-11',
      'thiep-cuoi-12',
      'thiep-cuoi-4',
      'thiep-cuoi-41',
      'thiep-cuoi-31',
      'thiep-cuoi-15',
      'thiep-cuoi-50',
      'thiep-cuoi-55',
      'thiep-cuoi-2',
    ];
    for (const slug of desktopSlugs) {
      await send('Page.navigate', { url: `${BASE}/preview/${slug}` });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="${slug}"]')`);
      await pause(650);
      await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const badge = d.querySelector('.cl-curtain-badge, .card-opening-container, .envelope-container, [data-cl-open-trigger]');
        if (badge && d.documentElement.dataset.clCoverOpen !== 'true') {
          try { badge.click(); } catch {}
        }
      })()`);
      await pause(500);
      const dRes = await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const broken = [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length;
        const hOverflow = document.documentElement.scrollWidth > window.innerWidth + 4 || d.documentElement.scrollWidth > d.documentElement.clientWidth + 4;
        return { broken, hOverflow };
      })()`);
      results.desktop1280[slug] = dRes;
      if (['thiep-cuoi-23', 'thiep-cuoi-15', 'thiep-cuoi-50', 'thiep-cuoi-11'].includes(slug)) {
        await shot(`f_desk_${slug}`);
      }
    }

    fs.writeFileSync(path.join(OUT_DIR, 'batch31-results.json'), JSON.stringify(results, null, 2));
    console.log('BATCH31 VERIFICATION COMPLETE');
    console.log(JSON.stringify(results, null, 2));
  } finally {
    try { ws.close(); } catch {}
    stopChrome();
    try { execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
  }
})();
