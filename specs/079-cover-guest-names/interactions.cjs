const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
 await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`,tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json(),ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const guest='Gia đình Anh Nguyễn Hoàng Minh và Chị Trần Thùy Dương';
 const entries=JSON.parse(fs.readFileSync('specs/079-cover-guest-names/covers.json','utf8')).filter(e=>['CL164','CL17','CL39','CL149','CL46','CL35','CL122','CL129','CL153','CL83'].includes(e.code));
 const result=[];await send('Page.enable');
 for(const [index,e] of entries.entries()){
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,mobile:true,deviceScaleFactor:1});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:index%2?'reduce':'no-preference'}]});
  const alias=['khach','guest','to'][index%3];
  await send('Page.navigate',{url:`http://127.0.0.1:5173/legacy/cinelove/cinelove.me/template/${e.slug}/preview.html?${alias}=${encodeURIComponent(guest)}`});
  for(let n=0;n<200;n++){if(await run(`location.pathname.includes('/${e.slug}/') && !!document.querySelector('[data-copy-key="guest"],[data-cl-cover-role="guest"]')`))break;await wait(50)}
  await run(`Promise.race([Promise.all([document.fonts.ready,...[...document.querySelectorAll('[data-v5-cover] img,#cl-bespoke-entry-cover img')].map(i=>i.decode().catch(()=>{}))]),new Promise(r=>setTimeout(r,8000))])`);
  await wait(300);
  const before=await run(`(()=>{const g=document.querySelector('[data-copy-key="guest"],[data-cl-cover-role="guest"]'),r=g.getBoundingClientRect(),s=getComputedStyle(g),b=document.querySelector('.v5-open');return {text:g.textContent,font:parseFloat(s.fontSize),visible:r.width>0&&r.height>0,inViewport:r.y>=0&&r.bottom<=innerHeight,overflow:g.scrollHeight>g.clientHeight+2||g.scrollWidth>g.clientWidth+2,scrollY,button:b&&{x:b.getBoundingClientRect().x+b.getBoundingClientRect().width/2,y:b.getBoundingClientRect().y+b.getBoundingClientRect().height/2}}})()`);
  if(before.text!==guest||!before.visible||!before.inViewport||before.overflow||before.font<12)throw Error(e.code+' guest '+JSON.stringify(before));
  const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:85});fs.mkdirSync('specs/079-cover-guest-names/narrow-long',{recursive:true});fs.writeFileSync('specs/079-cover-guest-names/narrow-long/'+e.code+'.jpg',Buffer.from(shot.data,'base64'));
  let after=null;
  if(before.button){
   await run(`window.__guestOpenEvents=0;document.addEventListener('cl:cover-open',()=>window.__guestOpenEvents++);document.querySelector('.v5-open').focus()`);
   if(e.code==='CL122'){await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:before.button.x,y:before.button.y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await send('Emulation.setTouchEmulationEnabled',{enabled:false})}
   else if(index%3===0){await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})}
   else if(index%3===1){await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32})}
   else{await send('Input.dispatchMouseEvent',{type:'mousePressed',x:before.button.x,y:before.button.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:before.button.x,y:before.button.y,button:'left',clickCount:1})}
   for(let n=0;n<240;n++){if(await run(`document.querySelector('[data-v5-cover]').hidden`))break;await wait(50)}
   after=await run(`(()=>{const r=document.querySelector('[data-v5-cover]'),c=document.getElementById('root-page-container');return {hidden:r.hidden,openEvents:window.__guestOpenEvents,pending:document.documentElement.dataset.v5Pending||null,panels:document.querySelectorAll('[data-v5-panel]').length,canvasInert:c?.inert,canvasOpacity:c&&getComputedStyle(c).opacity,focusOnHiddenCover:r.contains(document.activeElement)}})()`);
   if(!after.hidden||after.pending||after.panels||after.canvasInert||after.focusOnHiddenCover)throw Error(e.code+' opening '+JSON.stringify(after));
  }
  result.push({code:e.code,alias,reducedMotion:!!(index%2),before,after});console.log(e.code,'PASS');
 }
 // Parent URL supplies personalization to the same-origin preview iframe.
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,mobile:false,deviceScaleFactor:1});
 await send('Page.navigate',{url:'http://127.0.0.1:5173/template/thiep-cuoi-122/preview?khach='+encodeURIComponent('Anh Minh & Chị Lan')});
 let parentGuest='';for(let n=0;n<240;n++){parentGuest=await run(`document.querySelector('iframe')?.contentDocument?.querySelector('[data-copy-key="guest"]')?.textContent`);if(parentGuest==='Anh Minh & Chị Lan')break;await wait(100)}
 if(parentGuest!=='Anh Minh & Chị Lan')throw Error('Parent query not forwarded: '+parentGuest);
 fs.writeFileSync('specs/079-cover-guest-names/interactions.json',JSON.stringify({result,parentGuest},null,2));
 ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exit(1)});
