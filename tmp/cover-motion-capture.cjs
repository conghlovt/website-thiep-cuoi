const fs=require('node:fs');
const {ensureChrome,CDP_PORT}=require('../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
 await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
 const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();let frames=[],recording=false;
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Page.screencastFrame'){if(recording)frames.push(m.params);void send('Page.screencastFrameAck',{sessionId:m.params.sessionId});}else{pending.get(m.id)?.(m.result);pending.delete(m.id)}};
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
 await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
 const out='tmp/cover-motion/recapture';fs.mkdirSync(out,{recursive:true});const reports=[];
 for(const width of [390,1280])for(const reduced of [false,true])for(const n of [96,52,77,84]){
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride',{width,height:844,mobile:width<600,deviceScaleFactor:1});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
  await send('Page.navigate',{url:`http://localhost:5173/legacy/cinelove/cinelove.me/template/thiep-cuoi-${n}/preview.html`});
  for(let i=0;i<100;i++){if(await run('!!document.querySelector(".v5-open")'))break;await new Promise(r=>setTimeout(r,100));}
  await run(`Promise.all([document.fonts.ready,...[...document.querySelectorAll('[data-v5-cover] img')].map(i=>i.decode().catch(()=>{}))])`);
  await new Promise(r=>setTimeout(r,1300));
  const assets=await run(`({photo:document.querySelector('.v5-photo')?.naturalWidth,fonts:document.fonts.status,bride:document.querySelector('[data-copy-key="bride"]')?.textContent})`);
  if([96,77].includes(n)&&!(assets.photo>10))throw Error('Photo not ready '+n+JSON.stringify(assets));
  const prefix=`CL${n}-${width}-${reduced?'reduced':'normal'}`;
  const before=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${out}/${prefix}-closed.png`,Buffer.from(before.data,'base64'));
  frames=[];recording=true;await send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:width,maxHeight:844,everyNthFrame:1});
  const click=await run(`(()=>{window.heroMax=0;window.openedAt=[];document.addEventListener('cl:cover-open',()=>window.openedAt.push(Date.now()));window.sampleTimer=setInterval(()=>{window.heroMax=Math.max(window.heroMax,document.getAnimations().filter(a=>a.id==='cl-opening-hero').length)},20);const start=Date.now();document.querySelector('.v5-open').click();return start})()`);
  await new Promise(r=>setTimeout(r,reduced?600:1700));
  await send('Page.stopScreencast');recording=false;
  const times=reduced?[30,70,110,150,190,300]:[60,180,350,560,800,980,1100,1200,1350];const samples=[];
  for(const target of times){const frame=frames.filter(f=>f.metadata.timestamp*1000>=click-10).reduce((a,b)=>!a||Math.abs(b.metadata.timestamp*1000-click-target)<Math.abs(a.metadata.timestamp*1000-click-target)?b:a,null);if(!frame)continue;const t=Math.round(frame.metadata.timestamp*1000-click);const name=`${prefix}-${target}ms.jpg`;fs.writeFileSync(`${out}/${name}`,Buffer.from(frame.data,'base64'));samples.push({target,t,file:name});}
  const end=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${out}/${prefix}-settled.png`,Buffer.from(end.data,'base64'));
  const state=await run(`(()=>{clearInterval(window.sampleTimer);return{heroMax:window.heroMax,opened:document.querySelector('[data-v5-cover]').hidden,eventTimes:window.openedAt.map(t=>t-${click})}})()`);
  await run(`document.querySelector('.v5-replay').click();document.querySelector('.v5-open').focus();document.querySelector('.v5-open').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
  await new Promise(r=>setTimeout(r,reduced?350:1500));
  state.reopened=await run(`document.querySelector('[data-v5-cover]').hidden&&!document.getElementById('root-page-container').inert`);
  reports.push({n,width,reduced,assets,samples,...state});console.log(JSON.stringify({n,width,reduced,...state}));
 }
 fs.writeFileSync(out+'/report.json',JSON.stringify(reports,null,2));ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exitCode=1});
