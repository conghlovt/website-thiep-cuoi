const fs = require('node:fs');
const {ensureChrome, CDP_PORT} = require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async () => {
  await ensureChrome();
  const base = `http://127.0.0.1:${CDP_PORT}`;
  const tab = await (await fetch(base + '/json/new?about:blank', {method:'PUT'})).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pending = new Map();
  ws.onmessage = e => {const m=JSON.parse(e.data); pending.get(m.id)?.(m.result); pending.delete(m.id);};
  const send = (method,params={}) => new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}));});
  const run = async expression => (await send('Runtime.evaluate',{expression,returnByValue:true})).result?.value;
  const profiles = {...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/weddingCoverV5Profiles.json'),...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/portraitEntryProfiles.json')};
  const results=[];
  await send('Page.enable');
  for (const width of [390,1280]) for (const [slug,p] of Object.entries(profiles)) {
    if(process.env.QUICK && p.code !== 'CL19') continue;
    await send('Emulation.setDeviceMetricsOverride',{width,height:844,mobile:width<600,deviceScaleFactor:1});
    await send('Page.navigate',{url:`http://localhost:5173/legacy/cinelove/cinelove.me/template/${slug}/preview.html`});
    for(let i=0;i<100;i++){if(await run('!!document.querySelector("[data-v5-cover]")'))break;await new Promise(r=>setTimeout(r,100));}
    await run('document.querySelector(".v5-open")?.click()');
    await new Promise(r=>setTimeout(r,2200));
    const state=await run(`(()=>{const visible=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>0&&r.width>0&&r.height>0};const c=document.getElementById('root-page-container');return {opened:document.querySelector('[data-v5-cover]')?.hidden,content:!!c&&visible(c)&&!c.inert,overlays:[...document.querySelectorAll('.slr-root,.ip-opening-container,.animated-image-overlay,.animated-background,.animated-image-container,.photobooth-opening,.opening-envelope-splash,.card-opening-overlay,.card-opening-container,.canvas-sliding-door--overlay,.envelope-container,.animated-envelope-component')].filter(visible).map(e=>e.className),scroll:document.querySelector('[data-autoscroll-root]')?.scrollHeight}})()`);
    results.push({code:p.code,width,...state});
    if(p.code==='CL19'){const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/single-entry-${width}.png`,Buffer.from(shot.data,'base64'));}
  }
  fs.writeFileSync('tmp/single-entry-results.json',JSON.stringify(results,null,2));
  console.log(JSON.stringify(results)); ws.close(); await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exitCode=1});
