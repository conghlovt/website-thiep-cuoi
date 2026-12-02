const fs=require('node:fs'),path=require('node:path');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
await ensureChrome();const t=await(await fetch('http://127.0.0.1:'+CDP_PORT+'/json/new?about:blank',{method:'PUT'})).json();const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id)}};
const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result?.value;
const out=__dirname;await send('Page.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*']});
const results=[];
for(const n of [164,49,3,15,75,87,96]){
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
await send('Page.navigate',{url:'http://127.0.0.1:5174/legacy/cinelove/cinelove.me/template/thiep-cuoi-'+n+'/preview.html'});
await new Promise(r=>setTimeout(r,1200));
for(const state of ['cover','content','middle','footer']){
if(state==='content')await run("document.querySelector('[data-v5-cover]')?.dispatchEvent(new CustomEvent('v5:open',{detail:{immediate:true}}));true");
if(state==='middle'||state==='footer')await run("(()=>{const s=document.querySelector('[data-autoscroll-root]')||document.scrollingElement;s.scrollTop="+(state==='middle'?".5":"1")+"*(s.scrollHeight-s.clientHeight);s.dispatchEvent(new Event('scroll'));return true})()");
await new Promise(r=>setTimeout(r,1800));
const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,n+'-'+state+'.png'),Buffer.from(shot.data,'base64'));
}
results.push({n,metrics:await run("(()=>{const r=document.getElementById('root-page-container');return {height:r?.scrollHeight,width:r?.getBoundingClientRect().width,text:[...document.querySelectorAll('[contenteditable]')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth>0).map(e=>e.textContent.slice(0,100))}})()")});
}
fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(results,null,2));ws.close();await fetch('http://127.0.0.1:'+CDP_PORT+'/json/close/'+t.id);
})().catch(console.error);

