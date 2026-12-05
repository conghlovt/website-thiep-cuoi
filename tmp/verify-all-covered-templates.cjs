const fs=require('node:fs');
const {ensureChrome,CDP_PORT}=require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
const profiles={...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/weddingCoverV5Profiles.json'),...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/portraitEntryProfiles.json'),...require('../THIEP_CUOI_ONL/frontend/src/features/invitation/editorialEntryProfiles.json')};
const results=[];
for(const width of [390,1280])for(const [slug,p] of Object.entries(profiles)){
if(process.env.SCREEN_ONLY && !['CL39','CL02','CL01','CL16','CL23'].includes(p.code))continue;
await send('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width<600,deviceScaleFactor:1});
await send('Page.navigate',{url:`http://localhost:5173/mau-thiep/cinelove?opening=with&q=${slug}`});
const selector=`[data-template-id="cl-${slug}"]`;
for(let i=0;i<120;i++){if(await run(`!!document.querySelector('${selector}')`))break;await new Promise(r=>setTimeout(r,100));}
const state=await run(`(async()=>{const card=document.querySelector('${selector}');if(!card)throw Error('Missing covered template ${slug}');card.scrollIntoView({block:'center'});const image=card.querySelector('img');await image.decode();const {filterTemplates}=await import('/src/services/catalogService.ts');return {thumbnail:new URL(image.src).pathname,loaded:image.naturalWidth>0,withOpening:filterTemplates({opening:'WITH_OPENING'}).some(t=>t.id==='cl-${slug}'),withoutOpening:filterTemplates({opening:'WITHOUT_OPENING'}).some(t=>t.id==='cl-${slug}')}})()`);
if(state.thumbnail!==`/images/covers/v5/${p.code}/preview.jpg`||!state.loaded||!state.withOpening||state.withoutOpening)throw Error(JSON.stringify({code:p.code,width,...state}));
results.push({code:p.code,width,...state});
if(['CL39','CL02','CL01','CL16','CL23'].includes(p.code)){await run(`document.querySelector('${selector}').scrollIntoView({block:'center',behavior:'instant'})`);await new Promise(r=>setTimeout(r,350));const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/catalog-${p.code}-${width}.png`,Buffer.from(shot.data,'base64'));}
console.log(p.code+' '+width+' PASS');
}
fs.writeFileSync(process.env.SCREEN_ONLY?'tmp/catalog-cover-screenshots.json':'tmp/all-covered-templates-verification.json',JSON.stringify(results,null,2));ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exitCode=1});

