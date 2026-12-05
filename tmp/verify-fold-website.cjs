const fs=require('node:fs');
const {ensureChrome,CDP_PORT}=require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result?.value;
await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
const results=[];
for(const n of [52,77]){
await send('Page.navigate',{url:`http://localhost:5173/template/thiep-cuoi-${n}/preview`});
for(let i=0;i<150;i++){if(await run(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover] .v5-open')`))break;await new Promise(r=>setTimeout(r,100));}
await new Promise(r=>setTimeout(r,900));
const code=await run(`document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover]')?.dataset.v5Cover`);
const layout=await run(`(()=>{const d=document.querySelector('iframe').contentDocument;const c=d.querySelector('[data-v5-cover]');c.dispatchEvent(new d.defaultView.CustomEvent('v5:data',{detail:{bride:'Nguyễn Hoàng Hải Anh',groom:'Trần Nguyễn Hồng Phúc',guest:'Gia đình Nguyễn Minh Khánh'}}));return{overflow:[...c.querySelectorAll('.v5-copy')].filter(e=>e.firstElementChild&&(e.firstElementChild.scrollWidth>e.clientWidth+1||e.firstElementChild.scrollHeight>e.clientHeight+1)).map(e=>e.dataset.copyKey),buttonHeight:c.querySelector('.v5-open').getBoundingClientRect().height}})()`);
const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/cover-fold-final/website-CL${n}-long.png`,Buffer.from(shot.data,'base64'));

await run(`(()=>{const d=document.querySelector('iframe')?.contentDocument;window.heroAfterOpen=0;const sample=()=>{window.heroAfterOpen=Math.max(window.heroAfterOpen,d.getAnimations().filter(a=>a.id==='cl-opening-hero').length)};window.sampleTimer=setInterval(sample,30);d.querySelector('.v5-open').click()})()`);
await new Promise(r=>setTimeout(r,2400));
const state=await run(`(()=>{clearInterval(window.sampleTimer);const d=document.querySelector('iframe').contentDocument;return{opened:d.querySelector('[data-v5-cover]').hidden,inert:d.getElementById('root-page-container').inert,heroAfterOpen:window.heroAfterOpen}})()`);
results.push({n,code,layout,...state});console.log(JSON.stringify(results.at(-1)));
}
fs.writeFileSync('tmp/cover-fold-final/website-report.json',JSON.stringify(results,null,2));ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exitCode=1});
