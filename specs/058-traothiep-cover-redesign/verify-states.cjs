const fs=require('node:fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
 await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
 const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();const socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>socket.onopen=r);
 let sequence=0;const pending=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id)}};
 const send=(method,params={})=>new Promise(resolve=>{pending.set(++sequence,resolve);socket.send(JSON.stringify({id:sequence,method,params}))});
 const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
 const wait=async expression=>{for(let i=0;i<120;i++){if(await run(expression))return true;await new Promise(r=>setTimeout(r,100))}return false};
 const doc=`document.querySelector('iframe')?.contentDocument`;
 await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
 const results=[];
 for(const n of [39,2,1,16,23]){
  await send('Network.setBlockedURLs',{urls:[]});await send('Page.navigate',{url:`http://localhost:5173/template/thiep-cuoi-${n}/preview`});await send('Page.bringToFront');
  if(!await wait(`!!${doc}?.querySelector('.v5-open')`))throw Error('Cover not ready '+n);
  const original=await run(`${doc}.querySelector('.v5-photo').src`);
  await run(`(()=>{const d=${doc},c=d.querySelector('[data-v5-cover]');d.defaultView.coverOpenCount=0;d.addEventListener('cl:cover-open',()=>d.defaultView.coverOpenCount++);c.dispatchEvent(new d.defaultView.CustomEvent('v5:data',{detail:{photo:'http://localhost:5173/__cover_missing_photo__.jpg'}}))})()`);
  const badCustomRestores=await wait(`${doc}.querySelector('.v5-photo').src===${JSON.stringify(original)}&&${doc}.querySelector('.v5-photo').complete`);
  await run(`(()=>{const d=${doc};d.querySelector('.v5-open').focus()})()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
  await run(`${doc}.querySelector('.v5-open').click()`);
  const opened=await wait(`${doc}.querySelector('[data-v5-cover]').hidden`);
  const state=await run(`(()=>{const d=${doc};return {events:d.defaultView.coverOpenCount,focus:d.activeElement?.id,scrollable:[...d.querySelectorAll('*')].some(e=>{if(e.scrollHeight<=e.clientHeight+30||!['auto','scroll'].includes(d.defaultView.getComputedStyle(e).overflowY))return false;const old=e.scrollTop;e.scrollTop=old+80;const ok=e.scrollTop>old;e.scrollTop=old;return ok})}})()`);
  await send('Network.setBlockedURLs',{urls:['*'+original.split('/').pop().split('?')[0]+'*']});await send('Page.navigate',{url:`http://localhost:5173/template/thiep-cuoi-${n}/preview`});await send('Page.bringToFront');
  const fallback=await wait(`!!${doc}?.querySelector('[data-photo-fallback="true"]')`);
  const row={n,badCustomRestores,spaceOpened:opened,singleOpenEvent:state.events===1,focusRestored:state.focus==='root-page-container',scrollable:state.scrollable,defaultPhotoFallback:fallback};results.push(row);console.log(JSON.stringify(row));
 }
 await send('Network.setBlockedURLs',{urls:[]});fs.writeFileSync('specs/058-traothiep-cover-redesign/states-report.json',JSON.stringify(results,null,2));socket.close();await fetch(base+'/json/close/'+tab.id);
 if(results.some(r=>Object.entries(r).some(([k,v])=>k!=='n'&&!v)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});

