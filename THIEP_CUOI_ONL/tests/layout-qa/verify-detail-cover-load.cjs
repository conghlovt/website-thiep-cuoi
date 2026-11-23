const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/018-preview-cover-first');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(); let seq = 0;
  let intercepted = null;
  ws.onmessage = ({data}) => {const m=JSON.parse(data), p=pending.get(m.id);if(m.method==='Fetch.requestPaused')intercepted=m.params;if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result)}};
  await new Promise(resolve => {ws.onopen=resolve});
  const send = (method, params={}) => new Promise((resolve,reject)=>{pending.set(++seq,{resolve,reject});ws.send(JSON.stringify({id:seq,method,params}))});
  const evaluate = async expression => {const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
  const wait = async expression => {for(let i=0;i<200;i++){if(await evaluate(expression))return;await pause(100)}throw Error('Timeout '+expression)};
  const hover = async selector => {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await pause(150);
    const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+50}})()`);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});
  };
  const screenshot = async name => {const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
  const results = [];
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await send('Fetch.enable', { patterns: [{ urlPattern: '*thiep-cuoi-42/preview.html*', requestStage: 'Request' }] });
    for (const width of [1280, 390]) {
      intercepted = null;
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: base + '/mau-thiep/cinelove' });
      await pause(600);
      await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-42"]')`);
      await evaluate(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').click()`);
      for (let attempt = 0; !intercepted && attempt < 100; attempt++) await pause(100);
      assert.ok(intercepted, 'The actual detail iframe must be held before loading');
      await pause(1800);
      const loading = await evaluate(`(() => {
        const frame = document.querySelector('[data-detail-preview]');
        const status = frame.querySelector('[data-preview-cover-loading]');
        return {images: frame.parentElement.querySelectorAll('img').length,
          status: status?.textContent, background: status && getComputedStyle(status).backgroundColor,
          frameOpacity: getComputedStyle(frame.querySelector('iframe')).opacity,
          blocked: frame.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').disabled};
      })()`);
      assert.equal(loading.images, 0, 'No content-image fallback may precede the cover');
      assert.ok(loading.status.includes('Đang tải bìa thiệp'));
      assert.equal(loading.frameOpacity, '0');
      assert.equal(loading.blocked, true);
      await screenshot('loading-' + width);
      await send('Fetch.continueRequest', { requestId: intercepted.requestId });
      intercepted = null;
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      await evaluate(`window.fd=document.querySelector('[data-detail-preview] iframe').contentDocument;window.track=fd.querySelector('audio');true`);
      await wait(`getComputedStyle(document.querySelector('[data-detail-preview] iframe')).opacity === '1'`);
      const cover = await evaluate(`({closed:fd.documentElement.dataset.clCoverOpen,
        envelope:fd.querySelector('.envelope-container').classList.contains('close'),
        scroll:fd.querySelector('[data-autoscroll-root]').scrollTop,
        loading:!!document.querySelector('[data-preview-cover-loading]'),
        audioPaused:track.paused})`);
      assert.deepEqual(cover, {closed:'false',envelope:true,scroll:0,loading:false,audioPaused:true});
      await screenshot('cover-' + width);
      const point = await evaluate(`(() => {
        const rect=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').getBoundingClientRect();
        return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
      })()`);
      await send('Input.dispatchMouseEvent', { type:'mousePressed',button:'left',clickCount:1,...point });
      await send('Input.dispatchMouseEvent', { type:'mouseReleased',button:'left',clickCount:1,...point });
      await wait(`fd.documentElement.dataset.clCoverOpen==='true' && !track.paused && track.currentTime>.1`);
      await wait(`fd.querySelector('[data-autoscroll-root]').scrollTop>20`);
      await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
      assert.equal(await evaluate(`track.paused`), true);
      results.push({width,loading,cover,clickOpened:true,musicStarted:true,scrollStarted:true});
    }
    fs.writeFileSync(path.join(out, process.env.REPAIR_PRODUCTION ? 'production.json' : 'development.json'), JSON.stringify(results,null,2));
    console.log('Delayed uncached detail preview shows cover first', results.map(result => result.width));
  } finally {
    await send('Fetch.disable');
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}
main().catch(error => {console.error(error);process.exitCode=1});
