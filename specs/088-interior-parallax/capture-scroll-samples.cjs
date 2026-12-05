const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
  await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`,tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));await send('Page.enable');await send('Page.bringToFront');
  for(const reduced of [false,true]){
    const dir=`specs/088-interior-parallax/evidence/scroll-${reduced?'reduced':'normal'}`;fs.mkdirSync(dir,{recursive:true});
    await send('Emulation.setDeviceMetricsOverride',{width:1000,height:760,mobile:false,deviceScaleFactor:1});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});await send('Page.navigate',{url:'http://127.0.0.1:5173/'});
    for(let n=0;n<150;n++){if(await run(`!!document.querySelector('.lovea-parallax-stage')`))break;await pause(40)}await run('document.fonts.ready');
    const start=await run(`scrollY+document.querySelector('.lovea-parallax-stage').getBoundingClientRect().top-250`);await run(`scrollTo({top:${start},behavior:'instant'})`);await pause(150);await run(`Promise.all([...document.querySelectorAll('.lovea-gallery img')].map(e=>e.decode().catch(()=>{})))`);
    const rows=[],frames=[];
    for(let n=0;n<9;n++){
      await run(`scrollTo({top:${start+Math.min(n,7)*20},behavior:'instant'})`);await pause(n===8?250:70);
      const state=await run(`({scrollY,stageTop:document.querySelector('.lovea-parallax-stage').getBoundingClientRect().top,offset:document.querySelector('.lovea-parallax-stage').style.getPropertyValue('--parallax-offset'),layers:[...document.querySelectorAll('.lovea-gallery-sheet')].map(e=>getComputedStyle(e).translate)})`);
      const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync(`${dir}/frame-${String(n).padStart(2,'0')}.jpg`,Buffer.from(shot.data,'base64'));frames.push(shot.data);rows.push({frame:n,...state});
    }
    fs.writeFileSync(dir+'/report.json',JSON.stringify({method:'Nine controlled scroll-position samples at20px increments; final sample held250ms. Evidence of scroll-linked positions, not continuous FPS measurement.',reducedMotion:reduced,viewport:{width:1000,height:760},rows},null,2));
    await send('Page.navigate',{url:'about:blank'});await send('Emulation.setDeviceMetricsOverride',{width:1500,height:1200,mobile:false,deviceScaleFactor:1});
    const html=`<style>*{box-sizing:border-box}body{margin:0;background:#fbf7f3;display:grid;grid-template-columns:repeat(3,500px)}figure{margin:0;width:500px;height:400px}figcaption{height:20px;font:12px sans-serif;color:#7a1027;padding:3px 8px}img{width:500px;height:380px;display:block}</style>${frames.map((data,n)=>`<figure><figcaption>${n===0?'Before':n===8?'Settled':'Scroll '+n} · ${reduced?'reduced':'normal'}</figcaption><img src="data:image/jpeg;base64,${data}"></figure>`).join('')}`;
    await run(`document.body.innerHTML=${JSON.stringify(html)}`);await run(`Promise.all([...document.images].map(e=>e.decode()))`);const board=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(dir+'/filmstrip.png',Buffer.from(board.data,'base64'));
    console.log(dir,rows[0].layers,rows[7].layers);
  }
  ws.close();await fetch(base+'/json/close/'+tab.id);
})();
