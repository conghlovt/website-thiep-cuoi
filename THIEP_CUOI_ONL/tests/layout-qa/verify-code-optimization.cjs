const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:5174';
const production = process.env.OPTIMIZATION_PRODUCTION === '1';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  let sequence = 0;
  const pending = new Map(), requests = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    message.error ? call.reject(message.error) : call.resolve(message.result);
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
    for (let attempt = 0; attempt < 80; attempt++) {
      if (await evaluate(expression)) return;
      await pause(100);
    }
    throw Error('Timed out: ' + expression);
  };
  try {
    await send('Page.enable'); await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await send('Page.navigate', { url: baseUrl + (production ? '/' : '/mau-thiep/cinelove') });
    await waitFor(production ? `document.querySelector('article.group') !== null`
      : `document.querySelectorAll('[role="article"]').length > 0`);
    const result = {};
    if (production) {
      const heavy = url => /(?:templateDomSync|CineLoveFeedPreview|cineLoveCanvasBridge|animationRegistry)-[^/]+\.js/.test(url);
      assert.deepEqual(requests.filter(heavy), [], 'Home must not request preview code');
      result.homeScriptRequests = requests.filter(url => /\/assets\/.*\.js/.test(url));
      await evaluate(`document.querySelector('article.group').click()`);
      await waitFor(`document.querySelector('[aria-label^="Chi tiết mẫu"]') !== null`);
      assert.deepEqual(requests.filter(heavy), [], 'Details must not request the live renderer');
      await evaluate(`[...document.querySelectorAll('button')].find(button => button.textContent.trim() === 'Xem demo').click()`);
      await waitFor(`document.querySelector('iframe') !== null`);
      assert.ok(requests.some(heavy), 'Live preview must load its renderer on demand');
      result.deferredPreviewLoaded = true;
    } else {
      result.parity = await evaluate(`(async () => {
        const service = await import('/src/services/catalogService.ts');
        const images = await import('/src/features/invitation/templateCleanImages.ts');
        const raw = (await import('/src/services/fullTemplateCatalog.json')).default;
        const overrides = (await import('/src/services/catalogImageUrls.json')).default;
        const all = service.getAllTemplates();
        const ids = values => values.map(item => item.id).join('|');
        const initialOrder = ids(all);
        let imageChecks = 0, filterChecks = 0;
        for (const item of raw) for (const field of ['thumbnailUrl','showcaseUrl']) {
          if ((overrides[item[field]] || item[field]) !== images.resolveCleanTemplateImageUrl(item[field])) throw Error('Catalog image changed: '+item.id);
          imageChecks++;
        }
        for (const source of ['ALL','CINELOVE','CHUNGDOI'])
        for (const tier of ['ALL','FREE','PREMIUM'])
        for (const keyword of ['', 'c42', 'CineLove', '  đỏ  ', 'song', 'missing-template'])
        for (const sortBy of ['DEFAULT','POPULAR','VIEWS','NEWEST','NAME']) {
          const q = keyword.trim().toLowerCase();
          const expected = all.filter(item => (source === 'ALL' || source === item.source) && (tier === 'ALL' || tier === item.tier) &&
            (!q || [item.name,item.code,item.originalSlug,item.description,item.styleLabel,item.colorLabel,...item.tags].some(value => value.toLowerCase().includes(q))));
          if (sortBy === 'POPULAR') expected.sort((a,b)=>b.usageCount-a.usageCount);
          if (sortBy === 'VIEWS') expected.sort((a,b)=>b.viewsCount-a.viewsCount);
          if (sortBy === 'NEWEST') expected.sort((a,b)=>Number(b.isNew)-Number(a.isNew));
          if (sortBy === 'NAME') expected.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
          const actual = service.filterTemplates({source,tier,keyword,sortBy});
          if (ids(actual) !== ids(expected)) throw Error('Filter mismatch');
          if (ids(await service.fetchTemplates({source,tier,keyword,sortBy})) !== ids(expected)) throw Error('Async mismatch');
          filterChecks++;
        }
        if (ids(all) !== initialOrder || all.length !==277) throw Error('Global catalog mutated');
        return {imageChecks,filterChecks,catalogCount:all.length};
      })()`);
      assert.equal(await evaluate(`document.querySelectorAll('[role="article"]').length`), 24);
      await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.trim().startsWith('Xem thêm mẫu')).click()`);
      await waitFor(`document.querySelectorAll('[role="article"]').length === 48`);
      await evaluate(`document.querySelector('select').value='NAME';document.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}))`);
      await waitFor(`document.querySelectorAll('[role="article"]').length === 24`);
      await evaluate(`document.querySelector('select').value='DEFAULT';document.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}))`);
      await waitFor(`document.querySelectorAll('[role="article"]').length === 24`);
      result.paginationReset = true;
    }
    fs.writeFileSync(path.resolve(__dirname, `../../../specs/007-code-optimization/${production ? 'production' : 'development'}-browser.json`), JSON.stringify(result, null, 2));
    console.log('Optimization browser checks passed', result);
  } finally { await send('Page.close'); socket.close(); stopChrome(); }
}
main().catch(error => { console.error(error); stopChrome(); process.exitCode = 1; });
