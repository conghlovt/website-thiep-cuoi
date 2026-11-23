const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const ROOT = 'D:/developer/Website';
const FRONTEND = path.join(ROOT, 'THIEP_CUOI_ONL/frontend');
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
  const catalog = JSON.parse(fs.readFileSync(path.join(FRONTEND, 'src/services/fullTemplateCatalog.json'), 'utf8'));
  const cineSlugs = catalog.filter(x => x.source === 'CINELOVE').map(x => x.originalSlug);

  const server = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: FRONTEND,
    stdio: 'ignore',
  });

  await waitForServer(BASE + '/mau-thiep/cinelove');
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
  const wait = async (expr, max = 90) => {
    for (let i = 0; i < max; i++) {
      if (await evalJs(expr)) return true;
      await pause(80);
    }
    return false;
  };
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
  };

  const issues = [];
  const passed = [];
  const modalResults = [];

  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 1, mobile: false });

    // 1. Fast sweep across ALL 188 CineLove templates via /preview/:slug
    for (let idx = 0; idx < cineSlugs.length; idx++) {
      const slug = cineSlugs[idx];
      await send('Page.navigate', { url: `${BASE}/preview/${slug}` });
      const okReady = await wait(`(() => {
        const f = document.querySelector('iframe');
        const d = f?.contentDocument;
        return Boolean(d?.getElementById('root-page-container') && d.documentElement.dataset.clInteractions === 'ready' && d.documentElement.dataset.clSharedOpening === 'true');
      })()`, 90);
      if (!okReady) {
        issues.push({ slug, type: 'load_timeout' });
        continue;
      }
      const audit = await evalJs(`(() => {
        const doc = document.querySelector('iframe').contentDocument;
        const root = doc.getElementById('root-page-container');
        const hasEnv = Boolean(doc.querySelector('.envelope-container'));
        const coverOpen = doc.documentElement.dataset.clCoverOpen || '';
        const letter = doc.querySelector('.envelope-container .letter');
        const letterWords = letter ? letter.querySelectorAll('.words').length : 0;
        const letterImg = letter ? letter.querySelector('img.letter-image') : null;
        const brokenImgs = [...doc.querySelectorAll('img')].filter(img => {
          const s = img.getAttribute('src') || '';
          return s.startsWith('/') && (!img.complete || img.naturalWidth === 0);
        }).map(img => img.getAttribute('src'));
        const residualRaw = [...doc.querySelectorAll('[style],img')].flatMap(el => {
          const res = [];
          const st = el.getAttribute('style') || '';
          const sr = el.getAttribute('src') || '';
          for (const val of [st, sr]) {
            if (/cinelove\\.me/i.test(val) && !val.includes('wax-seal.webp')) res.push(val.slice(0, 120));
          }
          return res;
        });
        const mapFrames = [...doc.querySelectorAll('iframe')].filter(f => (f.src || '').includes('maps'));
        const missingMapLinks = mapFrames.filter(f => !f.parentElement?.querySelector('[data-cl-map-address]')).length;
        const emptyMapQuery = mapFrames.filter(f => {
          try { const u = new URL(f.src); return !u.searchParams.get('q'); } catch { return true; }
        }).length;
        const invBoxes = [...doc.querySelectorAll('.text-box-component')].filter(b => /invitation/i.test(b.textContent || '')).map(b => {
          const rr = root.getBoundingClientRect();
          const ed = b.querySelector('[contenteditable]');
          let textOutLeft = false, textOutRight = false;
          if (ed && ed.firstChild) {
            const range = doc.createRange();
            range.selectNodeContents(ed);
            const tr = range.getBoundingClientRect();
            textOutLeft = tr.left < rr.left - 8;
            textOutRight = tr.right > rr.right + 8;
          }
          const clipped = ed ? ed.scrollWidth > ed.clientWidth + 3 : false;
          return { text: (b.textContent || '').trim().slice(0, 40), textOutLeft, textOutRight, clipped };
        }).filter(x => x.textOutLeft || x.textOutRight || x.clipped);
        const rsvpForms = doc.querySelectorAll('.rsvp-form form, form.rsvp-form, .rsvp-form-container form').length;
        return {
          nodes: doc.querySelectorAll('[data-node-id]').length,
          hasEnv,
          coverOpen,
          letterWords,
          letterImgOk: !letter || Boolean(letterImg && letterImg.getAttribute('src')),
          brokenImgs,
          residualRaw: residualRaw.slice(0, 5),
          residualRawCount: residualRaw.length,
          mapCount: mapFrames.length,
          missingMapLinks,
          emptyMapQuery,
          invBoxes,
          rsvpForms,
        };
      })()`);

      if (slug === 'thiep-cuoi-39') {
        await shot('c39-video-demo-390');
      }
      if (slug === 'thiep-cuoi-68') {
        await evalJs(`document.querySelector('iframe').contentDocument.querySelector('[data-node-id="fD9fvxuJmJ"]')?.scrollIntoView({block:'center'})`);
        await pause(900);
        await shot('c68-invitation-390');
      }

      const errs = [];
      if (audit.nodes < 10) errs.push('few_nodes:' + audit.nodes);
      if (audit.hasEnv && audit.coverOpen !== 'false') errs.push('env_not_closed:' + audit.coverOpen);
      if (audit.letterWords > 0) errs.push('letter_words:' + audit.letterWords);
      if (!audit.letterImgOk) errs.push('letter_no_img');
      if (audit.brokenImgs.length > 0) errs.push('broken_local_imgs:' + audit.brokenImgs.join(','));
      if (audit.missingMapLinks > 0) errs.push('missing_map_links:' + audit.missingMapLinks);
      if (audit.emptyMapQuery > 0) errs.push('empty_map_query:' + audit.emptyMapQuery);
      const externalWaxSeal = await evalJs(`[...document.querySelector('iframe').contentDocument.querySelectorAll('.wax-seal')].some(el => /https?:\\/\\/assets\\.cinelove\\.me/i.test(el.style.backgroundImage || ''))`);
      if (externalWaxSeal) errs.push('external_wax_seal');
      const legacyToolbarVisible = await evalJs(`[...document.querySelector('iframe').contentDocument.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].some(el => {
        const s = el.ownerDocument.defaultView.getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && (el.offsetWidth > 0 || el.offsetHeight > 0);
      })`);
      if (legacyToolbarVisible) errs.push('legacy_toolbar_visible');
      if (audit.invBoxes.length > 0) errs.push('inv_clip:' + JSON.stringify(audit.invBoxes));
      if (errs.length > 0) issues.push({ slug, errs, audit });
      else passed.push(slug);
    }

    // 2. Detail modal verification across opening types, envelopes, empty-address maps, overflow candidates & Chung Doi
    const cineTargets = [
      { id: 'cl-thiep-cuoi-39', label: 'c39' },
      { id: 'cl-thiep-cuoi-41', label: 'env-41' },
      { id: 'cl-thiep-cuoi-48', label: 'env-48' },
      { id: 'cl-thiep-cuoi-53', label: 'env-53' },
      { id: 'cl-thiep-cuoi-63', label: 'inv-card-63' },
      { id: 'cl-thiep-cuoi-100', label: 'inv-card-100-emptymap' },
      { id: 'cl-thiep-cuoi-43', label: 'curtain-43' },
      { id: 'cl-thiep-cuoi-104', label: 'anim-img-104' },
      { id: 'cl-thiep-cuoi-114', label: 'sliding-door-114' },
      { id: 'cl-thiep-cuoi-116', label: 'open-env-116' },
      { id: 'cl-thiep-cuoi-61', label: 'intro-61' },
      { id: 'cl-thiep-cuoi-99', label: 'photobooth-99' },
      { id: 'cl-thiep-cuoi-101', label: 'btn-map-101' },
      { id: 'cl-thiep-cuoi-68', label: 'inv-68' },
      { id: 'cl-thiep-cuoi-152', label: 'inv-152' },
    ];
    const cdTargets = [
      { id: 'cd-hoa-thuy-tinh-do', label: 'chungdoi-1' },
      { id: 'cd-minimalism-tim', label: 'chungdoi-2' },
    ];

    async function testCatalogRoute(route, targets) {
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: BASE + route });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`, 100);
      // Load all pages on the collection so every template card is rendered
      for (let i = 0; i < 10; i++) {
        const clickedMore = await evalJs(`(() => {
          const b = [...document.querySelectorAll('button')].find(btn => btn.textContent.includes('Xem thêm'));
          if (!b) return false;
          b.click();
          return true;
        })()`);
        if (!clickedMore) break;
        await pause(120);
      }

      for (const item of targets) {
        const clicked = await evalJs(`(() => {
          const el = document.querySelector('[data-template-id="${item.id}"]');
          if (!el) return false;
          el.scrollIntoView({block:'center'});
          el.click();
          return true;
        })()`);
        if (!clicked) {
          modalResults.push({ ...item, error: 'card_not_found' });
          continue;
        }
        const btnReady = await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`, 120);
        if (!btnReady) {
          modalResults.push({ ...item, error: 'modal_timeout' });
          await evalJs(`document.querySelector('[aria-label="Đóng"]')?.click()`);
          await wait(`!document.querySelector('[role="dialog"]')`);
          continue;
        }
        await pause(250);
        const openPt = await evalJs(`(() => {
          const r = document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        })()`);
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });
        await pause(1900);

        const mAudit = await evalJs(`(() => {
          const frame = document.querySelector('[data-detail-preview] iframe');
          const img = document.querySelector('[data-detail-preview] img');
          const qrImg = document.querySelector('[role="dialog"] img[alt*="QR"]');
          const qrLoaded = Boolean(qrImg && qrImg.complete && qrImg.naturalWidth > 0 && qrImg.src.startsWith('data:image/svg+xml'));
          const wishes = document.querySelectorAll('[data-floating-wishes]').length;
          const buttons = [...document.querySelectorAll('[role="dialog"] button, [role="dialog"] a')].map(b => b.textContent.trim()).filter(Boolean);
          if (!frame?.contentDocument) {
            return { isChungDoi: true, qrLoaded, listingLoaded: Boolean(img && img.complete && img.naturalWidth > 0), wishes, hasEdit: buttons.some(t => t.includes('Chỉnh sửa mẫu này')), hasVideo: buttons.some(t => t.includes('Video demo')) };
          }
          const dfd = frame.contentDocument;
          const root = dfd.querySelector('[data-autoscroll-root]') || dfd.scrollingElement;
          const fixedEnvModal = [...dfd.querySelectorAll('.animated-envelope-component')].some(e => {
            let p = e.parentElement;
            while (p && p !== dfd.body) {
              if (p.style.position === 'fixed' && dfd.defaultView.getComputedStyle(p).display !== 'none') return true;
              p = p.parentElement;
            }
            return false;
          });
          const legacyToolbarVisible = [...dfd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].some(el => {
            const s = dfd.defaultView.getComputedStyle(el);
            return s.display !== 'none' && s.visibility !== 'hidden' && (el.offsetWidth > 0 || el.offsetHeight > 0);
          });
          return {
            isChungDoi: false,
            qrLoaded,
            legacyToolbarVisible,
            clCoverOpen: dfd.documentElement.dataset.clCoverOpen,
            scrollTop: root ? Math.round(root.scrollTop) : 0,
            fixedEnvModal,
            wishes,
            hasEdit: buttons.some(t => t.includes('Chỉnh sửa mẫu này')),
            hasVideo: buttons.some(t => t.includes('Video demo')),
            letterWords: dfd.querySelectorAll('.envelope-container .letter .words').length,
            hasLetterImg: !dfd.querySelector('.envelope-container .letter') || Boolean(dfd.querySelector('.envelope-container .letter img.letter-image')),
          };
        })()`);
        if (['c39', 'env-41', 'env-48', 'curtain-43', 'open-env-116', 'chungdoi-1'].includes(item.label)) {
          await shot(`modal-${item.label}-1280`);
        }
        await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
        await wait(`!document.querySelector('[role="dialog"]')`);
        modalResults.push({ ...item, ...mAudit });
      }
    }

    await testCatalogRoute('/mau-thiep/cinelove', cineTargets);
    await testCatalogRoute('/mau-thiep/chungdoi', cdTargets);

    const sampleResidual = passed.slice(0, 5);
    const report = {
      totalCineLove: cineSlugs.length,
      passedCount: passed.length,
      issuesCount: issues.length,
      issues,
      modalResults,
      sampleResidualCheck: sampleResidual,
    };
    fs.writeFileSync(path.join(OUT, 'audit-188-results.json'), JSON.stringify(report, null, 2));
    console.log('AUDIT COMPLETE:', { total: cineSlugs.length, passed: passed.length, issues: issues.length, modals: modalResults.length });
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
