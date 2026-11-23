const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/014-template-detail-preview');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(); let seq = 0;
  ws.onmessage = ({data}) => {const m=JSON.parse(data), p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result)}};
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
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: base + '/mau-thiep/cinelove' });
    await pause(600);
    await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-42"]')`);
    await evaluate(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').click()`);
    await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled===false`);
    const openingArea = await evaluate(`(() => {
      const button=document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]');
      const rect=button.getBoundingClientRect();
      return {text:button.textContent.trim(),width:rect.width,height:rect.height,background:getComputedStyle(button).backgroundColor};
    })()`);
    assert.equal(openingArea.text, '');
    assert.equal(openingArea.background, 'rgba(0, 0, 0, 0)');
    assert.ok(openingArea.width > 200 && openingArea.height > 300);
    await evaluate(`window.fd=document.querySelector('[data-detail-preview] iframe').contentDocument;window.track=fd.querySelector('audio');true`);
    assert.equal(await evaluate(`track.paused && track.muted`), true);
    const clickControl = async () => {
      const point = await evaluate(`(() => { const rect=document.querySelector(${JSON.stringify('[aria-label="Chạm để mở thiệp xem trước"]')}).getBoundingClientRect(); return {x:rect.left+rect.width/2,y:rect.top+rect.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
    };
    await clickControl();
    await wait(`!track.paused && !track.muted && track.currentTime > .2`);
    const playing = await evaluate(`({src:track.currentSrc,time:track.currentTime,ready:track.readyState})`);
    assert.ok(playing.src.includes('/legacy/cinelove/_external/assets.cinelove.me/mp3/'));
    await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
    assert.equal(await evaluate(`track.paused`), true);
    assert.equal(await evaluate(`document.querySelectorAll('iframe').length`), 0);
    console.log('Detail audio plays after real click, stops on close', playing);
  } finally {
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
