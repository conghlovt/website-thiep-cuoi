const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const output = path.resolve(__dirname, '../../../specs/012-c42-click-opening');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map();
  let sequence = 0;
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data), item = pending.get(message.id);
    if (item) { pending.delete(message.id); message.error ? item.reject(message.error) : item.resolve(message.result); }
  };
  await new Promise(resolve => { ws.onopen = resolve; });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject }); ws.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const wait = async expression => {
    for (let i = 0; i < 150; i++) { if (await evaluate(expression)) return; await pause(100); }
    throw Error('Timeout: ' + expression);
  };
  const click = async selector => {
    const point = await evaluate(`(()=>{const f=document.querySelector('iframe').getBoundingClientRect(),r=fd.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:f.left+r.left+r.width/2,y:f.top+r.top+r.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
  };
  const results = [];
  try {
    await send('Page.enable'); await send('Network.enable');
    await send('Page.bringToFront');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    // Sample every rendered frame, including before the iframe load callback.
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
      window.__coverFrames=[];
      function sample(){
        const layers=[...document.querySelectorAll('[data-cl-static-cover]')];
        if(layers.length)window.__coverFrames.push({time:performance.now(),minOpacity:Math.min(...layers.map(n=>+getComputedStyle(n).opacity)),transitions:layers.map(n=>getComputedStyle(n).transitionDuration)});
        if(window.__coverFrames.length<600)requestAnimationFrame(sample);
      }requestAnimationFrame(sample);` });
    for (const width of [390, 1280]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: base + '/preview/thiep-cuoi-42' });
      await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-cl-static-cover]')`);
      await evaluate(`window.fd=document.querySelector('iframe').contentDocument`);
      await pause(3500);
      try { await wait(`fd.defaultView.__coverFrames?.length > 10`); }
      catch (error) { console.log('Frame sampler diagnostic', await evaluate(`({width:${width},frames:fd.defaultView.__coverFrames,visibility:fd.visibilityState,ready:fd.readyState,raf:String(fd.defaultView.requestAnimationFrame)})`)); throw error; }
      const idle = await evaluate(`(()=>{const env=fd.querySelector('.envelope-container'),style=fd.defaultView.getComputedStyle(env),f=fd.querySelector('.flap');return{open:fd.documentElement.dataset.clCoverOpen,expanded:env.getAttribute('aria-expanded'),float:style.animationPlayState,flapTransition:fd.defaultView.getComputedStyle(f).transitionDuration,frames:fd.defaultView.__coverFrames,coverCount:fd.querySelectorAll('[data-cl-static-cover]').length}})()`);
      assert.equal(idle.open, 'false'); assert.equal(idle.expanded, 'false');
      assert.equal(idle.float, 'paused'); assert.equal(idle.flapTransition, '0s');
      assert.equal(idle.coverCount, 8); assert.ok(idle.frames.length > 10);
      assert.ok(idle.frames.every(frame => frame.minOpacity === 1 && frame.transitions.every(value => value === '0s')), 'Cover must never fade in or restart during load');
      await click('[data-node-id="T_GUXbKvJQ"]');
      assert.equal(await evaluate(`fd.documentElement.dataset.clCoverOpen`), 'false', 'Background heading must not open cover');
      await click('#audio-control-wrapper');
      assert.equal(await evaluate(`fd.documentElement.dataset.clCoverOpen`), 'false', 'Audio control must not open cover');
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(output, `idle-${width}.png`), Buffer.from(shot.data, 'base64'));
      await click('.envelope-container');
      await wait(`fd.documentElement.dataset.clCoverOpen==='true'`);
      await pause(150);
      const opening = await evaluate(`(()=>{const e=fd.querySelector('.envelope-container'),l=fd.querySelector('.letter'),f=fd.querySelector('.flap');return{expanded:e.getAttribute('aria-expanded'),flapTransition:fd.defaultView.getComputedStyle(f).transitionDuration,letterTransition:fd.defaultView.getComputedStyle(l).transitionDuration,hint:fd.querySelector('[data-node-id="Q0QXN8NnYV"]').style.visibility,scroll:fd.querySelector('[data-autoscroll-root]').scrollTop}})()`);
      assert.equal(opening.expanded, 'true'); assert.equal(opening.hint, 'hidden');
      assert.match(opening.flapTransition, /1\.2s/); assert.match(opening.letterTransition, /1s/);
      assert.equal(opening.scroll, 0);
      await pause(1500);
      const opened = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(output, `opened-${width}.png`), Buffer.from(opened.data, 'base64'));
      results.push({ width, idle, opening });
    }
    fs.writeFileSync(path.join(output, process.env.REPAIR_PRODUCTION ? 'production-opening.json' : 'development-opening.json'), JSON.stringify(results, null, 2));
    console.log('C42 cold-entry stable cover and deliberate animated opening passed', results.map(r => r.width));
  } finally { await send('Page.close'); ws.close(); stopChrome(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
