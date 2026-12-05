const fs=require('node:fs'),path=require('node:path');
const {ensureChrome,CDP_PORT}=require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
await send('Emulation.setDeviceMetricsOverride',{width:900,height:1200,mobile:false,deviceScaleFactor:1});
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const profiles={...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/weddingCoverV5Profiles.json'),...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/portraitEntryProfiles.json'),...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/editorialEntryProfiles.json')};
for(const [slug,p] of Object.entries(profiles).filter(([,p])=>["CL79"].includes(p.code))){
await send('Page.bringToFront');await send('Page.navigate',{url:`http://localhost:5173/legacy/cinelove/cinelove.me/template/${slug}/preview.html`});
for(let i=0;i<100;i++){if(await run('document.querySelector("[data-v5-cover]")?.dataset.v5Design==="paper-window"'))break;await new Promise(r=>setTimeout(r,100));}
await run(`Promise.all([document.fonts.ready,...[...document.querySelectorAll('[data-v5-cover] img')].map(i=>i.decode().catch(()=>{}))])`);
await new Promise(r=>setTimeout(r,2200));
const state=await run(`(()=>{const p=document.querySelector('.v5-paper'),r=p.getBoundingClientRect();return {code:document.querySelector('[data-v5-cover]').dataset.v5Cover,photo:document.querySelector('.v5-photo').naturalWidth,clip:{x:r.x-10,y:r.y-(r.width+20)*1.47/2+r.height/2,width:r.width+20,height:(r.width+20)*1.47,scale:1}}})()`);
if(state.code!==p.code||(!p.hidePhoto&&state.photo<10))throw Error('Cover not loaded '+JSON.stringify(state));
const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:90,clip:state.clip});
const file=path.join('THIEP_CUOI_ONL/frontend/public/images/covers/v5',p.code,'preview.jpg');fs.writeFileSync(file,Buffer.from(shot.data,'base64'));console.log(p.code+' '+file);
}
ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exitCode=1});








