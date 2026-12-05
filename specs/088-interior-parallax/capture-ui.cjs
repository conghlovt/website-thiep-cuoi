const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
  await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`,tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;const pause=ms=>new Promise(r=>setTimeout(r,ms));
  await send('Page.enable');await send('Page.bringToFront');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});const rows=[];
  for(const width of [1440,390,320])for(const legacy of [false,true]){
    const route=legacy?'/mau-thiep/cinelove':'/mau-thiep';await send('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width<600,deviceScaleFactor:1});await send('Page.navigate',{url:'http://127.0.0.1:5173'+route});
    for(let n=0;n<160;n++){if(await run(`!!document.querySelector('[data-template-interior]')`))break;await pause(40)}await run('document.fonts.ready');
    if(legacy){await run(`document.querySelector('[data-template-id]').scrollIntoView({block:'start',behavior:'instant'})`);await pause(150)}
    else await run(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,20))}scrollTo(0,0)})()`);
    await run(`Promise.all([...document.querySelectorAll('img[data-template-interior]')].map(e=>e.decode().catch(()=>{})))`);
    const state=await run(`({innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,posters:document.querySelectorAll('[data-template-interior]').length,failed:document.querySelectorAll('.template-interior-unavailable').length,height:document.documentElement.scrollHeight})`);
    const params=legacy?{format:'jpeg',quality:88}:{format:'jpeg',quality:85,captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.min(state.height,18000),scale:1}};
    const shot=await send('Page.captureScreenshot',params);fs.writeFileSync(`specs/088-interior-parallax/evidence/${legacy?'legacy':'catalog'}-${width}.jpg`,Buffer.from(shot.data,'base64'));rows.push({route,width,...state});console.log(route,width,state.posters,state.failed,state.overflow);
  }
  fs.writeFileSync('specs/088-interior-parallax/evidence/ui-renders.json',JSON.stringify(rows,null,2));ws.close();await fetch(base+'/json/close/'+tab.id);
})();
