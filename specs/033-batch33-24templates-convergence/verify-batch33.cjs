const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('d:/developer/Website/THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5196;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT_DIR = 'C:/Users/ChienCong/.gemini/antigravity/brain/9c4b1b7b-f50c-47d2-8ece-65bd77d5427d/scratch/b33_final';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const BATCH33 = [
  ['CL-009', 'thiep-cuoi-9'],
  ['CL-024', 'thiep-cuoi-24'],
  ['CL-037', 'thiep-cuoi-37'],
  ['CL-054', 'thiep-cuoi-54'],
  ['CL-114', 'thiep-cuoi-114'],
  ['CL-032', 'thiep-cuoi-32'],
  ['CL-022', 'thiep-cuoi-22'],
  ['CL-033', 'thiep-cuoi-33'],
  ['CL-035', 'thiep-cuoi-35'],
  ['CL-029', 'thiep-cuoi-29'],
  ['CL-013', 'thiep-cuoi-13'],
  ['CL-026', 'thiep-cuoi-26'],
  ['CL-081', 'thiep-cuoi-81'],
  ['CL-027', 'thiep-cuoi-27'],
  ['CL-101', 'thiep-cuoi-101'],
  ['CL-069', 'thiep-cuoi-69'],
  ['CL-025', 'thiep-cuoi-25'],
  ['CL-079', 'thiep-cuoi-79'],
  ['CL-070', 'thiep-cuoi-70'],
  ['CL-075', 'thiep-cuoi-75'],
  ['CL-066', 'thiep-cuoi-66'],
  ['CL-106', 'thiep-cuoi-106'],
  ['CL-074', 'thiep-cuoi-74'],
  ['CL-073', 'thiep-cuoi-73'],
];

const REGRESSION = [
  ['CL-042', 'thiep-cuoi-42'],
  ['CL-060', 'thiep-cuoi-60'],
];

const MOBILE_BANDS = {
  'thiep-cuoi-9': [['top', 0]],
  'thiep-cuoi-24': [['top', 0], ['cal', '.calendar']],
  'thiep-cuoi-37': [['top', 0], ['map', 'ZdEprdfXPR']],
  'thiep-cuoi-54': [['tl', '_wqh4WjmdD'], ['date', '6O9cKdw74W']],
  'thiep-cuoi-114': [['venue', 'lnCEBf0zOn']],
  'thiep-cuoi-32': [['top', 0], ['cal', 'lIzcD16-jF'], ['groom', 'S9iekDDdnq']],
  'thiep-cuoi-22': [['top', 'gG6EK3pbhq'], ['mid2', 'DUddzc6v3S']],
  'thiep-cuoi-33': [['top', 0], ['poem', 'jE2njJZ9EB'], ['cal', 'Ol53qeOFxL']],
  'thiep-cuoi-35': [['top', 0], ['map', 'BUCQNjBp57']],
  'thiep-cuoi-29': [['top', 0], ['map', '4-rxSpwSbo']],
  'thiep-cuoi-13': [['cal', 'wn7NkNV5h9'], ['map', 'elBHRGCL4s']],
  'thiep-cuoi-26': [['top', 0]],
  'thiep-cuoi-81': [['top', 0], ['leftEdge', 420]],
  'thiep-cuoi-27': [['top', 0], ['cal', '.calendar']],
  'thiep-cuoi-101': [['tl', 'KhA8clE73c'], ['photo2', 'LuL8kEb_yH']],
  'thiep-cuoi-69': [['clip', 'zjSmhzBVNu']],
  'thiep-cuoi-25': [['map', 'xXrNSQTsp_'], ['roseGirl', 900]],
  'thiep-cuoi-79': [['top', 0], ['names', 'dp5oo6_lhf']],
  'thiep-cuoi-70': [['top', 0], ['cal', '.calendar'], ['dot', 'L33o8N6amW']],
  'thiep-cuoi-75': [['top', 0], ['cal', 'sSSTgaPhSs']],
  'thiep-cuoi-66': [['top', 0], ['hdr2', 'WhXJTj3EVq'], ['alb', 'ByqqlvvKOy']],
  'thiep-cuoi-106': [['top', 0], ['toast', 950]],
  'thiep-cuoi-74': [['photo1', 'fp1suHn5Ih'], ['cal', 'mCcTCRGOhU'], ['sweet', 'LSbEwdY3N3']],
  'thiep-cuoi-73': [['rsvp', 'hniLZXxuV7']],
};

const DESKTOP_BANDS = {
  'thiep-cuoi-33': ['poem', 'jE2njJZ9EB'],
  'thiep-cuoi-13': ['cal', 'wn7NkNV5h9'],
  'thiep-cuoi-66': ['hdr2', 'WhXJTj3EVq'],
  'thiep-cuoi-75': ['cal', 'sSSTgaPhSs'],
  'thiep-cuoi-32': ['cal', 'lIzcD16-jF'],
  'thiep-cuoi-73': ['rsvp', 'hniLZXxuV7'],
};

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
    modals: {},
    mobile390: {},
    desktop1280: {},
    rsvpTests: {},
    consoleErrors: [],
    summary: {},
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

    // 1. Desktop 1280x800: Catalog hover audit across all 24 + 2 regression
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    for (const [code, slug] of [...BATCH33, ...REGRESSION]) {
      const tid = `cl-${slug}`;
      await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`, 90);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await pause(80);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: code });
      await wait(`Boolean(document.querySelector('[data-template-id="${tid}"]'))`, 60);
      await pause(220);
      await evalJs(`document.querySelector('[data-template-id="${tid}"]').scrollIntoView({ behavior: 'instant', block: 'center' })`);
      await pause(180);
      const box = await evalJs(`(() => { const r = document.querySelector('[data-template-id="${tid}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) }; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5, pointerType: 'mouse' });
      await pause(60);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y, pointerType: 'mouse' });
      await pause(2000);
      results.catalogHover[code] = await evalJs(`(() => {
        const card = document.querySelector('[data-template-id="${tid}"]');
        const img = card?.querySelector('img');
        const ifr = card?.querySelector('iframe');
        const d = ifr?.contentDocument;
        const w = d?.defaultView;
        const root = d?.querySelector('[data-autoscroll-root]');
        const bound = d ? [...d.querySelectorAll('[data-cl-animation-bound="true"]')] : [];
        const inView = bound.filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < (w?.innerHeight || 800) && r.width > 2 && r.height > 2; });
        const vis = inView.filter(el => parseFloat(w.getComputedStyle(el).opacity || '1') >= 0.85);
        const broken = d ? [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length : -1;
        return {
          thumbOk: Boolean(img && img.complete && img.naturalWidth > 0),
          hasIframe: Boolean(ifr),
          scrollTop: root ? Math.round(root.scrollTop) : 0,
          inViewCount: inView.length,
          inViewVisibleRatio: inView.length > 0 ? Number((vis.length / inView.length).toFixed(2)) : 0,
          brokenImgs: broken,
        };
      })()`);
    }

    // 2. Desktop 1280x800: Modal cover + click-to-open for CL-114, CL-069, CL-073, CL-042, CL-060
    for (const [code, slug] of [['CL-114', 'thiep-cuoi-114'], ['CL-069', 'thiep-cuoi-69'], ['CL-073', 'thiep-cuoi-73'], ['CL-042', 'thiep-cuoi-42'], ['CL-060', 'thiep-cuoi-60']]) {
      const tid = `cl-${slug}`;
      await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`, 90);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await pause(80);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: code });
      await wait(`Boolean(document.querySelector('[data-template-id="${tid}"]'))`, 60);
      await evalJs(`document.querySelector('[data-template-id="${tid}"]').click()`);
      await wait(`(() => { const ifr = document.querySelector('[role="dialog"] iframe'); return Boolean(ifr && ifr.classList.contains('opacity-100')); })()`, 100);
      await pause(450);
      const closedState = await evalJs(`(() => {
        const d = document.querySelector('[role="dialog"] iframe')?.contentDocument;
        const w = d?.defaultView;
        const ov = d?.querySelector('.slr-root, .ip-opening-container, .canvas-sliding-door, .card-opening-container, .envelope-container');
        const ovStyle = ov ? w.getComputedStyle(ov) : null;
        return {
          coverOpenAttr: d?.documentElement?.dataset?.clCoverOpen || '',
          hasCover: Boolean(ov),
          coverVisible: Boolean(ov && ovStyle.display !== 'none' && parseFloat(ovStyle.opacity || '1') > 0.5),
          brokenImgs: d ? [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length : -1,
        };
      })()`);
      await shot(`modal_${code}_closed`);
      await evalJs(`document.querySelector('[role="dialog"] [aria-label="Chạm để mở thiệp xem trước"]')?.click()`);
      await pause(1200);
      const openedState = await evalJs(`(() => {
        const d = document.querySelector('[role="dialog"] iframe')?.contentDocument;
        const w = d?.defaultView;
        const hero = d ? [...d.querySelectorAll('[data-cl-animation-bound="true"]')].filter(el => {
          const r = el.getBoundingClientRect();
          return r.top >= -20 && r.top < 500 && r.width > 10 && r.height > 10;
        }) : [];
        const visibleHero = hero.filter(el => parseFloat(w.getComputedStyle(el).opacity || '1') >= 0.85);
        return {
          coverOpenAttr: d?.documentElement?.dataset?.clCoverOpen || '',
          heroCount: hero.length,
          visibleHeroCount: visibleHero.length,
          brokenImgs: d ? [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length : -1,
        };
      })()`);
      await shot(`modal_${code}_opened`);
      results.modals[code] = { closedState, openedState };
    }

    // 3. Helper for full page audit (Mobile 390x844 & Desktop 1280x800)
    async function auditPreview(code, slug, width, height, mobile, bandList, shotPrefix) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
      await send('Page.navigate', { url: `${BASE}/preview/${slug}` });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="${slug}"]')`, 110);
      await pause(500);
      // Click to open any closed cover or envelope
      await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const b = d.querySelector('.canvas-sliding-door__seal, .canvas-sliding-door, .slr-ui-open-button, .slr-root, .ip-skip-btn, .ip-opening-container, .cl-curtain-badge, .card-opening-container, .envelope-container, [data-cl-open-trigger]');
        if (b && d.documentElement.dataset.clCoverOpen !== 'true') {
          try { b.click(); } catch {}
        }
      })()`);
      await pause(900);

      // Capture top BEFORE scroll sweep if needed
      const hasTop = bandList && bandList.some(([t, v]) => v === 0);
      if (hasTop) {
        await shot(`${shotPrefix}_${code}_top`);
      }

      const totalH = await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]')?.scrollHeight || 4000`);
      for (let y = 0; y <= totalH; y += 480) {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-autoscroll-root]').scrollTop = ${y}`);
        await pause(110);
      }
      await pause(1300);

      const telemetry = await evalJs(`(() => {
        const d = document.querySelector('iframe').contentDocument;
        const w = d.defaultView;
        const brokenImgs = [...d.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src') || 'empty');
        const hOverflow = document.documentElement.scrollWidth > window.innerWidth + 4 || d.documentElement.scrollWidth > d.documentElement.clientWidth + 4;
        const brandLeaks = [...d.querySelectorAll('.text-box-component')].filter(el => {
          const st = w.getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') === 0) return false;
          return /cin+e*love|zenlove/i.test(el.innerText || '');
        }).map(el => el.getAttribute('data-node-id') + ':' + (el.innerText || '').trim().slice(0, 40));
        const faintCalendars = [...d.querySelectorAll('.calendar')].map(el => {
          const outer = el.closest('[data-node-id]');
          const op = outer ? parseFloat(w.getComputedStyle(outer).opacity || '1') : parseFloat(w.getComputedStyle(el).opacity || '1');
          return { id: outer?.getAttribute('data-node-id') || '', op: Number(op.toFixed(2)) };
        }).filter(c => c.op < 0.88);
        const maps = [...d.querySelectorAll('a[data-cl-map-address]')].map(a => ({
          text: (a.textContent || '').trim(),
          href: a.getAttribute('href') || '',
        }));
        const hiddenBoundAfterScroll = [...d.querySelectorAll('[data-cl-animation-bound="true"]')].filter(el => {
          const st = w.getComputedStyle(el);
          const outer = el.closest('[data-node-id]') || el;
          const ost = w.getComputedStyle(outer);
          if (ost.display === 'none' || st.display === 'none') return false;
          const r = el.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) return false;
          return parseFloat(st.opacity || '1') < 0.85;
        }).map(el => el.getAttribute('data-node-id') || el.closest('[data-node-id]')?.getAttribute('data-node-id') || '');
        return {
          brokenImgs,
          hOverflow,
          brandLeaks,
          faintCalendars,
          maps,
          hiddenAfterSweep: hiddenBoundAfterScroll.length,
        };
      })()`);

      if (bandList) {
        for (const [tag, target] of bandList) {
          if (target === 0) continue;
          await evalJs(`(() => {
            const d = document.querySelector('iframe').contentDocument;
            const r = d.querySelector('[data-autoscroll-root]');
            if (!r) return;
            const tgt = ${JSON.stringify(target)};
            if (typeof tgt === 'number') {
              r.scrollTop = tgt;
            } else {
              const q = String(tgt).startsWith('.') ? tgt : '[data-node-id="' + tgt + '"]';
              const el = d.querySelector(q);
              if (el) {
                const b = el.getBoundingClientRect();
                r.scrollTop = Math.max(0, r.scrollTop + b.top - 170);
              }
            }
          })()`);
          await pause(750);
          await shot(`${shotPrefix}_${code}_${tag}`);
        }
      }

      // Interactive RSVP test on mobile for key templates
      if (mobile && ['thiep-cuoi-73', 'thiep-cuoi-54', 'thiep-cuoi-101', 'thiep-cuoi-69'].includes(slug)) {
        const rsvpRes = await evalJs(`(() => {
          const d = document.querySelector('iframe').contentDocument;
          const w = d.defaultView;
          const form = d.querySelector('.rsvp-form form, form.rsvp-form, .rsvp-form-container form');
          if (!form) return { found: false };
          form.scrollIntoView({ behavior: 'instant', block: 'center' });
          const inp = form.querySelector('input[type="text"], textarea');
          if (inp) {
            const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value')?.set;
            if (setter) setter.call(inp, 'Nguyen Van A');
            else inp.value = 'Nguyen Van A';
            inp.dispatchEvent(new w.Event('input', { bubbles: true }));
            inp.dispatchEvent(new w.Event('change', { bubbles: true }));
          }
          const radios = [...form.querySelectorAll('input[type="radio"]')];
          if (radios[1]) {
            radios[1].click();
          }
          const sel = form.querySelector('select');
          if (sel && sel.options.length > 1) {
            sel.selectedIndex = 1;
            sel.dispatchEvent(new w.Event('change', { bubbles: true }));
          }
          const btn = form.querySelector('button[type="submit"], button:not([type="button"])');
          btn?.click();
          const notice = d.querySelector('[data-demo-submit-notice], [role="alert"]');
          return {
            found: true,
            nameVal: inp?.value || '',
            radioChecked: Boolean(radios[1]?.checked),
            selectVal: sel?.value || null,
            noticeText: (notice?.textContent || '').trim(),
          };
        })()`);
        results.rsvpTests[code] = rsvpRes;
      }

      return telemetry;
    }

    for (const [code, slug] of BATCH33) {
      results.mobile390[code] = await auditPreview(code, slug, 390, 844, true, MOBILE_BANDS[slug], 'm390');
    }
    for (const [code, slug] of BATCH33) {
      const db = DESKTOP_BANDS[slug] ? [DESKTOP_BANDS[slug]] : [['top', 0]];
      results.desktop1280[code] = await auditPreview(code, slug, 1280, 800, false, db, 'd1280');
    }

    // Build concise summary counts
    const allCodes = BATCH33.map(([c]) => c);
    results.summary = {
      hoverFailing: Object.entries(results.catalogHover).filter(([, v]) => !v.thumbOk || !v.hasIframe || v.scrollTop <= 15 || v.inViewVisibleRatio < 0.85 || v.brokenImgs > 0).map(([k, v]) => ({ k, ...v })),
      mobileBroken: allCodes.filter((c) => results.mobile390[c].brokenImgs.length > 0),
      mobileOverflow: allCodes.filter((c) => results.mobile390[c].hOverflow),
      mobileBrandLeaks: allCodes.filter((c) => results.mobile390[c].brandLeaks.length > 0),
      mobileFaintCalendars: allCodes.filter((c) => results.mobile390[c].faintCalendars.length > 0),
      desktopBroken: allCodes.filter((c) => results.desktop1280[c].brokenImgs.length > 0),
      desktopOverflow: allCodes.filter((c) => results.desktop1280[c].hOverflow),
      desktopBrandLeaks: allCodes.filter((c) => results.desktop1280[c].brandLeaks.length > 0),
      consoleErrorsCount: results.consoleErrors.length,
    };

    fs.writeFileSync(path.join(OUT_DIR, 'batch33-results.json'), JSON.stringify(results, null, 2));
    console.log('SUMMARY:', JSON.stringify(results.summary, null, 2));
    console.log('MODALS:', JSON.stringify(results.modals, null, 2));
    console.log('RSVP:', JSON.stringify(results.rsvpTests, null, 2));
    console.log('MAP_13_25:', JSON.stringify({ 'CL-013': results.mobile390['CL-013'].maps, 'CL-025': results.mobile390['CL-025'].maps }, null, 2));
  } finally {
    try { ws.close(); } catch {}
    stopChrome();
    try { execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
  }
})();
