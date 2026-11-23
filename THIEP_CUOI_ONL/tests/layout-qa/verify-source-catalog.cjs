const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:5173';
const reports = path.resolve(__dirname, '../../../specs/006-cinelove-source-runtime');
const publicDir = path.resolve(__dirname, '../../frontend/public');
const catalog = JSON.parse(fs.readFileSync(path.join(publicDir, 'legacy/cinelove/config/index.json'), 'utf8'));

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  const legacyCatalogRequests = [];
  let sequence = 0;
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Network.requestWillBeSent' && /animationRegistry|templateAnimationCatalog/.test(message.params.request.url)) {
      legacyCatalogRequests.push(message.params.request.url);
    }
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(JSON.stringify(message.error)));
    else request.resolve(message.result);
  };
  await new Promise(resolve => { socket.onopen = resolve; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject });
    socket.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const results = [];
  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await send('Emulation.setDeviceMetricsOverride', { width: 768, height: 1000, deviceScaleFactor: 1, mobile: false });
    // A JSON endpoint supplies a lightweight same-origin document for the actual
    // prepared-template HTTP endpoints and shared renderer.
    await send('Page.navigate', { url: `${baseUrl}/legacy/cinelove/config/index.json` });
    await new Promise(resolve => setTimeout(resolve, 800));
    await evaluate(`(async () => {
      window.sourceHelpers = await import('/src/features/invitation/templateDomSync.ts');
      window.sourceRuntime = await import('/src/features/invitation/sourceTemplateRuntime.ts');
      window.sourceFonts = await import('/src/features/invitation/fonts/templateFontLoader.ts');
      window.sourceBridge = await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');
      document.body.replaceChildren();
      const frame = document.createElement('iframe'); frame.id = 'source-catalog-frame';
      frame.style.cssText = 'width:500px;height:900px;border:0'; document.body.append(frame);
    })()`);
    const limit = Number(process.env.CATALOG_LIMIT) || catalog.templates.length;
    const start = Number(process.env.CATALOG_START) || 0;
    const resultName = limit === catalog.templates.length && start === 0
      ? 'catalog-browser-results.json' : `catalog-browser-sample-${start}-${limit}.json`;
    const templates = process.env.SOURCE_MEDIA_ONLY ? [] : catalog.templates.slice(start, start + limit);
    for (const entry of templates) {
      const result = await evaluate(`(async () => {
        const frame = document.getElementById('source-catalog-frame');
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Template load timeout')), 15000);
          frame.onload = () => { clearTimeout(timeout); resolve(); };
          frame.src = '/legacy/cinelove/cinelove.me/template/${entry.slug}/preview.html';
        });
        const doc = frame.contentDocument, helper = window.sourceHelpers, runtime = window.sourceRuntime;
        const source = runtime.getSourceTemplate(doc);
        if (!source) return {slug:'${entry.slug}', failures:['source data missing']};
        runtime.applySourceTemplate(doc);
        const failures = [], geometry = [], missingMedia = [];
        let textNodes = 0, motions = 0;
        for (const [id,node] of Object.entries(source.nodes)) {
          if (id === 'ROOT') continue;
          const candidates = [...doc.querySelectorAll('[data-node-id="'+CSS.escape(id)+'"]')];
          let outer = candidates.find(el=>el.style.position==='absolute') || candidates[0];
          if (outer && outer.style.position!=='absolute' && outer.parentElement?.style.position==='absolute') outer=outer.parentElement;
          if (!outer) { if(!node.hidden) failures.push('missing node '+id+' '+node.type.resolvedName); continue; }
          if (typeof node.props.top==='number' && Math.abs(parseFloat(outer.style.top)-node.props.top)>.1) geometry.push(id);
          if (node.type.resolvedName==='TextBox') {
            const text=outer.querySelector('[contenteditable]');
            const expected=doc.createElement('div'); expected.innerHTML=node.props.text||'';
            if (!text || text.textContent.replace(/\\s+/g,' ').trim()!==expected.textContent.replace(/\\s+/g,' ').trim()) failures.push('text '+id);
            textNodes++;
          }
          const motion=node.props.continuousAnimation;
          if(motion && motion.type!=='none') {
            const layer=doc.querySelector('[data-source-continuous="'+CSS.escape(id)+'"]');
            if(!layer || layer.style.animationName!=='animation-'+motion.type) failures.push('continuous '+id);
            motions++;
          }
        }
        helper.cleanTemplateWatermarks(doc);
        await window.sourceFonts.ensureTemplateFonts(doc);
        const fontFailures = [...window.sourceFonts.getTemplateFontFailures(doc)];
        if (geometry.length) failures.push('source geometry '+geometry.join(','));
        const cleanup=helper.setupCineLoveCinematicReveals(doc,false,source.slug);
        const canvas = doc.getElementById('root-page-container');
        if (Math.abs(canvas.offsetWidth - source.canvas.width) > .6) failures.push('source canvas width');
        for(const [id,node] of Object.entries(source.nodes)) {
          if(!node.props.transition) continue;
          const child=doc.querySelector('[data-transition-key][data-node-id="'+CSS.escape(id)+'"]');
          if(!child || node.hidden) continue;
          const effect=node.props.transition.effectEnabled===false?'none':node.props.transition.effectType||'fade-in';
          if(child.getAttribute('data-cl-anim-type')!==effect) failures.push('entrance '+id);
        }
        const cleanupOpening = helper.bindOpeningAndAutoScroll(doc, () => helper.triggerOpenEnvelope(doc));
        helper.restoreEnvelope(doc);
        const trigger = doc.querySelector('.slr-ui-open-button, .ip-skip-btn, .photobooth-opening__cta, .envelope-container, .card-opening-panel, .canvas-sliding-door, .opening-envelope-page, .animated-image-overlay');
        if (trigger) trigger.click();
        else helper.triggerOpenEnvelope(doc);
        const coverOpen=doc.documentElement.dataset.clCoverOpen==='true';
        if(!coverOpen) failures.push('cover failed to open');
        const obstructing = [...doc.querySelectorAll('body [data-cl-cover-open]')]
          .filter(overlay => overlay.dataset.clCoverOpen !== 'true' || overlay.style.pointerEvents !== 'none');
        if (obstructing.length) failures.push('cover retains pointer interception');
        const scroll=helper.getTemplateScrollRoot(doc);
        scroll.style.setProperty('scroll-behavior','auto','important');
        await doc.fonts.ready;
        const maximum=scroll.scrollHeight-scroll.clientHeight;
        for(const ratio of [.25,.5,.75,1]) {scroll.scrollTop=maximum*ratio;helper.checkTemplateScrollReveals(doc);}
        await new Promise(resolve=>setTimeout(resolve,50));
        scroll.scrollTop=scroll.scrollHeight-scroll.clientHeight;
        const remaining=scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop;
        if(maximum>10 && remaining>3) failures.push('scroll did not reach bottom');
        for(const [url,local] of Object.entries(source.media)) {
          if(/\\.(mp3|mp4|webm|woff2?|ttf|otf)([?#]|$)/i.test(local))continue;
          const image=new Image(); image.src=local;
          try {await image.decode();} catch {missingMedia.push(local);}
        }
        const bridge = window.sourceBridge;
        const nodeMeta = bridge.scanCineLoveNodes(doc);
        const editableNode = nodeMeta.find(node => node.type === 'text');
        if (editableNode) {
          const design = {[editableNode.nodeId]: {nodeId:editableNode.nodeId,type:'text',text:'Saved source override',left:24}};
          bridge.applyDesignStateToCanvas(doc,design,undefined,true,nodeMeta);
          const savedPosition = bridge.getNodeElements(doc,editableNode.nodeId).outerEl.style.left;
          runtime.applySourceTemplate(doc);
          const edited = bridge.getNodeElements(doc,editableNode.nodeId);
          if (edited.textEditableEl?.textContent !== 'Saved source override' || edited.outerEl.style.left!==savedPosition) failures.push('saved edit reset by source baseline');
          bridge.applyDesignStateToCanvas(doc,{},undefined,true,nodeMeta);
          if (bridge.getNodeElements(doc,editableNode.nodeId).textEditableEl?.textContent === 'Saved source override') failures.push('undo did not restore source');
        }
        cleanupOpening();
        cleanup();
        return {slug:source.slug,nodes:Object.keys(source.nodes).length,textNodes,motions,coverOpen,
          scrollHeight:scroll.scrollHeight,remaining,maximum,geometryDifferences:geometry,fontFailures,
          failedMedia:[...new Set(missingMedia)],failures};
      })()`);
      results.push(result);
      fs.writeFileSync(path.join(reports, resultName), JSON.stringify(results, null, 2));
      console.log(`${results.length}/${Math.min(limit, catalog.templates.length - start)} ${entry.slug}`, JSON.stringify({failures:result.failures,media:result.failedMedia?.length}));
    }
    assert.ok(results.every(result => result.failures.length === 0 && result.failedMedia.length === 0), 'Catalog has source/runtime or local-media failures');
    assert.equal(legacyCatalogRequests.length, 0, 'Normalized templates should not request the legacy animation catalog');
    const playableMedia = new Set();
    for (const entry of catalog.templates) {
      const template = JSON.parse(fs.readFileSync(path.join(publicDir, entry.url), 'utf8'));
      Object.values(template.media).filter(url => /\.(?:mp3|mp4|webm)(?:[?#]|$)/i.test(url))
        .forEach(url => playableMedia.add(url));
    }
    const mediaResults = await evaluate(`(async () => {
      const urls = ${JSON.stringify([...playableMedia])};
      const output = [];
      let next = 0;
      async function worker() {
        while (next < urls.length) {
          const url = urls[next++];
          const result = await new Promise(resolve => {
            const media = document.createElement(/\\.mp3$/i.test(url) ? 'audio' : 'video');
            const finish = error => {
              clearTimeout(timeout);
              const duration = media.duration;
              media.onloadedmetadata = null; media.onerror = null;
              media.removeAttribute('src'); media.load();
              resolve({url, duration: Number.isFinite(duration) ? duration : null, error});
            };
            const timeout = setTimeout(() => finish('metadata timeout'), 8000);
            media.onloadedmetadata = () => finish(null);
            media.onerror = () => finish('media decode failed');
            media.preload = 'metadata'; media.muted = true; media.src = url; media.load();
          });
          output.push(result);
        }
      }
      await Promise.all([worker(), worker(), worker()]);
      return output;
    })()`);
    fs.writeFileSync(path.join(reports, 'playable-media-results.json'), JSON.stringify(mediaResults, null, 2));
    assert.ok(mediaResults.every(result => !result.error && result.duration > 0), 'Audio/video media failed metadata decoding');
    console.log('Audio/video metadata checks passed', mediaResults.length);
    const legacy = await evaluate(`(async () => {
      const frame = document.getElementById('source-catalog-frame');
      const url = '/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html';
      const html = (await (await fetch(url)).text())
        .replace(/<script type="application\\/json" id="cinelove-source-template">[\\s\\S]*?<\\/script>/, '')
        .replace('<head>', '<head><base href="'+location.origin+url+'">');
      await new Promise(resolve => { frame.onload = resolve; frame.srcdoc = html; });
      const doc = frame.contentDocument, helper = window.sourceHelpers;
      helper.cleanTemplateWatermarks(doc);
      const canceled = helper.setupCineLoveCinematicReveals(doc,false,'thiep-cuoi-42');
      canceled();
      await new Promise(resolve => setTimeout(resolve,120));
      const cancelClean = doc.querySelectorAll('[data-cl-animation-bound]').length === 0;
      const cleanup = helper.setupCineLoveCinematicReveals(doc,false,'thiep-cuoi-42');
      for(let attempt=0; attempt<60; attempt++) {
        if(doc.querySelector('[data-cl-animation-bound]')) break;
        await new Promise(resolve => setTimeout(resolve,50));
      }
      const initializedNodes = doc.querySelectorAll('[data-cl-animation-bound]').length;
      cleanup();
      return {cancelClean, initializedNodes, cleaned:doc.querySelectorAll('[data-cl-animation-bound]').length === 0};
    })()`);
    assert.ok(legacy.cancelClean && legacy.initializedNodes > 100 && legacy.cleaned, 'Legacy async initialization and cleanup failed');
    fs.writeFileSync(path.join(reports, 'legacy-fallback-results.json'), JSON.stringify({
      normalizedTemplatesRequestLegacyCatalog: false, ...legacy,
      normalizedTemplatesObserved: results.length,
    }, null, 2));
    console.log('Legacy initialization/cancellation checks passed', legacy);
    await send('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-motion', value:'reduce'}] });
    const reducedMotion = await evaluate(`(async () => {
      const frame = document.getElementById('source-catalog-frame');
      frame.removeAttribute('srcdoc');
      await new Promise(resolve => {
        frame.onload = resolve;
        frame.src = '/legacy/cinelove/cinelove.me/template/mau-den-trang/preview.html';
      });
      const doc = frame.contentDocument, helper = window.sourceHelpers;
      helper.cleanTemplateWatermarks(doc);
      const cleanup = helper.setupCineLoveCinematicReveals(doc,false,'mau-den-trang');
      const layers = [...doc.querySelectorAll('[data-source-continuous]')];
      const respected = layers.every(layer => doc.defaultView.getComputedStyle(layer).animationName === 'none');
      cleanup();
      return {layers:layers.length, respected};
    })()`);
    assert.ok(reducedMotion.layers > 0 && reducedMotion.respected, 'Reduced motion must stop continuous source animations');
    fs.writeFileSync(path.join(reports, 'reduced-motion-results.json'), JSON.stringify(reducedMotion, null, 2));
    await send('Emulation.setEmulatedMedia', { features: [] });
    console.log('Reduced-motion checks passed', reducedMotion);
  } finally {
    await send('Page.close');
    socket.close();
    stopChrome();
  }
}
main().catch(error => { console.error(error); stopChrome(); process.exitCode = 1; });
