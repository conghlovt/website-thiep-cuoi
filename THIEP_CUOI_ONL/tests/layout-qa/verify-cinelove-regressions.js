const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');

const baseUrl = process.env.BASE_URL || 'http://localhost:5173';
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let sequence = 0;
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
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const navigate = async (route) => {
    await send('Page.navigate', { url: `${baseUrl}${route}` });
    for (let attempt = 0; attempt < 60; attempt++) {
      await pause(150);
      if (await evaluate(`Boolean(document.querySelector('iframe')?.contentDocument?.querySelector('[data-cl-animation-bound]'))`)) return;
    }
    const diagnostic = await evaluate(`(() => {
      const doc = document.querySelector('iframe')?.contentDocument;
      return { body: document.body.innerText.slice(0,300), frame: doc?.body?.innerText.slice(0,300),
        source: Boolean(doc?.getElementById('cinelove-source-template')), nodes: doc?.querySelectorAll('[data-node-id]').length };
    })()`);
    throw new Error(`Template failed to initialize at ${route}: ${JSON.stringify(diagnostic)}`);
  };
  const geometry = () => evaluate(`(() => {
    const doc = document.querySelector('iframe').contentDocument;
    const root = doc.getElementById('root-page-container');
    const scroll = root.parentElement;
    const rect = root.getBoundingClientRect();
    return { rootHeight: rect.height, scrollHeight: scroll.scrollHeight, viewportHeight: scroll.clientHeight,
      width: rect.width, viewportWidth: scroll.clientWidth, zoom: root.style.zoom,
      hidden: doc.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)').length,
      animated: doc.querySelectorAll('[data-cl-animation-bound]:not([data-cl-anim-type="none"])').length,
      bound: doc.querySelectorAll('[data-cl-animation-bound]').length };
  })()`);

  try {
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await navigate('/preview/thiep-cuoi-42');

    // Verify the runtime parser against every source key and catalog entry.
    const catalog = await evaluate(`(async () => {
      const registry = await import('/src/features/invitation/animations/animationRegistry.ts');
      const slugs = registry.getAllConfiguredTemplateIds();
      let keys = 0;
      const failures = [];
      for (const slug of slugs) {
        const html = await (await fetch('/legacy/cinelove/cinelove.me/template/' + slug + '/preview.html')).text();
        const source = new DOMParser().parseFromString(html, 'text/html');
        const config = registry.getTemplateAnimationConfig(slug);
        for (const node of source.querySelectorAll('[data-transition-key]')) {
          keys++;
          const key = node.getAttribute('data-transition-key');
          const parsed = registry.parseTransitionKey(key);
          const id = node.getAttribute('data-node-id') || node.parentElement.getAttribute('data-node-id');
          if (!parsed || parsed.targetNodeId !== id || !config.elements[id]) failures.push({slug, key, id, parsed});
        }
      }
      return { templates: slugs.length, keys, failures: failures.slice(0, 10) };
    })()`);
    assert.equal(catalog.templates, 188);
    assert.deepEqual(catalog.failures, []);
    console.log('catalog', JSON.stringify(catalog));

    for (const [width, height, slug] of [
      [375, 812, '38'], [390, 844, '42'], [414, 896, '61'],
      [768, 1024, '81'], [1280, 900, '100'], [1280, 900, '42'],
    ]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
      await navigate(`/preview/thiep-cuoi-${slug}`);
      await pause(1000);
      const result = await geometry();
      assert.ok(Math.abs(result.scrollHeight - Math.max(result.rootHeight, result.viewportHeight)) <= 2, JSON.stringify(result));
      assert.ok(result.width <= result.viewportWidth + 1, JSON.stringify(result));
      assert.ok(result.hidden > 0 || result.animated === 0, 'Enabled off-screen animations should remain pending');
      console.log('geometry', JSON.stringify({ slug, width, ...result }));
    }

    // Wait past both old timers, then use the actual Play button and auto-scroll loop.
    await pause(4500);
    const before = await evaluate(`(() => {
      const doc = document.querySelector('iframe').contentDocument;
      const scroll = doc.getElementById('root-page-container').parentElement;
      const node = [...doc.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)')]
        .find(n => n.getBoundingClientRect().top > scroll.clientHeight * 1.4 && n.getBoundingClientRect().top < scroll.clientHeight * 2.5);
      if (!node) throw new Error('No off-screen probe');
      window.regressionProbe = node;
      const top = node.getBoundingClientRect().top;
      scroll.scrollTop = Math.max(0, top - scroll.clientHeight * 0.8);
      return { hidden: doc.defaultView.getComputedStyle(node).opacity, key: node.getAttribute('data-transition-key') };
    })()`);
    assert.equal(before.hidden, '0');
    await evaluate(`(() => {
      const play = [...document.querySelectorAll('button')].find(b => /Tiếp tục|Tự động cuộn/.test(b.textContent));
      if (!play) throw new Error('No Play button');
      play.click();
    })()`);
    // Accelerate the same requestAnimationFrame loop to keep the regression run short.
    await evaluate(`import(performance.getEntriesByType('resource').filter(r => r.name.includes('/src/features/invitation/templateDomSync.ts')).at(-1)?.name || '/src/features/invitation/templateDomSync.ts').then(m => m.setMotionDemoSpeed(600))`);
    const animated = await evaluate(`new Promise(resolve => {
      const probe = window.regressionProbe;
      const doc = probe.ownerDocument;
      const scroll = doc.getElementById('root-page-container').parentElement;
      const start = scroll.scrollTop;
      const timer = setInterval(() => {
        const opacity = Number(doc.defaultView.getComputedStyle(probe).opacity);
        if (opacity > 0 && opacity < 1) {
          clearInterval(timer);
          resolve({ opacity, advanced: scroll.scrollTop - start, transition: probe.style.transition });
        }
      }, 16);
      setTimeout(() => { clearInterval(timer); resolve({ failed: true, start, end: scroll.scrollTop, opacity: doc.defaultView.getComputedStyle(probe).opacity }); }, 15000);
    })`);
    assert.ok(!animated.failed && animated.advanced > 0, JSON.stringify(animated));
    console.log('auto-scroll-transition', JSON.stringify(animated));

    const lettering = await evaluate(`(async () => {
      const helpers = await import(performance.getEntriesByType('resource').filter(r => r.name.includes('/src/features/invitation/templateDomSync.ts')).at(-1)?.name || '/src/features/invitation/templateDomSync.ts');
      const doc = document.querySelector('iframe').contentDocument;
      helpers.stopMotionDemo(doc);
      const root = doc.getElementById('root-page-container');
      const box = [...doc.querySelectorAll('.text-box-component')].find(n => n.textContent.includes('Nice to meet you'));
      root.parentElement.scrollTop += box.getBoundingClientRect().top - 150;
      helpers.checkTemplateScrollReveals(doc);
      await new Promise(r => setTimeout(r, 2000));
      const rect = box.getBoundingClientRect();
      const canvas = root.getBoundingClientRect();
      return { transform: box.style.transform, left: rect.left, right: rect.right, canvasRight: canvas.right,
        opacity: doc.defaultView.getComputedStyle(box.querySelector('[data-transition-key]')).opacity };
    })()`);
    assert.match(lettering.transform, /rotate\(90deg\)/);
    assert.ok(lettering.right <= lettering.canvasRight + 1 && lettering.left >= -1, JSON.stringify(lettering));
    assert.equal(lettering.opacity, '1');
    console.log('rotated-lettering', JSON.stringify(lettering));
    const screenshot = await send('Page.captureScreenshot', { format: 'png' });
    const artifactDir = path.resolve(__dirname, '../artifacts');
    fs.mkdirSync(artifactDir, { recursive: true });
    fs.writeFileSync(path.join(artifactDir, 'cinelove-c42-regression-fixed.png'), Buffer.from(screenshot.data, 'base64'));

    await evaluate(`(() => {
      window.previousTemplateDocument = document.querySelector('iframe').contentDocument;
      [...document.querySelectorAll('button')].find(b => b.textContent.includes('Phát lại')).click();
    })()`);
    await pause(1200);
    const replay = await evaluate(`(() => {
      const doc = document.querySelector('iframe').contentDocument;
      return { replaced: doc !== window.previousTemplateDocument,
        pending: doc.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)').length,
        scrollTop: doc.getElementById('root-page-container').parentElement.scrollTop };
    })()`);
    assert.ok(replay.replaced && replay.pending > 0 && replay.scrollTop === 0, JSON.stringify(replay));
    console.log('replay', JSON.stringify(replay));

    // Reinitialization, edit/preview transitions, reduced motion, and missing observer.
    const lifecycle = await evaluate(`(async () => {
      const engine = await import(performance.getEntriesByType('resource').filter(r => r.name.includes('/src/features/invitation/animations/animationEngine.ts')).at(-1)?.name || '/src/features/invitation/animations/animationEngine.ts');
      const doc = document.querySelector('iframe').contentDocument;
      const a = engine.applyPerTemplateAnimations(doc, 'thiep-cuoi-42');
      const b = engine.applyPerTemplateAnimations(doc, 'thiep-cuoi-42');
      const idempotent = a === b;
      const editCleanup = engine.applyPerTemplateAnimations(doc, 'thiep-cuoi-42', true);
      const editHidden = [...doc.querySelectorAll('[data-cl-animation-bound]')].filter(n => doc.defaultView.getComputedStyle(n).opacity !== '1').length;
      const editedNode = doc.querySelector('[data-cl-animation-bound]');
      const originalWidth = editedNode.style.width;
      editedNode.style.width = '97%';
      editCleanup();
      const editRetained = editedNode.style.width === '97%';
      editedNode.style.width = originalWidth;
      const cleaned = doc.querySelectorAll('[data-cl-animation-bound]').length === 0;
      const originalObserver = doc.defaultView.IntersectionObserver;
      doc.defaultView.IntersectionObserver = undefined;
      doc.getElementById('root-page-container').parentElement.scrollTop = 0;
      engine.applyPerTemplateAnimations(doc, 'thiep-cuoi-42');
      doc.defaultView.IntersectionObserver = originalObserver;
      await new Promise(r => requestAnimationFrame(r));
      return { idempotent, editHidden, editRetained, cleaned, pending: doc.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)').length };
    })()`);
    assert.deepEqual({ idempotent: lifecycle.idempotent, editHidden: lifecycle.editHidden, cleaned: lifecycle.cleaned }, { idempotent: true, editHidden: 0, cleaned: true });
    assert.ok(lifecycle.pending > 0);
    assert.ok(lifecycle.editRetained, 'Cleanup must preserve edits made while animations were active');
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await pause(100);
    assert.equal(await evaluate(`document.querySelector('iframe').contentDocument.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)').length`), 0);
    await send('Emulation.setEmulatedMedia', { features: [] });
    console.log('lifecycle', JSON.stringify(lifecycle));

    await navigate('/editor-template/cl-thiep-cuoi-42');
    await pause(500);
    const editor = await evaluate(`(() => {
      const doc = document.querySelector('iframe').contentDocument;
      const box = [...doc.querySelectorAll('.text-box-component')].find(n => n.textContent.includes('Nice to meet you'));
      return { rotated: box.style.transform, nodes: doc.querySelectorAll('[data-cl-animation-bound]').length };
    })()`);
    assert.match(editor.rotated, /rotate\(90deg\)/);
    assert.ok(editor.nodes > 0);
    console.log('editor', JSON.stringify(editor));

    await evaluate(`(() => {
      const button = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Xem trước');
      if (!button) throw new Error('No editor preview button');
      button.click();
    })()`);
    await pause(1800);
    const preview = await evaluate(`(() => {
      const frames = [...document.querySelectorAll('iframe')];
      const doc = frames.at(-1).contentDocument;
      const box = [...doc.querySelectorAll('.text-box-component')].find(n => n.textContent.includes('Nice to meet you'));
      return { frames: frames.length, rotated: box?.style.transform,
        pending: doc.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)').length };
    })()`);
    assert.ok(preview.frames >= 2 && preview.pending > 0, JSON.stringify(preview));
    assert.match(preview.rotated, /rotate\(90deg\)/);
    console.log('editor-preview', JSON.stringify(preview));

    // Exercise the guest route using a local fixture in the isolated QA profile.
    const originalPages = await evaluate(`localStorage.getItem('cinelove_pages_v1')`);
    try {
      await evaluate(`(() => {
        const pages = JSON.parse(localStorage.getItem('cinelove_pages_v1') || '[]');
        const source = pages.find(p => p.sourceTemplateId === 'cl-thiep-cuoi-42');
        if (!source) throw new Error('No editor draft fixture');
        const settings = { ...source.settings, customSlug: 'cinelove-regression-fixture', status: 'published', openingEffect: 'direct' };
        const fixture = { ...source, pageId: 'cinelove-regression-fixture', settings, publishedSettings: settings,
          publishedRevision: 1, publishedDesignState: source.designState };
        localStorage.setItem('cinelove_pages_v1', JSON.stringify([fixture, ...pages]));
      })()`);
      await navigate('/thiep/cinelove-regression-fixture?open=true');
      await pause(1500);
      const guest = await geometry();
      assert.ok(guest.bound > 0 && guest.hidden > 0, JSON.stringify(guest));
      assert.ok(Math.abs(guest.scrollHeight - Math.max(guest.rootHeight, guest.viewportHeight)) <= 2, JSON.stringify(guest));
      console.log('guest-view-local-fixture', JSON.stringify(guest));
    } finally {
      await evaluate(`localStorage.setItem('cinelove_pages_v1', ${JSON.stringify(originalPages)})`);
    }
    console.log('CineLove regression checks passed');
  } finally {
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
