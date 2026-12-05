const fs = require('fs');
const assert = require('node:assert/strict');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
  await ensureChrome();
  const base=`http://127.0.0.1:${CDP_PORT}`;
  const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const dir='specs/085-lovea-introduction/implementation/motion'; fs.mkdirSync(dir,{recursive:true});
  await send('Page.enable');await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,mobile:false,deviceScaleFactor:1});
  const results=[];
  for(const reduced of [false,true]){
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
    await send('Page.navigate',{url:'http://127.0.0.1:5173/'});
    for(let n=0;n<200;n++){
      if(await run(`!!document.querySelector('.lovea-hero-scene') && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.getAnimations().some(a=>a.effect?.target?.classList.contains('lovea-photo-print')))`))break;
      await pause(15);
    }
    const count=await run(`document.getAnimations().filter(a=>a.effect?.target?.closest('.lovea-hero-scene')).length`);
    assert.equal(count,reduced?0:2);
    for(let n=0;n<(reduced?1:4);n++){
      const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:88});
      fs.writeFileSync(`${dir}/hero-${reduced?'reduced':'normal'}-${n}.jpg`,Buffer.from(shot.data,'base64'));
      await pause(180);
    }
    await pause(700);
    assert.equal(await run(`document.getAnimations().filter(a=>a.effect?.target?.closest('.lovea-hero-scene')).length`),0);
    assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`),false);
    results.push({reduced,heroAnimationCount:count,settledWithoutLoop:true});
  }
  fs.writeFileSync(dir+'/checks.json',JSON.stringify(results,null,2));console.log('PASS hero: two finite animations; reduced zero; settled no loop/overflow');
  ws.close();await fetch(base+'/json/close/'+tab.id);
})();
