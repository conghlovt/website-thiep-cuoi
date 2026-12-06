const fs = require('node:fs');
const path = require('node:path');
const edge=process.env.QA_BROWSER==='edge';const port=edge?9461:9460;let chrome,connections=0;async function ensureChrome(){try{if((await fetch('http://127.0.0.1:'+port+'/json/version')).ok)return}catch{}const {spawn}=require('node:child_process');chrome=spawn(edge?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+path.join(__dirname,'.tmp-editor-v2-'+(edge?'edge':'chrome')+'-profile'),'--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking'],{stdio:'ignore'});await new Promise((r,j)=>{chrome.once('error',j);setTimeout(r,2000)})}function stopChrome(){chrome?.kill()}
exports.connect = async () => {
  await ensureChrome();connections++;
  const base = 'http://127.0.0.1:'+port;
  const tab = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => { ws.onopen = resolve; });
  let id = 0;
  const pending = new Map(), exceptions = [], events = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
    if (message.method) events.get(message.method)?.forEach(listener => listener(message.params));
    const item = pending.get(message.id);
    if (item) { clearTimeout(item.timer); pending.delete(message.id); message.error ? item.reject(Error(JSON.stringify(message.error))) : item.resolve(message.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id, timer = setTimeout(() => reject(Error(method)), 25000);
    pending.set(key, { resolve, reject, timer }); ws.send(JSON.stringify({ id: key, method, params }));
  });
  const run = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const until = async (expression, timeout = 18000) => {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      try { if (await run(expression)) return; }
      catch(error) { if (!/Inspected target navigated|Cannot find context|Execution context was destroyed|Cannot find default execution context|No execution context/.test(error.message)) throw error; }
      await wait(70);
    }
    throw Error('Timeout: ' + expression);
  };
  const viewport = (width, height = 1000, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, mobile, deviceScaleFactor: 1 });
  const navigate = async (route, ready = '!!document.querySelector("[data-card-preview]")') => {
    await until('(window.__qaOldDocument=true)');
    await send('Page.navigate', { url: (process.env.QA_ORIGIN || 'http://localhost:5183') + route });
    await until('!window.__qaOldDocument && document.readyState!=="loading" && (' + ready + ')');
    await until('(async()=>{await document.fonts.ready;return !window.__qaOldDocument})()'); await wait(120);
  };
  const point = async selector => {
    await run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:"center",inline:"nearest",behavior:"instant"})`);
    await wait(120);
    return run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:Math.max(1,Math.min(innerHeight-1,r.y+r.height/2))}})()`);
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  return { send, run, wait, until, viewport, navigate, exceptions, tabId: tab.id,
    on: (event, listener) => { if (!events.has(event)) events.set(event, new Set()); events.get(event).add(listener); return () => events.get(event)?.delete(listener); },
    hover: async selector => send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...await point(selector) }),
    leave: () => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 90 }),
    touch: async selector => { const p = await point(selector); await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
    press: async (key, code = key, keyCode = 0) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, ...(key === 'Enter' ? { text: '\r' } : {}) }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode }); },
    shot: async name => { const folder=(process.env.QA_PHASE||'after')+(edge?'-edge':'');fs.mkdirSync(path.join(__dirname, folder), { recursive: true }); const result = await send('Page.captureScreenshot', { format: 'png',fromSurface:true }); fs.writeFileSync(path.join(__dirname, folder, name + '.png'), Buffer.from(result.data, 'base64')); },
    close: async () => { ws.close(); await fetch(base + '/json/close/' + tab.id); if(--connections===0)stopChrome(); await new Promise(resolve=>setTimeout(resolve,700)); },
  };
};
