const fs=require('node:fs');
const {ensureChrome,CDP_PORT}=require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
const label=process.env.LABEL||'before';const out=`tmp/cover-motion/${label}`;fs.mkdirSync(out,{recursive:true});
const results=[];await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
for(const reduced of [false,true]) for(const width of [390,1280]) for(const n of [96,52,77,84]){
 if(label==='before'&&(reduced||width===1280))continue;
 if(process.env.ONLY && !process.env.ONLY.split(',').includes(String(n)))continue;
 if(process.env.REDUCED_ONLY && !reduced)continue;
 if(process.env.MOBILE_ONLY && width!==390)continue;
 await send('Emulation.setDeviceMetricsOverride',{width,height:844,mobile:width<600,deviceScaleFactor:1});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
 await send('Page.navigate',{url:`http://localhost:5173/legacy/cinelove/cinelove.me/template/thiep-cuoi-${n}/preview.html`});
 for(let i=0;i<100;i++){if(await run('!!document.querySelector(".v5-open")'))break;await new Promise(r=>setTimeout(r,100));}
 await run(`Promise.all([...document.querySelectorAll('[data-v5-cover] img')].map(i=>i.decode().catch(()=>{})))`);
 await new Promise(r=>setTimeout(r,600));
 const prefix=`${out}/CL${n}-${width}-${reduced?'reduced':'normal'}`;
 const capture=async suffix=>{const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(prefix+'-'+suffix+'.png',Buffer.from(shot.data,'base64'))};
 await capture('closed');
 await run(`(()=>{window.coverFrames=[];window.coverEvents=[];const start=performance.now();document.addEventListener('cl:cover-open',()=>window.coverEvents.push(performance.now()-start));let previous=start;function tick(t){const cover=document.querySelector('[data-v5-cover]');const a=document.getAnimations().filter(a=>a.id==='cl-opening-hero');window.coverFrames.push({t:Math.round(t-start),delta:Math.round(t-previous),hidden:cover.hidden,heroAnimations:a.length,opacity:getComputedStyle(cover).opacity});previous=t;if(t-start<2200)requestAnimationFrame(tick)}requestAnimationFrame(tick);document.querySelector('.v5-open').click()})()`);
 await new Promise(r=>setTimeout(r,140));await capture('early');
 await new Promise(r=>setTimeout(r,170));await capture('middle');
 await new Promise(r=>setTimeout(r,250));await capture('late');
 await new Promise(r=>setTimeout(r,1400));await capture('settled');
 const result=await run(`(()=>{const c=document.querySelector('[data-v5-cover]'),canvas=document.getElementById('root-page-container'),s=document.querySelector('[data-autoscroll-root]');const before=s?.scrollTop;if(s)s.scrollTop=220;return {hidden:c.hidden,inert:canvas.inert,scrolled:!!s&&s.scrollTop>before,events:window.coverEvents,frames:window.coverFrames,oldOpenerVisible:[...document.querySelectorAll('.card-opening-container,.slr-root,.ip-opening-container,.opening-envelope-splash')].some(e=>getComputedStyle(e).display!=='none'&&getComputedStyle(e).opacity!=='0'),paperBackground:getComputedStyle(document.querySelector('.v5-paper')).backgroundColor}})()`);
 await run(`document.querySelector('.v5-replay').click();document.querySelector('.v5-open').focus();document.querySelector('.v5-open').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
 await new Promise(r=>setTimeout(r,1700));
 result.reopened=await run(`document.querySelector('[data-v5-cover]').hidden&&!document.getElementById('root-page-container').inert`);
 results.push({n,width,reduced,...result});console.log(JSON.stringify({n,width,reduced,hidden:result.hidden,reopened:result.reopened,scrolled:result.scrolled,heroMax:Math.max(...result.frames.map(f=>f.heroAnimations))}));
}
fs.writeFileSync(out+'/report.json',JSON.stringify(results,null,2));ws.close();await fetch(base+'/json/close/'+tab.id);require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness').stopChrome();
})().catch(e=>{console.error(e);process.exit(1)});
