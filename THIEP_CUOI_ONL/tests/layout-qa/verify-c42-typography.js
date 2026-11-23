const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');

const baseUrl = process.env.BASE_URL || 'http://localhost:5173';
const runLabel = process.env.C42_RUN_LABEL || 'development';
const evidenceDir = path.resolve(__dirname, '../../../specs/003-animation-typography-editor/evidence/c42');
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const imageOverrides = JSON.parse(fs.readFileSync(path.resolve(__dirname,
  '../../frontend/src/features/invitation/cleanedTemplateAssets.json'), 'utf8'));
const envelopeSource = '/legacy/cinelove/images/c4d45265-947c-414c-b53f-f291586faeea-envelope.jpg';
const expectedEnvelope = imageOverrides[envelopeSource]?.url || envelopeSource;

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let sequence = 0;
  const pending = new Map();
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(JSON.stringify(message.error)));
    else request.resolve(message.result);
  };
  await new Promise((resolve) => { ws.onopen = resolve; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject });
    ws.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async (expression, returnByValue = true) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return returnByValue ? result.result.value : result.result;
  };
  const navigate = async (route) => {
    await send('Page.bringToFront');
    await send('Page.navigate', { url: `${baseUrl}${route}` });
    for (let attempt = 0; attempt < 70; attempt++) {
      await pause(150);
      if (await evaluate(`Boolean(document.querySelector('iframe')?.contentDocument?.querySelector('[data-cl-animation-bound]'))`)) return;
    }
    throw new Error(`C42 did not initialize at ${route}`);
  };
  const results = [];
  try {
    await send('Page.enable');
    await send('DOM.enable');
    await send('CSS.enable');
    fs.mkdirSync(evidenceDir, { recursive: true });
    for (const width of [360, 390, 430, 768, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 980, deviceScaleFactor: 1, mobile: width < 500 });
      await navigate('/preview/thiep-cuoi-42');
      await evaluate(`document.querySelector('iframe').contentDocument.fonts.ready.then(() => true)`);
      await pause(2200);
      const fonts = await evaluate(`(() => {
        const doc = document.querySelector('iframe').contentDocument;
        return [...doc.fonts].map(face => ({family: face.family, status: face.status}));
      })()`);
      assert.ok(fonts.some((face) => face.family.replace(/['"]/g, '') === 'Carlytte' && face.status === 'loaded'), JSON.stringify(fonts));
      const nativeMotion = await evaluate(`!/@keyframes\\s+(?:heartFloat|mrotate|blessingRise)\\b/.test(document.querySelector('iframe').contentDocument
        .getElementById('cinelove-continuous-keyframes').textContent)`);
      assert.ok(nativeMotion, 'The template must retain its original heart and audio keyframes');
      const controls = await evaluate(`(() => {
        const iframe = document.querySelector('iframe');
        return { contentBottom: iframe.getBoundingClientRect().bottom,
          controlsTop: iframe.nextElementSibling.getBoundingClientRect().top };
      })()`);
      assert.ok(controls.controlsTop >= controls.contentBottom - 1, JSON.stringify(controls));
      const names = await evaluate(`(() => {
        const doc = document.querySelector('iframe').contentDocument;
        return ['gGIGEA6OsO', 'qwGJp4zhBD'].map(id => {
          const box = doc.querySelector('[data-node-id="' + id + '"].text-box-component');
          const text = box.querySelector('[contenteditable], [disabled]');
          const style = doc.defaultView.getComputedStyle(text);
          const range = doc.createRange(); range.selectNodeContents(text);
          return { text: text.textContent, font: style.fontFamily, size: style.fontSize, lines: range.getClientRects().length };
        });
      })()`);
      for (const name of names) {
        assert.equal(name.size, '39px', JSON.stringify(name));
        assert.equal(name.lines, 1, JSON.stringify(name));
        assert.match(name.font, /BucThu/);
      }
      for (let attempt = 0; attempt < 40; attempt++) {
        const settled = await evaluate(`(() => {
          const doc = document.querySelector('iframe').contentDocument;
          const component = doc.querySelector('.animated-envelope-component');
          const image = component.querySelector('.letter img');
          return Boolean(image?.complete && image.naturalWidth &&
            doc.defaultView.getComputedStyle(component.querySelector('[data-transition-key]')).opacity === '1');
        })()`);
        if (settled) break;
        await pause(100);
      }
      // Ordinary C42 previews now require a user opening action before reading.
      await evaluate(`document.querySelector('iframe').contentDocument.querySelector('.envelope-container').click()`);
      const envelope = await evaluate(`(() => {
        const doc = document.querySelector('iframe').contentDocument;
        const component = doc.querySelector('.animated-envelope-component');
        const photo = component.querySelector('.letter img');
        const pocket = component.querySelector('.pocket');
        return { image: photo?.src, loaded: Boolean(photo?.complete && photo.naturalWidth),
          pocket: doc.defaultView.getComputedStyle(pocket).borderBottomColor,
          opacity: doc.defaultView.getComputedStyle(component.querySelector('[data-transition-key]')).opacity,
          open: component.querySelector('.envelope-container').classList.contains('open') };
      })()`);
      assert.ok(envelope.loaded, JSON.stringify(envelope));
      assert.equal(new URL(envelope.image).pathname, expectedEnvelope, JSON.stringify(envelope));
      assert.equal(envelope.pocket, 'rgb(168, 70, 68)');
      assert.equal(envelope.opacity, '1');
      assert.equal(envelope.open, true);
      if (width === 390 || width === 1280) {
        const intro = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(evidenceDir, `${runLabel}-intro-${width}.png`), Buffer.from(intro.data, 'base64'));
      }

      await evaluate(`(async () => {
        const doc = document.querySelector('iframe').contentDocument;
        const canvas = doc.getElementById('root-page-container');
        const box = doc.querySelector('[data-node-id="L3AaCrZvGc"].text-box-component');
        canvas.parentElement.scrollTop = box.offsetTop * Number(canvas.style.zoom || 1) - 350;
        await new Promise(resolve => setTimeout(resolve, 2200));
      })()`);
      const captions = await evaluate(`(() => {
        const doc = document.querySelector('iframe').contentDocument;
        const root = doc.getElementById('root-page-container');
        return ['uiLSuZJDYq', 'L3AaCrZvGc'].map(id => {
          const box = doc.querySelector('[data-node-id="' + id + '"].text-box-component');
          const text = box.querySelector('[contenteditable], [disabled]');
          const style = doc.defaultView.getComputedStyle(text);
          const range = doc.createRange();
          range.selectNodeContents(text);
          const rects = [...range.getClientRects()];
          const ink = range.getBoundingClientRect();
          const canvas = root.getBoundingClientRect();
          const iframe = document.querySelector('iframe');
          const frame = iframe.getBoundingClientRect();
          const midpointX = frame.left + (ink.left + ink.right) / 2;
          const midpointY = frame.top + (ink.top + ink.bottom) / 2;
          return { id, text: text.textContent, fontFamily: style.fontFamily, fontSize: style.fontSize,
            fontWeight: style.fontWeight, letterSpacing: style.letterSpacing, lines: rects.length,
            transform: box.style.transform, left: ink.left - canvas.left, right: ink.right - canvas.left,
            canvasWidth: canvas.width, scrollWidth: text.scrollWidth, clientWidth: text.clientWidth,
            top: ink.top, bottom: ink.bottom, scrollTop: root.parentElement.scrollTop,
            frameLeft: frame.left, frameRight: frame.right, viewportWidth: window.innerWidth,
            obscured: document.elementFromPoint(midpointX, midpointY) !== iframe,
            opacity: doc.defaultView.getComputedStyle(box.querySelector('[data-transition-key]')).opacity };
        });
      })()`);
      for (const caption of captions) {
        assert.equal(caption.lines, 1, JSON.stringify(caption));
        assert.equal(caption.fontSize, '44px', JSON.stringify(caption));
        assert.equal(caption.letterSpacing, '6px');
        assert.match(caption.transform, /rotate\(90deg\)/);
        assert.ok(caption.left >= -1 && caption.right <= caption.canvasWidth + 1, JSON.stringify(caption));
        assert.ok(caption.scrollWidth <= caption.clientWidth + 1, JSON.stringify(caption));
        assert.ok(caption.frameLeft >= -1 && caption.frameRight <= caption.viewportWidth + 1, JSON.stringify(caption));
        assert.equal(caption.obscured, false, JSON.stringify(caption));
        assert.equal(caption.opacity, '1', JSON.stringify(caption));
      }
      // Verify the actual font selected by Chrome, rather than the CSS family string.
      const element = await evaluate(`document.querySelector('iframe').contentDocument.querySelector('[data-node-id="L3AaCrZvGc"].text-box-component [contenteditable]')`, false);
      await send('DOM.getDocument', { depth: -1, pierce: true });
      const { nodeId } = await send('DOM.requestNode', { objectId: element.objectId });
      const platform = await send('CSS.getPlatformFontsForNode', { nodeId });
      assert.ok(platform.fonts.some((font) => font.isCustomFont && /Carlytte/i.test(font.familyName)), JSON.stringify(platform));
      results.push({ width, captions, platformFonts: platform.fonts, fonts });
      if (width === 1280 || width === 390) {
        const screenshot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(evidenceDir, `${runLabel}-gallery-${width}.png`), Buffer.from(screenshot.data, 'base64'));
      }
      console.log('C42 captions passed', width, JSON.stringify(captions));
    }
    fs.writeFileSync(path.join(evidenceDir, `${runLabel}-typography-results.json`), JSON.stringify(results, null, 2));
    console.log('C42 loaded-font and caption regression checks passed');
  } finally {
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
