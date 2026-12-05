const fs = require('fs');
const {ensureChrome, CDP_PORT} = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async () => {
  await ensureChrome();
  const base = `http://127.0.0.1:${CDP_PORT}`;
  const tab = await (await fetch(base + '/json/new?about:blank', {method:'PUT'})).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id=0; const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
  await send('Page.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
  await send('Emulation.setCPUThrottlingRate',{rate:4});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.qaPerf={lcp:0,cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())window.qaPerf.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.qaPerf.cls+=e.value}).observe({type:'layout-shift',buffered:true});`});
  const rows=[];
  for(let i=0;i<3;i++){
    await send('Page.bringToFront'); await send('Page.navigate',{url:'http://127.0.0.1:4173/'});
    await new Promise(r=>setTimeout(r,7000));
    rows.push(await run(`({...window.qaPerf,resources:performance.getEntriesByType('resource').length,transferBytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),overflow:document.documentElement.scrollWidth>innerWidth})`));
  }
  fs.writeFileSync('specs/085-lovea-introduction/implementation/performance.json',JSON.stringify({conditions:'Chrome CDP; production preview localhost; 390x844; cache disabled; CPU 4x; no network throttling; three 7-second initial-viewport samples; not Lighthouse or field data',rows},null,2));
  console.log(JSON.stringify(rows));ws.close();await fetch(base+'/json/close/'+tab.id);
})();
