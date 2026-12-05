const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
  await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
  const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  await send('Page.enable');await send('Page.bringToFront');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const width of [1440,390]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,mobile:width<600,deviceScaleFactor:1});
    await send('Page.navigate',{url:'http://127.0.0.1:5173/#bo-suu-tap'});
    for(let n=0;n<150;n++){if(await run(`!!document.querySelector('.lovea-gallery')`))break;await pause(40)}
    await run(`document.fonts.ready`);
    await run(`Promise.all([...document.querySelectorAll('.lovea-gallery img')].map(i=>i.decode().catch(()=>{})))`);
    await run(`document.querySelector('.lovea-gallery').scrollIntoView({block:'start',behavior:'instant'})`);await pause(150);
    const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:92});
    fs.writeFileSync(`specs/085-lovea-introduction/implementation/gallery-${width}.jpg`,Buffer.from(shot.data,'base64'));
  }
  ws.close();await fetch(base+'/json/close/'+tab.id);
})();
