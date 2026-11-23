const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:5174';
const production = process.env.COLLECTION_PRODUCTION === '1';
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../frontend/src/services/fullTemplateCatalog.json'), 'utf8'));
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  let sequence = 0, loaded; const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data), request = pending.get(message.id);
    if (message.method === 'Page.loadEventFired') loaded?.();
    if (!request) return;
    pending.delete(message.id);
    message.error ? request.reject(message.error) : request.resolve(message.result);
  };
  await new Promise(resolve => { socket.onopen = resolve; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject }); socket.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async expression => {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await evaluate(expression)) return;
      await pause(100);
    }
    throw Error('Timeout: ' + expression);
  };
  const load = async (method, params = {}) => {
    let timer;
    const completed = new Promise((resolve, reject) => {
      loaded = resolve;
      timer = setTimeout(() => reject(Error('Page load timed out')), 15000);
    });
    try { await send(method, params); await completed; }
    finally { clearTimeout(timer); loaded = undefined; }
  };
  const navigate = async route => {
    await load('Page.navigate', { url: baseUrl + route });
    await waitFor(`document.querySelector('h1') !== null`);
  };
  const sourceReady = source => waitFor(`document.querySelector('[data-template-source="${source}"]') !== null`);
  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await navigate('/mau-thiep');
    await waitFor(`document.querySelectorAll('[data-template-collection]').length === 2`);
    assert.equal(await evaluate(`document.querySelectorAll('[data-template-id]').length`), 0);
    const choices = await evaluate(`[...document.querySelectorAll('[data-template-collection]')].map(link=>({source:link.dataset.templateCollection,text:link.textContent,href:link.getAttribute('href')}))`);
    assert.ok(choices.find(choice => choice.source === 'CINELOVE').text.includes('188'));
    assert.ok(choices.find(choice => choice.source === 'CHUNGDOI').text.includes('89'));
    await evaluate(`document.querySelector('[data-template-collection="CINELOVE"]').click()`);
    await sourceReady('CINELOVE');
    await evaluate(`document.querySelector('nav[aria-label="Bộ thiệp"] a[href$="/chungdoi"]').click()`);
    await sourceReady('CHUNGDOI');
    await evaluate('history.back()'); await sourceReady('CINELOVE');
    await evaluate('history.forward()'); await sourceReady('CHUNGDOI');

    const results = [];
    for (const [slug, source, count] of [['cinelove', 'CINELOVE', 188], ['chungdoi', 'CHUNGDOI', 89]]) {
      await navigate('/mau-thiep/' + slug); await sourceReady(source);
      await load('Page.reload'); await sourceReady(source);
      for (let page = 0; page < 10; page++) {
        const clicked = await evaluate(`(() => {const button=[...document.querySelectorAll('button')].find(button=>button.textContent.trim().startsWith('Xem thêm mẫu'));if(!button)return false;button.click();return true})()`);
        if (!clicked) break;
        await pause(100);
      }
      const cards = await evaluate(`[...document.querySelectorAll('[data-template-id]')].map(card=>({id:card.dataset.templateId,source:card.dataset.templateSource}))`);
      assert.equal(cards.length, count);
      assert.ok(cards.every(card => card.source === source));
      assert.deepEqual(cards.map(card => card.id).sort(), catalog.filter(item => item.source === source).map(item => item.id).sort());
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.trim()==='Hiện đại').click()`);
      await evaluate(`document.querySelector('button[aria-label="Mở ô tìm kiếm"]').click()`);
      await pause(100);
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.trim()==='Đặt lại').click()`);
      await sourceReady(source);
      assert.equal(await evaluate(`document.querySelectorAll('[data-template-id]').length`), 24);
      assert.ok(await evaluate(`[...document.querySelectorAll('[data-template-source]')].every(card=>card.dataset.templateSource==='${source}')`));
      const firstId = await evaluate(`document.querySelector('[data-template-id]').dataset.templateId`);
      await evaluate(`document.querySelector('[data-template-id]').click()`);
      await waitFor(`document.querySelector('[aria-label^="Chi tiết mẫu"]') !== null`);
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.trim()==='Chỉnh sửa mẫu này').click()`);
      await waitFor(`location.pathname === '/editor-template/${firstId}'`);
      await waitFor(`[...document.querySelectorAll('button')].some(button=>button.textContent.includes('Chế độ nâng cao'))`);
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Chế độ nâng cao')).click()`);
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Đổi mẫu')).click()`);
      await waitFor(`document.querySelectorAll('[data-template-switch-id]').length === ${count}`);
      assert.ok(await evaluate(`[...document.querySelectorAll('[data-template-switch-source]')].every(card=>card.dataset.templateSwitchSource==='${source}')`));
      await evaluate('history.back()'); await sourceReady(source);
      results.push({ source, count, correctIds: true, resetScoped: true, reload: true, editorId: firstId, editorCollectionCount: count });
    }
    await navigate('/mau-thiep?style=MODERN');
    await waitFor(`document.querySelectorAll('[data-template-collection]').length===2`);
    await evaluate(`document.querySelector('[data-template-collection="CINELOVE"]').click()`);
    await waitFor(`location.search === '?style=MODERN' && document.querySelector('[data-template-id]') !== null`);
    await navigate('/mau-thiep/unknown');
    await waitFor(`location.pathname === '/mau-thiep' && document.querySelectorAll('[data-template-collection]').length===2`);
    assert.equal(new Set(catalog.map(template => template.id)).size, 277);
    if (!production) {
      const resolved = await evaluate(`(async()=>{const service=await import('/src/features/cinelove-editor/cineLoveAutosave.ts');const catalog=(await import('/src/services/catalogService.ts')).getAllTemplates();return catalog.filter(template=>service.resolveCineLoveTemplate(template.id).id!==template.id).map(template=>template.id)})()`);
      assert.deepEqual(resolved, [], 'Every exact template ID must preserve source and identity');
    }
    fs.writeFileSync(path.resolve(__dirname, `../../../specs/008-separate-template-collections/${production ? 'production' : 'development'}-browser.json`), JSON.stringify({ results, history: true, chooser: true, legacyStyleQuery: true, unknownRedirect: true }, null, 2));
    console.log('Separate collection checks passed', results);
  } finally { await send('Page.close'); socket.close(); stopChrome(); }
}
main().catch(error => { console.error(error); stopChrome(); process.exitCode = 1; });
