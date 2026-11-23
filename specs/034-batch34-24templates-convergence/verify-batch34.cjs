'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, execFileSync } = require('child_process');

const FRONTEND_DIR = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PREVIEW_PORT = 5199;
const CDP_PORT = 9344;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;
const OUT_DIR =
  'C:/Users/ChienCong/.gemini/antigravity/brain/9c4b1b7b-f50c-47d2-8ece-65bd77d5427d/scratch/b34_final';
const USER_DATA_DIR =
  'C:/Users/ChienCong/.gemini/antigravity/brain/9c4b1b7b-f50c-47d2-8ece-65bd77d5427d/scratch/b34_chrome_profile';

const BATCH34_NUMS = [
  102, 92, 71, 63, 88, 91, 85, 100, 72, 68, 103, 95,
  58, 62, 76, 87, 67, 80, 104, 107, 98, 84, 83, 64,
];
const REGRESSION_NUMS = [42, 60];
const ALL_NUMS = [...BATCH34_NUMS, ...REGRESSION_NUMS];

const MODAL_OPENERS = new Set([102, 63, 88, 85, 100, 104, 98, 42, 60]);
const VIDEO_SLUGS = new Set([58, 62]);
const RSVP_SLUGS = new Set([63, 88, 85, 104, 84, 72, 67, 98, 42]);

const GET_SCROLL_ROOT_FN = `
  const getScrollRoot = (doc) =>
    doc.querySelector('[data-autoscroll-root]') ||
    doc.querySelector('[class*="customScroll"], [data-cd-scroll-container]') ||
    [
      doc.getElementById('app-view-index'),
      doc.querySelector('.pc-content'),
      doc.querySelector('.pc-container'),
      doc.scrollingElement,
      doc.documentElement,
      doc.body,
    ].find(el => el && el.scrollHeight > el.clientHeight + 10) ||
    doc.scrollingElement ||
    doc.documentElement;
`;

// Sections to capture settled screenshots (>=1800ms settle wait) for visual inspection
const SCREENSHOT_TARGETS = {
  63: [
    ['01_top', 0],
    ['cal', 2500],
  ],
  91: [
    ['01_top', 0],
    ['cal', 2600],
  ],
  72: [
    ['01_top', 0],
    ['cal', 1800],
  ],
  68: [
    ['cd_quote', 2700],
    ['cal', 3500],
  ],
  103: [
    ['01_top', 0],
    ['cal', 5800],
  ],
  76: [
    ['01_top', 0],
    ['map', null],
  ],
  80: [
    ['01_top', 0],
    ['map', null],
    ['welcome', 4900],
  ],
  104: [
    ['venue', 2000],
    ['tl', 2700],
  ],
  84: [
    ['01_top', 0],
    ['cal', 3900],
    ['end', 6300],
  ],
  85: [
    ['story', 2200],
    ['map', 3550],
  ],
  62: [
    ['01_top', 0],
    ['cd', 1350],
    ['cal', 3900],
    ['tl', 4500],
  ],
  64: [
    ['cd', 12450],
  ],
  58: [
    ['cal', 2900],
  ],
  71: [
    ['alb', null],
  ],
  98: [
    ['top', 0],
  ],
  92: [
    ['map', null],
  ],
  67: [
    ['01_top', 0],
    ['music', 760],
    ['map', null],
  ],
};

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, res => {
        let data = '';
        res.on('data', ch => (data += ch));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

async function waitForUrl(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((res, rej) => {
        const req = http.get(url, resp => {
          resp.resume();
          if (resp.statusCode && resp.statusCode < 500) res();
          else rej(new Error(`HTTP ${resp.statusCode}`));
        });
        req.on('error', rej);
        req.setTimeout(1500, () => req.destroy(new Error('timeout')));
      });
      return;
    } catch {
      await sleep(250);
    }
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.pending = new Map();
    this.events = [];
    this.openPromise = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result || {});
      } else if (msg.method) {
        if (this.onEvent) this.onEvent(msg);
      }
    });
  }
  async connect() {
    await this.openPromise;
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method}`));
        }
      }, 20000);
      this.pending.set(id, {
        resolve: v => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: e => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      const desc =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'Eval error';
      throw new Error(desc);
    }
    return res.result ? res.result.value : undefined;
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

function killTree(pid) {
  if (!pid) return;
  try {
    execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
  } catch {}
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(USER_DATA_DIR, { recursive: true });

  let previewProc = null;
  let chromeProc = null;
  let cdp = null;

  try {
    // 1. Start Vite preview
    previewProc = spawn(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
      { cwd: FRONTEND_DIR, stdio: 'ignore', shell: true }
    );
    await waitForUrl(BASE_URL);
    console.log('Vite preview ready at', BASE_URL);

    // 2. Start headless Chrome
    chromeProc = spawn(
      CHROME_PATH,
      [
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${USER_DATA_DIR}`,
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--autoplay-policy=no-user-gesture-required',
        '--window-size=1280,900',
        'about:blank',
      ],
      { stdio: 'ignore' }
    );

    await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json/version`);
    const targets = await httpGetJson(`http://127.0.0.1:${CDP_PORT}/json`);
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    if (!pageTarget) throw new Error('No Chrome page target found');

    cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('DOM.enable');
    await cdp.send('Log.enable');

    let currentErrors = [];
    const filterBenignError = text =>
      !text ||
      /Failed to load resource.*(?:maps\.google|googleapis|gstatic)/i.test(text);
    cdp.onEvent = msg => {
      if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params?.exceptionDetails?.exception?.description || msg.params?.exceptionDetails?.text || 'exception';
        if (filterBenignError(desc)) currentErrors.push(desc);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        const txt = (msg.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
        if (filterBenignError(txt)) currentErrors.push(txt);
      } else if (msg.method === 'Log.entryAdded' && msg.params?.entry?.level === 'error') {
        const txt = msg.params.entry.text || '';
        if (filterBenignError(txt)) currentErrors.push(txt);
      }
    };

    // 3. Catalog Live Hover Check across ALL 26 templates (/mau-thiep/cinelove)
    console.log('\n=== CATALOG HOVER QA (26 templates on /mau-thiep/cinelove) ===');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/mau-thiep/cinelove` });
    await sleep(1800);
    await cdp.eval(`(async () => {
      const start = Date.now();
      while (Date.now() - start < 10000) {
        if (document.querySelectorAll('[data-template-id]').length > 0) break;
        await new Promise(r => setTimeout(r, 150));
      }
      for (let i = 0; i < 12; i++) {
        const moreBtn = Array.from(document.querySelectorAll('button')).find(b => /Xem thêm mẫu/i.test(b.textContent || ''));
        if (!moreBtn) break;
        moreBtn.scrollIntoView({ behavior: 'instant', block: 'center' });
        moreBtn.click();
        await new Promise(r => setTimeout(r, 250));
      }
    })()`);

    const catalogReport = [];
    for (const num of ALL_NUMS) {
      const tid = `cl-thiep-cuoi-${num}`;
      const pos = await cdp.eval(`(() => {
        const card = document.querySelector('[data-template-id="${tid}"]');
        if (!card) return null;
        card.scrollIntoView({ behavior: 'instant', block: 'center' });
        const img = card.querySelector('img');
        const r = card.getBoundingClientRect();
        return {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          thumbOk: Boolean(img && img.complete && img.naturalWidth > 0),
        };
      })()`);
      if (!pos) {
        catalogReport.push({ num, found: false });
        console.log('  CATALOG NOT FOUND:', tid);
        continue;
      }
      await sleep(120);
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: Math.round(pos.x),
        y: Math.round(pos.y),
      });
      // Wait for 180ms preview arm + iframe load + smooth live scroll
      let hoverRes = null;
      const tStart = Date.now();
      while (Date.now() - tStart < 4500) {
        await sleep(300);
        hoverRes = await cdp.eval(`(() => {
          ${GET_SCROLL_ROOT_FN}
          const card = document.querySelector('[data-template-id="${tid}"]');
          const iframe = card && card.querySelector('iframe');
          if (!iframe || !iframe.contentDocument || !iframe.contentDocument.body) {
            return { hasIframe: Boolean(iframe), scrollTop: 0 };
          }
          const doc = iframe.contentDocument;
          const root = getScrollRoot(doc);
          const scrollTop = Math.max(root ? root.scrollTop : 0, doc.scrollingElement ? doc.scrollingElement.scrollTop : 0);
          const imgs = Array.from(doc.querySelectorAll('img'));
          const brokenImgs = imgs.filter(im => !im.complete || im.naturalWidth === 0).length;
          const nodes = Array.from(doc.querySelectorAll('[data-cl-effect]')).filter(el => {
            const br = el.getBoundingClientRect();
            return br.width > 5 && br.height > 5 && br.bottom > 0 && br.top < (doc.defaultView.innerHeight || 600);
          });
          const vis = nodes.filter(el => parseFloat(getComputedStyle(el).opacity || '1') >= 0.5).length;
          return {
            hasIframe: true,
            scrollTop: Math.round(scrollTop),
            brokenImgs,
            inViewVisibleRatio: nodes.length ? +(vis / nodes.length).toFixed(2) : 1,
          };
        })()`);
        if (hoverRes && hoverRes.hasIframe && hoverRes.scrollTop > 15) break;
      }
      // Move pointer away to unmount card preview cleanly
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
      await sleep(80);
      const item = { num, found: true, thumbOk: pos.thumbOk, ...hoverRes };
      catalogReport.push(item);
      if (!item.thumbOk || !item.hasIframe || item.scrollTop <= 15 || item.brokenImgs > 0 || item.inViewVisibleRatio < 0.85) {
        console.log('  CATALOG ISSUE:', item);
      }
    }
    const hoverFailures = catalogReport.filter(
      x => !x.found || !x.thumbOk || !x.hasIframe || x.scrollTop <= 15 || x.brokenImgs > 0 || x.inViewVisibleRatio < 0.85
    );
    console.log(`Catalog Hover: ${catalogReport.length - hoverFailures.length}/${catalogReport.length} passed.`);

    // 4. Per-template QA across Mobile (390x844) and Desktop (1280x800) + Videos + Screenshots + RSVP
    console.log('\n=== FULL TEMPLATE QA (26 templates x 390/1280) ===');
    const templateResults = [];

    for (const num of ALL_NUMS) {
      const slug = `thiep-cuoi-${num}`;
      const res = { num, slug, mobile: null, desktop: null, rsvp: null, video: null, shots: [] };

      // --- A. Mobile 390x844 ---
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 390,
        height: 844,
        deviceScaleFactor: 2,
        mobile: true,
      });
      currentErrors = [];
      await cdp.send('Page.navigate', { url: `${BASE_URL}/template/${slug}/preview` });
      // Wait for iframe ready
      const ready = await cdp.eval(`(async () => {
        const s = Date.now();
        while (Date.now() - s < 15000) {
          const fr = document.querySelector('iframe');
          if (fr && fr.contentDocument && fr.contentDocument.readyState === 'complete' &&
              getComputedStyle(fr).opacity === '1' && fr.contentDocument.querySelectorAll('[data-node-id]').length > 0) {
            return true;
          }
          await new Promise(r => setTimeout(r, 150));
        }
        return false;
      })()`);
      if (!ready) {
        res.mobile = { error: 'Iframe failed to become ready' };
        templateResults.push(res);
        continue;
      }
      await sleep(700);

      // If envelope cover exists on /template/:slug/preview (e.g., CL-042), click to open before sweeping
      const envOp = await cdp.eval(`(() => {
        const fr = document.querySelector('iframe');
        const doc = fr.contentDocument;
        if (doc.documentElement.dataset.clCoverOpen === 'true') return null;
        const op = doc.querySelector('.envelope-container, .envelope-seal, .wax-seal');
        if (!op) return null;
        const r = fr.getBoundingClientRect();
        const ob = op.getBoundingClientRect();
        if (ob.width <= 10 || ob.height <= 10) return null;
        return {
          x: r.left + ob.left + ob.width / 2,
          y: r.top + ob.top + Math.min(ob.height / 2, r.height * 0.5),
        };
      })()`);
      if (envOp) {
        await cdp.send('Input.dispatchMouseEvent', {
          type: 'mousePressed',
          x: Math.round(envOp.x),
          y: Math.round(envOp.y),
          button: 'left',
          clickCount: 1,
        });
        await cdp.send('Input.dispatchMouseEvent', {
          type: 'mouseReleased',
          x: Math.round(envOp.x),
          y: Math.round(envOp.y),
          button: 'left',
          clickCount: 1,
        });
        await sleep(900);
      }

      // Check videos on VIDEO_SLUGS (58, 62)
      if (VIDEO_SLUGS.has(num)) {
        res.video = await cdp.eval(`(() => {
          const doc = document.querySelector('iframe').contentDocument;
          return Array.from(doc.querySelectorAll('[data-node-id] video:not([controls])')).map(v => ({
            src: (v.currentSrc || v.src || '').slice(-40),
            readyState: v.readyState,
            paused: v.paused,
            muted: v.muted,
            loop: v.loop,
          }));
        })()`);
      }

      // Scroll sweep top-to-bottom on true scroll root so every lazy image loads & every reveal animation finishes
      await cdp.eval(`(async () => {
        ${GET_SCROLL_ROOT_FN}
        const doc = document.querySelector('iframe').contentDocument;
        const root = getScrollRoot(doc);
        const maxH = Math.max(root.scrollHeight, doc.body ? doc.body.scrollHeight : 0);
        for (let y = 0; y <= maxH; y += 360) {
          root.scrollTop = y;
          doc.defaultView.scrollTo(0, y);
          root.dispatchEvent(new Event('scroll'));
          doc.defaultView.dispatchEvent(new Event('scroll'));
          await new Promise(r => setTimeout(r, 120));
        }
        root.scrollTop = maxH;
        root.dispatchEvent(new Event('scroll'));
        doc.defaultView.dispatchEvent(new Event('scroll'));
        await new Promise(r => setTimeout(r, 700));
        root.scrollTop = 0;
        doc.defaultView.scrollTo(0, 0);
        root.dispatchEvent(new Event('scroll'));
        doc.defaultView.dispatchEvent(new Event('scroll'));
        await new Promise(r => setTimeout(r, 300));
      })()`);

      res.mobile = await cdp.eval(`(() => {
        ${GET_SCROLL_ROOT_FN}
        const doc = document.querySelector('iframe').contentDocument;
        const root = getScrollRoot(doc);
        const imgs = Array.from(doc.querySelectorAll('img'));
        const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => (i.src||'').slice(-50));
        const hOverflow = root.scrollWidth > (doc.defaultView.innerWidth + 2);
        const text = (doc.body ? doc.body.innerText : '') || '';
        const brandMatches = text.match(/cinelove|zenlove/gi) || [];
        const hiddenAfterSweep = Array.from(doc.querySelectorAll('[data-cl-effect]')).filter(el => {
          const st = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return r.width > 4 && r.height > 4 && st.display !== 'none' && parseFloat(st.opacity || '1') < 0.1;
        }).length;
        const maps = Array.from(doc.querySelectorAll('[data-cl-map-address]')).map(a => {
          const f = a.parentElement && a.parentElement.querySelector('iframe');
          return {
            caption: (a.textContent || '').trim(),
            query: f ? decodeURIComponent((f.src.match(/q=([^&]+)/) || ['',''])[1]) : '',
          };
        });
        return { brokenImgs, imgCount: imgs.length, hOverflow, brandLeaks: brandMatches, hiddenAfterSweep, maps, maxScrollH: Math.round(root.scrollHeight) };
      })()`);

      // Take settled (>= 1800ms pause per band!) screenshots BEFORE RSVP submit toast
      if (SCREENSHOT_TARGETS[num]) {
        for (const [label, targetCanvasY] of SCREENSHOT_TARGETS[num]) {
          const scrollInfo = await cdp.eval(`(async () => {
            ${GET_SCROLL_ROOT_FN}
            const doc = document.querySelector('iframe').contentDocument;
            const root = getScrollRoot(doc);
            let y = ${targetCanvasY === null ? 'null' : targetCanvasY};
            if (y === null) {
              const mapEl = doc.querySelector('[data-cl-map-address]');
              const calEl = doc.querySelector('.calendar');
              const albEl = doc.querySelector('.gallery-wrapper, [data-node-id*="album" i]');
              const pick = ${JSON.stringify(label)} === 'map' ? mapEl : (${JSON.stringify(label)} === 'cal' ? calEl : albEl);
              if (pick) {
                const rr = root.getBoundingClientRect();
                const topAbs = pick.getBoundingClientRect().top - rr.top + root.scrollTop;
                y = Math.max(0, Math.round(topAbs - 200));
              } else {
                y = 0;
              }
            } else {
              const scale = (root.clientWidth || 390) / 500;
              y = Math.round(y * scale);
            }
            root.scrollTop = y;
            doc.defaultView.scrollTo(0, y);
            root.dispatchEvent(new Event('scroll'));
            doc.defaultView.dispatchEvent(new Event('scroll'));
            await new Promise(r => setTimeout(r, 1850));
            return { label: ${JSON.stringify(label)}, targetY: y, actualScrollTop: Math.round(root.scrollTop), scrollH: Math.round(root.scrollHeight) };
          })()`);
          res.shots.push(scrollInfo);
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(
            path.join(OUT_DIR, `CL-${String(num).padStart(3, '0')}_${label}.png`),
            Buffer.from(shot.data, 'base64')
          );
        }
      }

      // Test interactive RSVP on RSVP_SLUGS
      if (RSVP_SLUGS.has(num)) {
        res.rsvp = await cdp.eval(`(() => {
          const doc = document.querySelector('iframe').contentDocument;
          const form = doc.querySelector('form') || doc.body;
          const nameIn = form.querySelector('input[type="text"], input[name*="name" i], input[placeholder*="tên" i]');
          const radios = Array.from(form.querySelectorAll('input[type="radio"]'));
          const sel = form.querySelector('select');
          const btn = form.querySelector('button[type="submit"], button');
          if (!nameIn || !btn) return { ok: false, reason: 'missing input or submit' };
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(nameIn, 'Nguyễn Văn A');
          nameIn.dispatchEvent(new Event('input', { bubbles: true }));
          nameIn.dispatchEvent(new Event('change', { bubbles: true }));
          if (radios.length > 1) { radios[1].click(); radios[0].click(); }
          if (sel && sel.options.length > 1) {
            sel.selectedIndex = 1;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          }
          btn.click();
          const notice = doc.querySelector('[data-demo-submit-notice]');
          return {
            ok: Boolean(nameIn.value === 'Nguyễn Văn A' && notice),
            name: nameIn.value,
            radioCount: radios.length,
            hasNotice: Boolean(notice),
          };
        })()`);
      }

      // --- B. Desktop 1280x800 ---
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1280,
        height: 800,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await sleep(300);
      await cdp.eval(`(async () => {
        ${GET_SCROLL_ROOT_FN}
        const doc = document.querySelector('iframe').contentDocument;
        const root = getScrollRoot(doc);
        const maxH = Math.max(root.scrollHeight, doc.body ? doc.body.scrollHeight : 0);
        for (let y = 0; y <= maxH; y += 500) {
          root.scrollTop = y;
          root.dispatchEvent(new Event('scroll'));
          doc.defaultView.dispatchEvent(new Event('scroll'));
          await new Promise(r => setTimeout(r, 90));
        }
        await new Promise(r => setTimeout(r, 600));
        root.scrollTop = 0;
        root.dispatchEvent(new Event('scroll'));
        doc.defaultView.dispatchEvent(new Event('scroll'));
      })()`);
      res.desktop = await cdp.eval(`(() => {
        ${GET_SCROLL_ROOT_FN}
        const doc = document.querySelector('iframe').contentDocument;
        const root = getScrollRoot(doc);
        const imgs = Array.from(doc.querySelectorAll('img'));
        const brokenImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).length;
        const hOverflow = root.scrollWidth > (doc.defaultView.innerWidth + 2);
        const hiddenAfterSweep = Array.from(doc.querySelectorAll('[data-cl-effect]')).filter(el => {
          const st = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return r.width > 4 && r.height > 4 && st.display !== 'none' && parseFloat(st.opacity || '1') < 0.1;
        }).length;
        return { brokenImgs, hOverflow, hiddenAfterSweep };
      })()`);

      templateResults.push(res);
      res.consoleErrors = currentErrors.slice();
      const mapWarn = (res.mobile.maps || []).some(
        m => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|wedding invitation|cùng lưu lại|thánh lễ hôn phối|đón khách|khai tiệc/iu.test(m.caption)
      );
      const flag =
        res.consoleErrors.length > 0 ||
        res.mobile.brokenImgs.length > 0 ||
        res.mobile.hOverflow ||
        res.mobile.brandLeaks.length > 0 ||
        res.mobile.hiddenAfterSweep > 0 ||
        res.desktop.brokenImgs > 0 ||
        res.desktop.hOverflow ||
        res.desktop.hiddenAfterSweep > 0 ||
        mapWarn ||
        (res.rsvp && !res.rsvp.ok) ||
        (res.video && res.video.some(v => v.readyState < 2 || v.paused));
      console.log(
        `CL-${String(num).padStart(3, '0')}: err=${res.consoleErrors.length} mobBroken=${res.mobile.brokenImgs.length} hOv=${res.mobile.hOverflow}/${res.desktop.hOverflow} hidden=${res.mobile.hiddenAfterSweep}/${res.desktop.hiddenAfterSweep}` +
          (res.rsvp ? ` rsvp=${res.rsvp.ok}` : '') +
          (res.video ? ` vid=${JSON.stringify(res.video)}` : '') +
          (res.shots.length ? ` shots=${res.shots.map(s => `${s.label}@${s.actualScrollTop}`).join(',')}` : '') +
          (res.mobile.maps.length ? ` map="${res.mobile.maps.map(m => m.caption).join(' | ')}"` : '') +
          (flag ? '  <-- ISSUE' : '  OK')
      );
      if (res.consoleErrors.length) console.log('  ERRORS:', res.consoleErrors);
    }

    // 5. Dedicated /thiep/:slug Opening Cover Verification (MODAL_OPENERS)
    console.log('\n=== /thiep/:slug OPENING COVER QA ===');
    const modalResults = [];
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    for (const num of Array.from(MODAL_OPENERS)) {
      const slug = `thiep-cuoi-${num}`;
      currentErrors = [];
      await cdp.send('Page.navigate', { url: `${BASE_URL}/thiep/${slug}` });
      const ready = await cdp.eval(`(async () => {
        const s = Date.now();
        while (Date.now() - s < 15000) {
          const fr = document.querySelector('iframe');
          if (fr && fr.contentDocument && fr.contentDocument.readyState === 'complete' &&
              getComputedStyle(fr).opacity === '1' && fr.contentDocument.querySelectorAll('[data-node-id]').length > 0) {
            return true;
          }
          await new Promise(r => setTimeout(r, 150));
        }
        return false;
      })()`);
      if (!ready) {
        modalResults.push({ num, closedInitially: false, openerFound: false, openedOnClick: false, err: currentErrors.length });
        console.log(`  OPENER CL-${String(num).padStart(3, '0')}: FAILED READY`);
        continue;
      }
      await sleep(600);
      const beforeModal = await cdp.eval(`(() => {
        const fr = document.querySelector('iframe');
        const doc = fr.contentDocument;
        const r = fr.getBoundingClientRect();
        const coverOpen = doc.documentElement.dataset.clCoverOpen || 'false';
        const opSel = '.slr-ui-open-button, .envelope-seal, .wax-seal, .envelope-container, .opening-envelope-splash, .card-opening-overlay, .card-opening-container, .animated-image-overlay, .animated-image-container, .animated-background, .photobooth-opening__cta, .photobooth-opening, .ip-skip-btn, .ip-opening-container, .canvas-sliding-door__seal, .canvas-sliding-door';
        const candidates = Array.from(doc.querySelectorAll(opSel));
        const op = candidates.find(el => {
          const st = getComputedStyle(el);
          const ob = el.getBoundingClientRect();
          return st.display !== 'none' && parseFloat(st.opacity || '1') > 0 && ob.width > 10 && ob.height > 10;
        }) || null;
        const ob = op ? op.getBoundingClientRect() : null;
        return {
          coverOpen,
          openerFound: Boolean(op),
          clickX: r.left + (ob ? ob.left + ob.width / 2 : r.width / 2),
          clickY: r.top + (ob ? ob.top + Math.min(ob.height / 2, r.height * 0.5) : r.height / 2),
        };
      })()`);
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: Math.round(beforeModal.clickX),
        y: Math.round(beforeModal.clickY),
        button: 'left',
        clickCount: 1,
      });
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: Math.round(beforeModal.clickX),
        y: Math.round(beforeModal.clickY),
        button: 'left',
        clickCount: 1,
      });
      await sleep(1000);
      const afterOpen = await cdp.eval(`document.querySelector('iframe').contentDocument.documentElement.dataset.clCoverOpen || 'false'`);
      const item = {
        num,
        closedInitially: beforeModal.coverOpen !== 'true',
        openerFound: beforeModal.openerFound,
        openedOnClick: afterOpen === 'true',
        err: currentErrors.length,
      };
      modalResults.push(item);
      const mOk = item.closedInitially && item.openerFound && item.openedOnClick && item.err === 0;
      console.log(
        `  OPENER CL-${String(num).padStart(3, '0')}: closedInitially=${item.closedInitially} openerFound=${item.openerFound} openedOnClick=${item.openedOnClick} err=${item.err}` +
          (mOk ? ' OK' : ' <-- ISSUE')
      );
    }

    const modalFailures = modalResults.filter(
      m => !m.closedInitially || !m.openerFound || !m.openedOnClick || m.err > 0
    );

    const totalIssues =
      hoverFailures.length +
      modalFailures.length +
      templateResults.filter(
        r =>
          r.consoleErrors.length > 0 ||
          !r.mobile ||
          r.mobile.error ||
          r.mobile.brokenImgs.length > 0 ||
          r.mobile.hOverflow ||
          r.mobile.brandLeaks.length > 0 ||
          r.mobile.hiddenAfterSweep > 0 ||
          r.desktop.brokenImgs > 0 ||
          r.desktop.hOverflow ||
          r.desktop.hiddenAfterSweep > 0 ||
          (r.rsvp && !r.rsvp.ok) ||
          (r.video && r.video.some(v => v.readyState < 2 || v.paused)) ||
          (r.mobile.maps || []).some(m =>
            /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|wedding invitation|cùng lưu lại|thánh lễ hôn phối|đón khách|khai tiệc/iu.test(
              m.caption
            )
          )
      ).length;

    console.log('\nSUMMARY totalIssues =', totalIssues);
    if (totalIssues > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    if (chromeProc) killTree(chromeProc.pid);
    if (previewProc) killTree(previewProc.pid);
    try {
      fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
    } catch {}
  }
}

main().catch(err => {
  console.error('FATAL:', err);
  process.exit(1);
});
