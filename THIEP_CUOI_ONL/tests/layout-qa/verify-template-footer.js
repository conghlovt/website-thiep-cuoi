const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const pause = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let sequence = 0; const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data), request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(message.error) : request.resolve(message.result); }
  };
  await new Promise(r => { ws.onopen = r; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject }); ws.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const evidence = path.resolve(__dirname, '../../../specs/005-template-footer-clean-images');
  const results = [];
  for (const width of [390, 768, 1280]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${process.env.BASE_URL || 'http://127.0.0.1:5173'}/preview/thiep-cuoi-42` });
    for (let i = 0; i < 60; i++) {
      if (await evaluate(`Boolean(document.querySelector('iframe')?.contentDocument?.querySelector('[data-cl-animation-bound]'))`)) break;
      await pause(250);
    }
    const initial = await evaluate(`(async () => {
      const helper = await import('/src/features/invitation/templateDomSync.ts');
      const animation = await import('/src/features/invitation/animations/animationEngine.ts');
      const doc = document.querySelector('iframe').contentDocument;
      await doc.fonts.ready;
      helper.stopMotionDemo(doc);
      const root = doc.querySelector('[data-autoscroll-root]');
      root.scrollTop = 0;
      animation.applyPerTemplateAnimations(doc, 'thiep-cuoi-42')();
      animation.applyPerTemplateAnimations(doc, 'thiep-cuoi-42');
      root.scrollTop = root.scrollHeight - root.clientHeight - 9;
      const caption = doc.querySelector('[data-node-id="pZ80uzN0qd"] [data-transition-key]');
      window.footerTest = { stopped: false, progress: [] };
      const initial = { opacity: doc.defaultView.getComputedStyle(caption).opacity, top: caption.getBoundingClientRect().top, height: root.clientHeight };
      helper.startMotionDemo(doc, { speed: 42, autoOpenEnvelope: false, playAudio: false,
        onProgress: value => window.footerTest.progress.push(value), onStop: () => { window.footerTest.stopped = true; } });
      return initial;
    })()`);
    assert.equal(initial.opacity, '0', 'Footer should begin hidden to exercise its final reveal');
    await pause(2400);
    const result = await evaluate(`(() => {
      const doc = document.querySelector('iframe').contentDocument, root = doc.querySelector('[data-autoscroll-root]');
      const caption = doc.querySelector('[data-node-id="pZ80uzN0qd"] [data-transition-key]');
      const rect = caption.getBoundingClientRect(), viewport = root.getBoundingClientRect();
      return { ...window.footerTest, opacity: doc.defaultView.getComputedStyle(caption).opacity, text: caption.textContent.trim(),
        remaining: root.scrollHeight - root.clientHeight - root.scrollTop, visible: rect.top >= viewport.top && rect.bottom <= viewport.bottom + 1 };
    })()`);
    assert.equal(result.stopped, true);
    assert.equal(result.remaining, 0);
    assert.equal(result.opacity, '1');
    assert.equal(result.visible, true);
    assert.equal(result.text, 'Thank you');
    assert.equal(result.progress.at(-1), 100);
    const images = await evaluate(`(async () => {
      const doc = document.querySelector('iframe').contentDocument;
      const urls = new Set([...doc.querySelectorAll('[style]')].flatMap(node =>
        [...node.style.backgroundImage.matchAll(/url\\(["']?(.*?)["']?\\)/g)].map(match => match[1])
      ).filter(url => /\\/legacy\\/cinelove\\/(cleaned|restored|inpainted|recovered)\\//.test(url)));
      const decoded = [];
      for (const url of urls) { const image = new Image(); image.src = url; await image.decode(); decoded.push({ url, width: image.naturalWidth, height: image.naturalHeight }); }
      return decoded;
    })()`);
    assert.ok(images.length >= 9, 'C42 must retain its complete original gallery');
    assert.ok(images.every(image => image.width > 0 && image.height > 0));
    result.galleryImagesDecoded = images.length;
    results.push({ width, initial, result });
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(evidence, `footer-${width}.png`), Buffer.from(shot.data, 'base64'));
    console.log('Automatic footer passed', width, JSON.stringify(result));
  }
  fs.writeFileSync(path.join(evidence, 'footer-results.json'), JSON.stringify(results, null, 2));
  await send('Page.close'); ws.close(); stopChrome();
})().catch(error => { console.error(error); stopChrome(); process.exitCode = 1; });
