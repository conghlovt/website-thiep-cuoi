const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5180;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = __dirname;
const pause = ms => new Promise(r => setTimeout(r, ms));

const TEMPLATES = [
  {
    code: 'CL-030',
    id: 'cl-thiep-cuoi-30',
    slug: 'thiep-cuoi-30',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['4312347b-8f92-421b-ace3-b4ecaca44f70', '4f92c1cb-9df9-4012-9c12-c50164fa3fd6', '5943f669-3835-4f7a-b5d6-0f1bf278111c', '60d2a82a-cb7e-41a6-8e4f-28e90ae06d7d', '95be5724-3dfa-4143-b5b2-8614c355b2d3', 'ec57974d-f3a2-4fb0-b7bf-42881d3c846c'],
    hasMapIframe: true,
    expectedMapTexts: ['Grand Palace'],
    forbidCineloveInMap: true,
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-012',
    id: 'cl-thiep-cuoi-12',
    slug: 'thiep-cuoi-12',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-004',
    id: 'cl-thiep-cuoi-4',
    slug: 'thiep-cuoi-4',
    v2: [
      '2d2ee403722261db7c6df619-v2', 'a4a075858a171d31c1f91dd8-v2',
      'b1ac9a93e7a758187e94c156-v2', 'b91e88c5b3eb4847bf4656f9-v2',
      'bb13eefd53ef44f5a9359b7d-v2', 'bcb400443606ed778782ef8c-v2',
      'efc7d2bde4dbb9f31b9ffa63-v2', 'f81fc334a64d6cf1d12f9c7a-v2'
    ],
    oldBroken: [
      '/inpainted/2d2ee403722261db7c6df619', '/inpainted/a4a075858a171d31c1f91dd8',
      '/inpainted/b1ac9a93e7a758187e94c156', '/inpainted/b91e88c5b3eb4847bf4656f9',
      '/inpainted/bb13eefd53ef44f5a9359b7d', '/inpainted/bcb400443606ed778782ef8c',
      '/inpainted/efc7d2bde4dbb9f31b9ffa63', '/inpainted/f81fc334a64d6cf1d12f9c7a'
    ],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: false,
  },
  {
    code: 'CL-055',
    id: 'cl-thiep-cuoi-55',
    slug: 'thiep-cuoi-55',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['11581a5b-0e59-4369-9902-e62c060691ad', '3273486f-9f59-40d2-b2cf-37d9b97ccf62', '6ab3e860-0d2c-4b88-a973-61060310843c', '87d9a528-c0c4-42a5-a7e1-9f36755ec4fb', '88a1025d-0ef5-4b43-a3e6-a001b02b6d1a', 'a87fa57b-34af-4cca-a586-6ca069ce462b', 'b9af1c19-dfd8-4f67-bc4e-d5282e4716ed', 'c0c1e0b2-df1c-4353-83c4-111ae53d696b', 'd661848e-f11c-470a-81ae-f8150526695f'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
    hasPhotoGallery: true,
  },
  {
    code: 'CL-041',
    id: 'cl-thiep-cuoi-41',
    slug: 'thiep-cuoi-41',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['04cb64c2-1ea9-4b44-8da6-0ff6b8042563', '10bb77df-0675-4492-94cf-3f0aea14c5d2', '2586bbc6-4670-479f-b20e-9bf4cbf1150c', '6e9576d1-4012-4121-ae57-6be8c5fba1e0', '9c675474-ba71-4ede-8f4f-ba7cfd73e099', 'b1f77d00-cc28-4d11-ad9d-886e71cac7df'],
    hasMapIframe: true,
    expectedMapTexts: ['Vĩnh Phúc'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
    hasModalEnvelope: true,
  },
  {
    code: 'CL-021',
    id: 'cl-thiep-cuoi-21',
    slug: 'thiep-cuoi-21',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-014',
    id: 'cl-thiep-cuoi-14',
    slug: 'thiep-cuoi-14',
    v2: ['5e9c5c52-0e58-4ac5-b2fc-6e3e49e7d03f-v2', '78d1aa2b-c456-464d-b5e7-9434ac1a55e7-v2', 'f81fc334a64d6cf1d12f9c7a-v2'],
    oldBroken: ['/inpainted/f81fc334a64d6cf1d12f9c7a'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-109',
    id: 'cl-thiep-bw-1',
    slug: 'thiep-bw-1',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['7974a579-e73f-4c5c-bf55-8c3c239f472d'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: false,
    hasCalendar: false,
    hasCountdown: true,
  },
  {
    code: 'CL-006',
    id: 'cl-thiep-cuoi-6',
    slug: 'thiep-cuoi-6',
    v2: ['7159c801772d7a4700371c28-v2-crop-0_2_749_1290'],
    oldBroken: ['/inpainted/7159c801772d7a4700371c28'],
    restoredAllowlist: ['0db228f7-d392-40f8-9593-7f6cfe9c34b1', '214348cc-45ae-4eb4-b12a-ea4e705c0384', '519ee377-25bf-459b-89db-7ad44ea86b44', '5f381ce3-56d5-49d1-98cc-83a996f72e9e', '8e1661ce-955f-4f18-a6b5-5ffdaa29a5e8', 'a1d72c73-7bf6-4fae-a6de-ef8966373d26', 'a8052d1a-78fb-44da-a93f-1527e7361329', 'b070257a-3696-4a2d-aeb1-e082369fdbc2', 'b1a57cd2-ef15-43f9-9254-0e956dc72bea', 'b42131cc-63ce-4d10-8cde-b73b84afbff1', 'c11ccb2b-3fab-4e10-99d0-1b06f04ad9b7', 'e55fc4ae-dba6-40b5-97d4-1446a276b82f'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: false,
  },
  {
    code: 'CL-043',
    id: 'cl-thiep-cuoi-43',
    slug: 'thiep-cuoi-43',
    v2: ['de845f31904cd2f4929d73c8-v2', 'e9c762951ba9fb7e81d5ec24-v2'],
    oldBroken: ['/inpainted/de845f31904cd2f4929d73c8', '/inpainted/e9c762951ba9fb7e81d5ec24'],
    restoredAllowlist: ['4e8b631c-4f44-4fdc-b183-c6b1e4cce4d3', '54c81bcb-404e-4639-8948-1be7395f86b0', '70f5e0d8-e181-44cf-b808-04b3eee61b5c', 'db4be508-0dee-4c3d-8bc5-382fd3289ed8'],
    hasMapIframe: true,
    expectedMapTexts: ['21.045335, 105.780867', '10.856954, 106.700889'],
    forbidDefaultHàNộiSuffixOnCoord: true,
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
    hasOpeningCurtain: true,
  },
  {
    code: 'CL-010',
    id: 'cl-thiep-cuoi-10',
    slug: 'thiep-cuoi-10',
    v2: ['595c28ecc2ccf725f8ab3749-v2', '5d748fea-967e-46bc-a96a-3c80fb84f5ce-v2'],
    oldBroken: ['/inpainted/595c28ecc2ccf725f8ab3749'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-031',
    id: 'cl-thiep-cuoi-31',
    slug: 'thiep-cuoi-31',
    v2: ['46ffbd9e88015834124a0b72-v2-crop-0_0_708_709'],
    oldBroken: ['/inpainted/46ffbd9e88015834124a0b72'],
    restoredAllowlist: ['3cdb9790-0d77-4779-88a2-51accb675b10', 'bea3cf53-506c-4cae-b536-f4f8a61c4229'],
    hasMapIframe: true,
    expectedMapTexts: ['Grand Palace'],
    forbidCineloveInMap: true,
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-003',
    id: 'cl-thiep-cuoi-3',
    slug: 'thiep-cuoi-3',
    v2: ['48fa9a0d6cb4dda6064e8c22-v2', '49e01997d577c74dd9f9621f-v2', '4d95aefbda612df7e40b6ae9-v2-crop-0_0_864_995'],
    oldBroken: ['/inpainted/48fa9a0d6cb4dda6064e8c22', '/inpainted/49e01997d577c74dd9f9621f', '/inpainted/4d95aefbda612df7e40b6ae9'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    forbidGrandPalaceDouble: true,
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-018',
    id: 'cl-thiep-cuoi-18',
    slug: 'thiep-cuoi-18',
    v2: ['a64fb3288bf1c3abf835ab16-v2', 'd5d9397eb4df21787ceea273-v2'],
    oldBroken: ['/inpainted/a64fb3288bf1c3abf835ab16', '/inpainted/d5d9397eb4df21787ceea273'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-015',
    id: 'cl-thiep-cuoi-15',
    slug: 'thiep-cuoi-15',
    v2: ['a8a9c524746708b93170ebc0-v2'],
    oldBroken: ['/inpainted/a8a9c524746708b93170ebc0'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-020',
    id: 'cl-thiep-cuoi-20',
    slug: 'thiep-cuoi-20',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: false,
  },
  {
    code: 'CL-034',
    id: 'cl-thiep-cuoi-34',
    slug: 'thiep-cuoi-34',
    v2: ['003a8a796d20360bf3bd0fa5-v2'],
    oldBroken: ['/inpainted/003a8a796d20360bf3bd0fa5'],
    restoredAllowlist: ['1a88400b-0d94-4bf2-97d1-d22405fe4598', '37f5535c-b912-49b4-8cfe-74b498a2824b', 'dfc93fbd-3812-45e5-9650-6376e000008a'],
    hasMapIframe: true,
    expectedMapTexts: ['Grand Palace'],
    forbidCineloveInMap: true,
    hasDirectionLink: false,
    hasCalendar: false,
    hasCountdown: false,
  },
  {
    code: 'CL-050',
    id: 'cl-thiep-cuoi-50',
    slug: 'thiep-cuoi-50',
    v2: ['1873185bf3e93cd986779ea2-v2'],
    oldBroken: ['/inpainted/1873185bf3e93cd986779ea2'],
    restoredAllowlist: ['2465a30e-2298-4a83-940f-7e2349ffb8e7', '2f1609d4-0d66-4d50-83bf-1a175ffa1432', '47d3f8ac-cb5e-4afe-809d-b6b76fd5b8d9', '4d7ad601-b22f-404e-aeb7-6c41e82b3473', '4f6d1db1-a745-457a-857e-47d1c0d4b9f7', '596a40b5-62ca-4b30-a5db-73ccd5809e41', '83323135-a54a-403e-8f74-c1870620ea21', '896e8b87-e455-41d9-9a09-215202dab279', '8a72217a-900d-4aa9-8330-b09fe0707781', 'dc501bd4-4932-4ee4-9ddd-ce287a7340f0', 'ebf4cb2c-2c0e-4adf-ab2b-0984c8b5781e', 'fe5e5d81-4a9a-42ca-b044-a46d02b520d2', 'fe66b1d6-5b14-4db8-9819-9e6fd64e0c91'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: true,
    hasCalendar: true,
    hasCountdown: true,
  },
];

const CHUNGDOI_CARDS = [
  { code: 'CD-30', id: 'cd-hoa-thuy-tinh-do' },
  { code: 'CD-12', id: 'cd-cam-thach-vang' },
  { code: 'CD-04', id: 'cd-bach-su-nau' },
  { code: 'CD-55', id: 'cd-minimalism-do-dam' },
  { code: 'CD-41', id: 'cd-lau-dai-lam' },
  { code: 'CD-21', id: 'cd-hoa-kho-cam' },
  { code: 'CD-14', id: 'cd-co-ba-do' },
  { code: 'CD-06', id: 'cd-bach-su-v2-hong' },
  { code: 'CD-43', id: 'cd-lien-hoa-hong' },
  { code: 'CD-10', id: 'cd-baroque-v2-lam-dam' },
  { code: 'CD-31', id: 'cd-hoa-thuy-tinh-lam' },
  { code: 'CD-03', id: 'cd-bach-su-lam' },
  { code: 'CD-18', id: 'cd-gam-hoa-do' },
  { code: 'CD-15', id: 'cd-du-muc-nau' },
  { code: 'CD-20', id: 'cd-hoa-huong-duong' },
  { code: 'CD-34', id: 'cd-hoang-gia-vang' },
  { code: 'CD-50', id: 'cd-long-phung-v4-do' },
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
  const screenshotSet = new Set(['CL-030', 'CL-004', 'CL-055', 'CL-041', 'CL-006', 'CL-043', 'CL-010', 'CL-031', 'CL-003', 'CL-018', 'CL-015', 'CL-034', 'CL-050']);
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
        if (vp.width === 390 && screenshotSet.has(tpl.code)) await shot(`batch29-${tpl.slug}-cover-390`);

        if (tpl.hasModalEnvelope) {
          const preOpen = await evalJs(`(() => {
            const env = fd.querySelector('.envelope-container');
            const hint = fd.querySelector('[data-cl-cover-hint="true"]');
            return {
              coverOpen: fd.documentElement.dataset.clCoverOpen,
              hasEnv: Boolean(env),
              hintText: (hint?.textContent || '').normalize('NFC').replace(/\\s+/g, ' ').trim(),
              hintVisible: Boolean(hint && fd.defaultView.getComputedStyle(hint).visibility !== 'hidden' && fd.defaultView.getComputedStyle(hint).opacity !== '0'),
            };
          })()`);
          assert.equal(preOpen.hasEnv, true, `${tpl.code} has envelope`);
          assert.equal(preOpen.coverOpen, 'false', `${tpl.code} starts closed before interaction`);
          assert.equal(preOpen.hintVisible, true, `${tpl.code} hint visible before open: ${JSON.stringify(preOpen)}`);
          if (vp.width < 500) {
            await frameClick('iframe', '.envelope-container');
          } else {
            await evalJs(`fd.querySelector('.envelope-container').focus()`);
            await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
            await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
          }
          await wait(`fd.documentElement.dataset.clCoverOpen === 'true' && (() => {
            const env = fd.querySelector('.animated-envelope-component');
            let p = env?.parentElement;
            while (p && p !== fd.body) {
              if (p.style.position === 'fixed') return fd.defaultView.getComputedStyle(p).display === 'none';
              p = p.parentElement;
            }
            return true;
          })()`);
          const postOpen = await evalJs(`(() => {
            const hint = fd.querySelector('[data-cl-cover-hint="true"]');
            const s = hint ? fd.defaultView.getComputedStyle(hint) : null;
            return {
              coverOpen: fd.documentElement.dataset.clCoverOpen,
              hintHidden: !hint || s.visibility === 'hidden' || s.opacity === '0',
            };
          })()`);
          assert.equal(postOpen.coverOpen, 'true', `${tpl.code} opened via ${vp.width < 500 ? 'click' : 'Enter'}`);
          assert.equal(postOpen.hintHidden, true, `${tpl.code} hint hidden after open`);
          await pause(250);
          if (vp.width === 390) await shot(`batch29-${tpl.slug}-opened-390`);
        }

        const audit = await evalJs(`(() => {
          const toolbarHidden = [...fd.querySelectorAll('#cinelove-toolbar, .toolbar-toggle-button, .toolbar-toggle-pill, #blessing-box, .received-gifts-wrapper')].every(el => {
            const s = fd.defaultView.getComputedStyle(el);
            return s.display === 'none' || s.visibility === 'hidden' || (el.offsetWidth === 0 && el.offsetHeight === 0);
          });
          const openingOverlay = fd.querySelector('.ip-opening-container, .card-opening-overlay');
          const openingDismissed = !openingOverlay || fd.defaultView.getComputedStyle(openingOverlay).display === 'none' || fd.defaultView.getComputedStyle(openingOverlay).opacity === '0';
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
          const residualCinelove = [...fd.querySelectorAll('.text-box-component [contenteditable]')].filter(el => /\\bcin+e*love?(?:\\.me)?\\b|designed\\s+by/i.test(el.textContent || '')).map(el => el.textContent.trim());
          const grandPalaceDouble = [...fd.querySelectorAll('.text-box-component [contenteditable]')].filter(el => /grand\\s+palace\\s+palace/i.test(el.textContent || '')).map(el => el.textContent.trim());
          const mapFrames = [...fd.querySelectorAll('iframe[src*="maps.google.com"]')].map(f => decodeURIComponent(f.src));
          const mapLinks = [...fd.querySelectorAll('[data-cl-map-address]')].map(a => ({ text: a.textContent || '', href: a.href || '' }));
          const dirLinks = [...fd.querySelectorAll('a[data-cl-hyperlink="true"]')].map(a => a.href);
          const cal = fd.querySelector('.calendar-wrapper, [data-source-component="PluginCalendar"]');
          const countdown = fd.querySelector('.countdown, [data-source-component="PluginCountDown"]');
          const envImgs = [...fd.querySelectorAll('.letter-image')].map(el => el.getAttribute('src') || '');
          const envWordsCount = fd.querySelectorAll('.envelope-container .words, .letter .words').length;
          const galleryImgs = [...fd.querySelectorAll('.photo-gallery-item img, [data-source-component="PluginPhotoGallery"] img')].length;
          return {
            toolbarHidden,
            openingDismissed,
            totalImgs: imgs.length,
            brokenImgs,
            unexpectedRestored,
            v2FoundCount: v2Found.length,
            v2ExpectedCount: v2Expected.length,
            oldBrokenFound,
            residualCinelove,
            grandPalaceDouble,
            mapFrames,
            mapLinks,
            dirLinks,
            calendarPresent: Boolean(cal && cal.offsetHeight > 0),
            countdownPresent: Boolean(countdown && countdown.offsetHeight > 0),
            envImgs,
            envWordsCount,
            galleryImgs,
          };
        })()`);

        assert.equal(audit.toolbarHidden, true, `${tpl.code} toolbarHidden`);
        assert.equal(audit.openingDismissed, true, `${tpl.code} openingDismissed`);
        assert.deepEqual(audit.brokenImgs, [], `${tpl.code} brokenImgs: ${JSON.stringify(audit.brokenImgs)}`);
        assert.deepEqual(audit.unexpectedRestored, [], `${tpl.code} unexpectedRestored: ${JSON.stringify(audit.unexpectedRestored)}`);
        assert.equal(audit.v2FoundCount, audit.v2ExpectedCount, `${tpl.code} v2 count: ${JSON.stringify(audit)}`);
        assert.deepEqual(audit.oldBrokenFound, [], `${tpl.code} oldBroken: ${JSON.stringify(audit.oldBrokenFound)}`);
        assert.deepEqual(audit.residualCinelove, [], `${tpl.code} residualCinelove: ${JSON.stringify(audit.residualCinelove)}`);
        assert.deepEqual(audit.grandPalaceDouble, [], `${tpl.code} grandPalaceDouble: ${JSON.stringify(audit.grandPalaceDouble)}`);

        if (tpl.hasMapIframe) {
          for (const expText of tpl.expectedMapTexts) {
            assert.ok(audit.mapFrames.some(s => s.includes(expText)), `${tpl.code} mapFrame includes "${expText}": ${JSON.stringify(audit.mapFrames)}`);
            assert.ok(audit.mapLinks.some(l => l.text.includes(expText) && l.href.includes('query=')), `${tpl.code} mapLink includes "${expText}": ${JSON.stringify(audit.mapLinks)}`);
          }
          if (tpl.forbidCineloveInMap) {
            assert.equal(audit.mapFrames.some(s => /cin+e*love?/i.test(s)), false, `${tpl.code} mapFrame clean: ${JSON.stringify(audit.mapFrames)}`);
            assert.equal(audit.mapLinks.some(l => /cin+e*love?/i.test(l.text)), false, `${tpl.code} mapLink clean: ${JSON.stringify(audit.mapLinks)}`);
          }
          if (tpl.forbidDefaultHàNộiSuffixOnCoord) {
            for (const expText of tpl.expectedMapTexts) {
              const coordLink = audit.mapLinks.find(l => l.text.includes(expText));
              assert.ok(coordLink && !coordLink.text.includes('48 Lê Văn Lương'), `${tpl.code} coord map clean: ${JSON.stringify(coordLink)}`);
            }
          }
        }
        if (tpl.hasDirectionLink) {
          assert.ok(audit.dirLinks.length >= 1, `${tpl.code} dirLinks: ${JSON.stringify(audit.dirLinks)}`);
        }
        if (tpl.hasCalendar) assert.equal(audit.calendarPresent, true, `${tpl.code} calendar`);
        if (tpl.hasCountdown) assert.equal(audit.countdownPresent, true, `${tpl.code} countdown`);
        if (tpl.hasModalEnvelope) {
          assert.ok(audit.envImgs.some(s => s.includes('551013969aaee937f3624980.svg')), `${tpl.code} clean envelope SVG: ${JSON.stringify(audit.envImgs)}`);
          assert.equal(audit.envImgs.some(s => /cinelove\.me/.test(s)), false, `${tpl.code} no remote envelope img`);
          assert.equal(audit.envWordsCount, 0, `${tpl.code} envelope .words removed`);
        }
        if (tpl.hasPhotoGallery) {
          assert.ok(audit.galleryImgs >= 2, `${tpl.code} galleryImgs >= 2: ${audit.galleryImgs}`);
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

        if (tpl.hasModalEnvelope && vp.width === 1280) {
          await evalJs(`document.querySelector('button[title="Đóng lại thiệp và xem lại từ đầu"]').click()`);
          await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('.envelope-container')`);
          await evalJs(`window.fd = document.querySelector('iframe').contentDocument`);
          await pause(700);
          const replayCheck = await evalJs(`(() => {
            const hint = fd.querySelector('[data-cl-cover-hint="true"]');
            const s = hint ? fd.defaultView.getComputedStyle(hint) : null;
            return {
              coverOpen: fd.documentElement.dataset.clCoverOpen,
              hintVisible: Boolean(hint && s.visibility !== 'hidden' && s.opacity !== '0'),
            };
          })()`);
          assert.equal(replayCheck.coverOpen, 'false', `${tpl.code} replay resets clCoverOpen`);
          assert.equal(replayCheck.hintVisible, true, `${tpl.code} replay restores hint`);
        }

        results.push({ code: tpl.code, mode: 'video-demo', width: vp.width, height: vp.height, v2Count: audit.v2FoundCount, totalImgs: audit.totalImgs, rsvpOk: true });
      }

      // Listing & Detail Modal at 1280x800
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: `${BASE}/mau-thiep/cinelove` });
      await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
      await evalJs(`document.querySelector('[aria-label="Mở ô tìm kiếm"]')?.click()`);
      await evalJs(`document.querySelector('input[placeholder*="CL-042"]')?.focus()`);
      await send('Input.insertText', { text: tpl.code });
      await wait(`Boolean(document.querySelector('[data-template-id="${tpl.id}"]'))`);
      const cardThumb = await evalJs(`document.querySelector('[data-template-id="${tpl.id}"] img')?.getAttribute('src') || ''`);
      assert.ok(cardThumb.startsWith('/') || cardThumb.startsWith('data:'), `${tpl.code} cardThumb local: ${cardThumb}`);
      await evalJs(`document.querySelector('[data-template-id="${tpl.id}"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="${tpl.id}"]').click()`);
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      await pause(280);
      await evalJs(`window.dfd = document.querySelector('[data-detail-preview] iframe').contentDocument; window.track = dfd.querySelector('audio'); true`);
      const openPt = await evalJs(`(() => { const r=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });
      await wait(`dfd.querySelector('[data-autoscroll-root]').scrollTop > 15`);
      await pause(1500);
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
      if (['CL-041', 'CL-043', 'CL-004', 'CL-003', 'CL-015'].includes(tpl.code)) {
        await shot(`batch29-${tpl.slug}-detail-1280`);
      }
      await evalJs(`document.querySelector('[aria-label="Đóng"]').click()`);
      await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evalJs(`track ? track.paused : true`), true);
      results.push({ code: tpl.code, mode: 'detail-modal', width: 1280, cardThumb, ...modalCheck });
    }

    // Check matching 17 Chung Doi cards on /mau-thiep/chungdoi (expand all pages via "Xem thêm mẫu")
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/mau-thiep/chungdoi` });
    await wait(`document.querySelectorAll('[data-template-id]').length > 0`);
    for (let i = 0; i < 8; i++) {
      const clicked = await evalJs(`(() => {
        const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Xem thêm mẫu'));
        if (btn) { btn.click(); return true; }
        return false;
      })()`);
      if (!clicked) break;
      await pause(120);
    }
    const cdCheck = [];
    for (const item of CHUNGDOI_CARDS) {
      await evalJs(`document.querySelector('[data-template-id="${item.id}"]')?.scrollIntoView({ block: 'center' })`);
      await wait(`(() => { const img = document.querySelector('[data-template-id="${item.id}"] img'); return Boolean(img && img.complete && img.naturalWidth > 0); })()`, 80).catch(() => {});
      const row = await evalJs(`(() => {
        const card = document.querySelector('[data-template-id="${item.id}"]');
        const img = card?.querySelector('img');
        return { code: ${JSON.stringify(item.code)}, id: ${JSON.stringify(item.id)}, present: Boolean(card), imgOk: Boolean(img && img.complete && img.naturalWidth > 0) };
      })()`);
      cdCheck.push(row);
    }
    for (const c of cdCheck) {
      assert.equal(c.present, true, `ChungDoi card present: ${c.id}`);
      assert.equal(c.imgOk, true, `ChungDoi card image loaded: ${c.id}`);
    }
    results.push({ mode: 'chungdoi-cards', cdCheck });

    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(OUT, 'batch29-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('BATCH 29 VERIFICATION PASSED:', results.length, 'checks');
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
