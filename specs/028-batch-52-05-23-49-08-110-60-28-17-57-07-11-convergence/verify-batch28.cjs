const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { ensureChrome, stopChrome, CDP_PORT } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');

const FRONTEND = 'D:/developer/Website/THIEP_CUOI_ONL/frontend';
const PORT = 5179;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = __dirname;
const pause = ms => new Promise(r => setTimeout(r, ms));

const TEMPLATES = [
  {
    code: 'CL-052',
    id: 'cl-thiep-cuoi-52',
    slug: 'thiep-cuoi-52',
    v2: ['8efd8844c59ac64312a44a86-v2', '9137b4ca4affc3a4467b7a86-v2', '9eca390953e8fd251876a9f6-v2', 'bbb8f5e657df76cf4c40f4ba-v2', '95bc457d722836d971fbbdc1-v2'],
    oldBroken: ['/inpainted/8efd8844c59ac64312a44a86', '/inpainted/9137b4ca4affc3a4467b7a86', '/inpainted/9eca390953e8fd251876a9f6', '/inpainted/bbb8f5e657df76cf4c40f4ba', '/inpainted/95bc457d722836d971fbbdc1'],
    restoredAllowlist: ['0ff5820f-337c-4fc9-b3a0-442a05dcbc90', '1c48d2dc-b428-4efa-9b85-d341a9516738', '580601a2-ad6b-4dba-a943-e61469c55bf2', '621ee2e0-7b5c-4496-8d33-e062d7485fe1', 'be3db5ef-d8b2-4e16-ab73-091c09a55c1c', 'd3249040-04e6-4300-b12a-c1eb1cf9790d'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: true,
    hasCalendar: true,
    hasCountdown: true,
    expectedCardThumb: '95bc457d722836d971fbbdc1-v2.webp',
  },
  {
    code: 'CL-005',
    id: 'cl-thiep-cuoi-5',
    slug: 'thiep-cuoi-5',
    v2: ['5510c6143b666ec1007764f9-v2'],
    oldBroken: ['/inpainted/5510c6143b666ec1007764f9'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: false,
  },
  {
    code: 'CL-023',
    id: 'cl-thiep-cuoi-23',
    slug: 'thiep-cuoi-23',
    v2: [],
    oldBroken: [],
    restoredAllowlist: ['0022c59f-8f79-42d4-adb5-aea9e37303ff', '12e92387-87c8-49dd-bf7c-bfa76a73c108', '246e8c31-9bcb-4d97-a410-1626fe16a89b', '518db2bf-d39f-4e01-9d1f-21665e64625f', 'ea6e9ba4-5ddf-40a9-abcb-61f6d407deb9'],
    hasMapIframe: true,
    expectedMapTexts: ['khách sạn hoàng long'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: false,
  },
  {
    code: 'CL-049',
    id: 'cl-thiep-cuoi-49',
    slug: 'thiep-cuoi-49',
    v2: ['fc2556a0-055c-4096-876c-00f603fa2566-v2'],
    oldBroken: ['/restored/314cf592-7bb3-4067-aeb0-e259db6b6c31/fc2556a0-055c-4096-876c-00f603fa2566'],
    restoredAllowlist: ['3bcf5e8c-ecf3-4ba3-b7e6-bf03585673e9', '55ca50ed-9675-423b-ad3b-580803544cfd', '5e0d291b-cdda-4358-8685-8d582a55da9b', 'ad158beb-0eb5-4452-bbf2-42dfa1222532', 'd51a4fe1-453a-4dd0-8deb-436951864b0f'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-008',
    id: 'cl-thiep-cuoi-8',
    slug: 'thiep-cuoi-8',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [
      '04fafb61-1f51-4c97-bddf-8a56a773675e', '052e646c-f3ef-4be0-b78e-b3206c404b96',
      '0e5bffe8-a01f-44d8-8f7f-37c2fa6e972b', '2a6ca085-03e7-4e0f-8358-075a46f8359d',
      '2cfa29ec-d145-43fa-9892-8e4eb41f0922', '406bfdb1-2d60-4641-8b01-ce252833ca7d',
      '4246a497-9f9c-466e-865b-c9211aa26874', '46466e3c-4b22-463f-9fc1-9021b54f6c73',
      '485659a9-e160-49a5-83c6-35ef90584147', '529470a5-b8f9-42c7-b4c3-79ba047f8a14',
      '5d20e9ce-e072-4acd-8f33-9a63d35ef89c', '61a3db61-cda2-4410-b204-013947aff48c',
      '6257e997-d5a5-4db9-beda-a90a1c23bf70', '634acd4a-21d4-419e-b991-1459d03122a5',
      '7f410fed-5cb6-4379-aad9-7273f05d32f0', '9713f9ee-fdfe-407c-b2c9-482b50e979fd',
      '98fa4322-6f61-4086-9a4d-298a50334749', '9f0027fe-3863-4ff2-8e2d-3906a4b4e284',
      'a1cc23a9-fc02-40b9-8240-98b4ca794e32', 'b59c7e64-8929-4772-b8f8-2cd3f0e3b5f2',
      'bf1e0cfd-b534-449f-a3a9-543e6d42c1af', 'c0ba93a1-b2bf-4472-86ac-c2a999332b9b',
      'cdb79c21-4189-4b52-ba99-02557ab2cf81', 'd9de1f06-4e6c-4f01-937e-3d48246ed59c',
      'dd80e0f0-2a91-465f-9170-d6e906949360', 'e2e9cac7-8aa5-4fe3-9e46-53b6e6f179d6',
      'e52a4a91-1f74-44f9-8fe2-9a5d43a95004', 'f3f87e85-d396-4ceb-90ef-f96d3975dacf',
      'f488516d-11a2-4b3e-80fd-b93db9081774', 'f715235b-f70e-4ed5-8495-4319152a5851',
      'f7d93a1c-f0ec-4a81-a335-f7d0e7e72a02', 'f82c7704-7ce7-44b4-a8f4-29d88dbaa674',
      'ff91e88a-7e73-417a-9ea3-cc12b043bf30'
    ],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-110',
    id: 'cl-thiep-cuoi-tone-xanh',
    slug: 'thiep-cuoi-tone-xanh',
    v2: ['2990fa6b952ff6b2de1aa74c-v2'],
    oldBroken: ['/inpainted/2990fa6b952ff6b2de1aa74c'],
    restoredAllowlist: ['228e0564-4f66-49d8-a40c-79e481e2d514', 'cdb79c21-4189-4b52-ba99-02557ab2cf81', '4bc31f2c-9f29-410c-806f-07e08348da08', '545c2e33-e8db-4d85-9ade-9e30e47578f3', '9998601e-10bd-47a5-863f-3d1829d2c73a'],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: true,
    hasCalendar: true,
    hasCountdown: true,
    hasOpeningCurtain: true,
  },
  {
    code: 'CL-010',
    id: 'cl-thiep-cuoi-10',
    slug: 'thiep-cuoi-10',
    v2: ['5d748fea-967e-46bc-a96a-3c80fb84f5ce-v2'],
    oldBroken: ['/_external/assets.cinelove.me/uploads/0f767b27-a71b-47a7-9e12-f4992f0c79f7/5d748fea-967e-46bc-a96a-3c80fb84f5ce.png'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-060',
    id: 'cl-thiep-cuoi-60',
    slug: 'thiep-cuoi-60',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [
      '8f47f670-5afd-486e-9f8c-2db0cee9b830', '16b7b29e-0cff-4f14-ad4f-61f3364e06c0',
      'bf2e6451-c760-4015-8a23-ec61e870a175', '05e208ae-d0ac-43d7-9fdd-bd6edec10034',
      '3d77f1bd-94e2-480c-a7c6-3f5b88375363', '86936237-05fa-42f1-84d2-116f262840c0',
      '9d9286a7-63e7-42da-bf63-e680a0b2da16', 'b1e505fe-1182-4250-b2f8-c2f090b9c7ba',
      'bfb8d09f-202f-4166-b9b8-168e2ebcf07c', 'c88fd9fa-9939-4d8c-a557-7b2018f5cab7',
      'd8e34394-ea9f-4cc1-981d-9f4729526b1b', 'fc77279c-ad61-4e01-bc8e-b5287a215228'
    ],
    hasMapIframe: false,
    expectedMapTexts: [],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: false,
    hasOpeningCurtain: true,
  },
  {
    code: 'CL-028',
    id: 'cl-thiep-cuoi-28',
    slug: 'thiep-cuoi-28',
    v2: ['d2d782a6140129f68118c79d-v2'],
    oldBroken: ['/inpainted/d2d782a6140129f68118c79d'],
    restoredAllowlist: [
      '228e0564-4f66-49d8-a40c-79e481e2d514', '24d25d06-8949-4d27-ad67-3cfc2d1a21db',
      '4640e33f-421f-4fcf-bcf4-4ba47a7c563f', '4d7ad601-b22f-404e-aeb7-6c41e82b3473',
      '54d66d8f-a155-4178-8e9f-90c75fc517df', '585ff6a5-270d-4581-8187-b1edd61d2614',
      '6506359f-c462-44ff-aa6c-17b96366de72', '6cd485eb-cc48-4d0e-8bbc-496309c757da',
      '757e5ae8-7917-46e9-bf4d-169a4df5be94', '885e7a8c-fbea-458c-929b-cdddff1d6111',
      'aca62364-8dcb-49a9-9231-c29272a053c5', 'cba9d9d0-7917-40c8-8d94-d2167d40332e',
      'd76cd534-2619-4246-b37e-4abe5626cc8c'
    ],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-017',
    id: 'cl-thiep-cuoi-17',
    slug: 'thiep-cuoi-17',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [
      '0112db51-93a5-4c34-b3c2-eeec6c083522', '12822c4a-027d-42f4-a75f-94e78ee4c15e',
      '50bcf759-cb8f-4501-aa19-ee1b9215c8cb', '577edc5f-4a2e-4d82-ba40-ecd8face4195',
      '7a4ab16d-8353-4398-af53-a4e864dd1c52', '80128b2c-2f30-4e2c-a350-e625c3e514f8',
      '896e8b87-e455-41d9-9a09-215202dab279', '8b4189b1-bea3-4c18-8faa-5ae3553f3eae',
      '8f0d905e-9063-4f06-8f07-be5142f2abdf', '8f8d1ddd-7c03-4477-98a1-c5048da5e41d',
      '90d15839-fb75-41b7-8390-aefb36c8fe6a', '9511bf50-d408-467f-9f69-32857067d7b0',
      'a90bb32c-9c37-4db1-9599-897bbb65c0ed', 'ac3c8538-cd5d-48ca-a479-689f279443e5',
      'b47f2507-c022-4c01-8cd0-ccf5afc0561d'
    ],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-057',
    id: 'cl-thiep-cuoi-57',
    slug: 'thiep-cuoi-57',
    v2: [],
    oldBroken: [],
    restoredAllowlist: [
      '08e1a6c3-fec7-4270-8b06-e460fe0a9f7b', '0aa55b0e-02f4-4e87-a126-b49731f115a0',
      '332f9d9d-70da-463f-beae-5d81160e33bf', '5fe64bd1-37de-4e55-bf38-e95fe4af9d17',
      'a9a6f163-a4c3-4afd-83f6-c01ebc4ebe29', 'c50f317e-67c0-4afc-b51f-912edfc6e420',
      'e1ea4629-07a0-467f-87f0-da1f1406829c', 'f53f068c-a2c7-477d-baef-690cce51f310'
    ],
    hasMapIframe: true,
    expectedMapTexts: ['Quảng Vinh', '20.697378, 106.238434'],
    forbidDefaultHàNộiSuffixOnCoord: true,
    hasDirectionLink: true,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-007',
    id: 'cl-thiep-cuoi-7',
    slug: 'thiep-cuoi-7',
    v2: ['0d3ea4ff23add0002c2db1b9-v2', '0e936a0fb15c6bb22d9e978c-v2'],
    oldBroken: ['/inpainted/0d3ea4ff23add0002c2db1b9', '/inpainted/0e936a0fb15c6bb22d9e978c'],
    restoredAllowlist: ['1f10176d-3747-40ed-bfb6-08d84a7c179f', '8a2b8aa1-3a0e-47a5-a8a1-bf4862a98295', 'c36e7adc-ce39-4034-9bf5-985850217142'],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
  {
    code: 'CL-011',
    id: 'cl-thiep-cuoi-11',
    slug: 'thiep-cuoi-11',
    v2: ['5ae1ecce8e410179f907b7e3-v2', '932d788a74a039a92e600378-v2'],
    oldBroken: ['/inpainted/5ae1ecce8e410179f907b7e3', '/inpainted/932d788a74a039a92e600378'],
    restoredAllowlist: [],
    hasMapIframe: true,
    expectedMapTexts: ['52 Miếu Đầm'],
    hasDirectionLink: false,
    hasCalendar: true,
    hasCountdown: true,
  },
];

const CHUNGDOI_CARDS = [
  { code: 'CD-52', id: 'cd-mahal-vang' },
  { code: 'CD-05', id: 'cd-bach-su-v2-do' },
  { code: 'CD-23', id: 'cd-hoa-kho-v2-xanh' },
  { code: 'CD-49', id: 'cd-long-phung-v3-do' },
  { code: 'CD-08', id: 'cd-baroque-lam' },
  { code: 'CD-10', id: 'cd-baroque-v2-lam-dam' },
  { code: 'CD-60', id: 'cd-minimalism-tim' },
  { code: 'CD-28', id: 'cd-hoa-moc-xanh' },
  { code: 'CD-17', id: 'cd-florence-nau' },
  { code: 'CD-57', id: 'cd-minimalism-lam-dam' },
  { code: 'CD-07', id: 'cd-bach-su-v2-xanh' },
  { code: 'CD-11', id: 'cd-baroque-v2-xanh-dam' },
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
  const screenshotSet = new Set(['CL-052', 'CL-005', 'CL-049', 'CL-110', 'CL-010', 'CL-057', 'CL-007', 'CL-011', 'CL-028']);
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
        await pause(1100);
        if (vp.width === 390 && screenshotSet.has(tpl.code)) await shot(`batch28-${tpl.slug}-cover-390`);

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
          const residualCinelove = [...fd.querySelectorAll('.text-box-component [contenteditable]')].filter(el => /\\bcin+elove(?:\\.me)?\\b|designed\\s+by/i.test(el.textContent || '')).map(el => el.textContent.trim());
          const mapFrames = [...fd.querySelectorAll('iframe[src*="maps.google.com"]')].map(f => decodeURIComponent(f.src));
          const mapLinks = [...fd.querySelectorAll('[data-cl-map-address]')].map(a => ({ text: a.textContent || '', href: a.href || '' }));
          const dirLinks = [...fd.querySelectorAll('a[data-cl-hyperlink="true"]')].map(a => a.href);
          const cal = fd.querySelector('.calendar-wrapper, [data-source-Component="PluginCalendar"], [data-source-component="PluginCalendar"]');
          const countdown = fd.querySelector('.countdown, [data-source-component="PluginCountDown"]');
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
            mapFrames,
            mapLinks,
            dirLinks,
            calendarPresent: Boolean(cal && cal.offsetHeight > 0),
            countdownPresent: Boolean(countdown && countdown.offsetHeight > 0),
          };
        })()`);

        assert.equal(audit.toolbarHidden, true, `${tpl.code} toolbarHidden`);
        assert.equal(audit.openingDismissed, true, `${tpl.code} openingDismissed`);
        assert.deepEqual(audit.brokenImgs, [], `${tpl.code} brokenImgs: ${JSON.stringify(audit.brokenImgs)}`);
        assert.deepEqual(audit.unexpectedRestored, [], `${tpl.code} unexpectedRestored: ${JSON.stringify(audit.unexpectedRestored)}`);
        assert.equal(audit.v2FoundCount, audit.v2ExpectedCount, `${tpl.code} v2 count: ${JSON.stringify(audit)}`);
        assert.deepEqual(audit.oldBrokenFound, [], `${tpl.code} oldBroken: ${JSON.stringify(audit.oldBrokenFound)}`);
        assert.deepEqual(audit.residualCinelove, [], `${tpl.code} residualCinelove: ${JSON.stringify(audit.residualCinelove)}`);
        if (tpl.hasMapIframe) {
          for (const expText of tpl.expectedMapTexts) {
            assert.ok(audit.mapFrames.some(s => s.includes(expText)), `${tpl.code} mapFrame includes "${expText}": ${JSON.stringify(audit.mapFrames)}`);
            assert.ok(audit.mapLinks.some(l => l.text.includes(expText) && l.href.includes('query=')), `${tpl.code} mapLink includes "${expText}": ${JSON.stringify(audit.mapLinks)}`);
          }
          if (tpl.forbidDefaultHàNộiSuffixOnCoord) {
            const coordLink = audit.mapLinks.find(l => l.text.includes('20.697378'));
            assert.ok(coordLink && !coordLink.text.includes('48 Lê Văn Lương'), `${tpl.code} coord map clean: ${JSON.stringify(coordLink)}`);
          }
        }
        if (tpl.hasDirectionLink) {
          assert.ok(audit.dirLinks.length >= 1, `${tpl.code} dirLinks: ${JSON.stringify(audit.dirLinks)}`);
        }
        if (tpl.hasCalendar) assert.equal(audit.calendarPresent, true, `${tpl.code} calendar`);
        if (tpl.hasCountdown) assert.equal(audit.countdownPresent, true, `${tpl.code} countdown`);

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
      if (tpl.expectedCardThumb) assert.ok(cardThumb.includes(tpl.expectedCardThumb), `${tpl.code} cardThumb: ${cardThumb}`);
      await evalJs(`document.querySelector('[data-template-id="${tpl.id}"]').scrollIntoView({block:'center'}); document.querySelector('[data-template-id="${tpl.id}"]').click()`);
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      await pause(280);
      await evalJs(`window.dfd = document.querySelector('[data-detail-preview] iframe').contentDocument; window.track = dfd.querySelector('audio'); true`);
      const openPt = await evalJs(`(() => { const r=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...openPt });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...openPt });
      await wait(`dfd.querySelector('[data-autoscroll-root]').scrollTop > 15`);
      await pause(1100);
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
      if (['CL-052', 'CL-110', 'CL-057', 'CL-007'].includes(tpl.code)) {
        await shot(`batch28-${tpl.slug}-detail-1280`);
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
    fs.writeFileSync(path.join(OUT, 'batch28-verification.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('BATCH 28 VERIFICATION PASSED:', results.length, 'checks');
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
