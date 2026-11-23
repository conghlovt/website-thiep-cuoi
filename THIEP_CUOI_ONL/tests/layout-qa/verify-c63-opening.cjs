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
    throw new Error(`Template failed to initialize at ${route}`);
  };
  const geometry = () => evaluate(`(() => {
    const doc = document.querySelector('iframe').contentDocument;
    const root = doc.getElementById('root-page-container');
    const scroll = root.parentElement;
    const rect = root.getBoundingClientRect();
    return { rootHeight: rect.height, scrollHeight: scroll.scrollHeight, viewportHeight: scroll.clientHeight,
      width: rect.width, viewportWidth: scroll.clientWidth, zoom: root.style.zoom,
      hidden: doc.querySelectorAll('[data-cl-animation-bound]:not(.is-revealed)').length,
      bound: doc.querySelectorAll('[data-cl-animation-bound]').length };
  })()`);

  try {
    await send('Page.enable');
    await send('Page.navigate',{url:baseUrl+'/preview/thiep-cuoi-63'});
    await pause(10000);
    const result = await evaluate(`(async () => {
      const helper = await import('/src/features/invitation/templateDomSync.ts');
      const runtime = await import('/src/features/invitation/sourceTemplateRuntime.ts');
      const doc = document.querySelector('iframe').contentDocument;
      const cover = doc.querySelector('.slr-root');
      const hidden = () => doc.defaultView.getComputedStyle(cover).display === 'none';
      const duration = runtime.getSourceTemplate(doc)?.metadata.openingEffect?.duration ?? .9;
      const settle = () => new Promise(resolve => setTimeout(resolve, duration * 1000 + 150));
      doc.querySelector('.slr-ui-open-button').click();
      await settle();
      const sourceButtonOpens = hidden();
      helper.restoreEnvelope(doc);
      const replayShowsCover = !hidden();
      const cleanup = helper.bindOpeningAndAutoScroll(doc, () => helper.triggerOpenEnvelope(doc));
      doc.querySelector('.slr-ui-open-button').click();
      await settle();
      const buttonOpens = hidden();
      cleanup();
      const root = helper.getTemplateScrollRoot(doc);
      root.style.setProperty('scroll-behavior', 'auto', 'important');
      root.scrollTop = 1200;
      await new Promise(resolve => setTimeout(resolve, 300));
      return { sourceButtonOpens, replayShowsCover, buttonOpens, scrollTop: root.scrollTop,
        nodes: doc.querySelectorAll('[data-node-id]').length };
    })()`);
    console.log(result);
    require('node:assert/strict').ok(result.sourceButtonOpens && result.replayShowsCover
      && result.buttonOpens && result.scrollTop > 0 && result.nodes > 100);
  } finally {await send('Page.close');ws.close();stopChrome();}
}
main().catch(e=>{console.error(e);stopChrome();process.exitCode=1});
