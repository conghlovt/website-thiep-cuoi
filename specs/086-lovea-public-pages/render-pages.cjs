const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
const output='specs/086-lovea-public-pages/evidence';
(async()=>{
  await ensureChrome(); const base=`http://127.0.0.1:${CDP_PORT}`;
  const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  await send('Page.enable');await send('Runtime.enable');await send('Page.bringToFront');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  fs.mkdirSync(output,{recursive:true});const rows=[];
  const debug = process.argv.includes('--pricing');
  for(const width of (debug ? [390] : [1440,390,320]))for(const route of (debug ? ['bang-gia'] : ['ve-lovea','mau-thiep','bang-gia','ho-tro','dang-nhap','dang-ky'])){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width<600,deviceScaleFactor:1});
    await send('Page.navigate',{url:'http://127.0.0.1:5173/'+route});
    for(let n=0;n<200;n++){if(await run(`!!document.querySelector('.lovea-public-page h1')`))break;await pause(40)}
    await run('document.fonts.ready');await pause(200);
    let shot=await send('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync(`${output}/${route}-${width}-top.jpg`,Buffer.from(shot.data,'base64'));
    await run(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=650){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));scrollTo(0,0)})()`);
    const state=await run(`({title:document.title,heading:document.querySelector('h1')?.innerText,height:document.documentElement.scrollHeight,innerWidth,visualWidth:visualViewport.width,headerWidth:document.querySelector('header').getBoundingClientRect().width,menuRight:document.querySelector('.lovea-menu-button').getBoundingClientRect().right,overflow:document.documentElement.scrollWidth>innerWidth,nav:[...document.querySelectorAll('.lovea-desktop-nav a')].map(a=>({text:a.innerText,href:a.getAttribute('href'),active:a.getAttribute('aria-current')})),broken:[...document.querySelectorAll('.lovea-public-page img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),fonts:document.fonts.check('400 32px "Lovea Display"')})`);
    shot=await send('Page.captureScreenshot',{format:'jpeg',quality:85,captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.min(state.height,24000),scale:1}});fs.writeFileSync(`${output}/${route}-${width}-full.jpg`,Buffer.from(shot.data,'base64'));
    rows.push({route,width,...state});console.log(route,width,state.overflow?'OVERFLOW':'ok',state.height);
    if(debug) console.log(await run(`({clientWidth:document.documentElement.clientWidth,visual:visualViewport.width,wide:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>400).map(e=>({tag:e.tagName,cl:e.className,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,width:getComputedStyle(e).width,overflow:getComputedStyle(e).overflow})).slice(-35)})`));
  }
  fs.writeFileSync(output+(debug?'/pricing-debug.json':'/renders.json'),JSON.stringify({rows,errors},null,2));ws.close();await fetch(base+'/json/close/'+tab.id);
})();
