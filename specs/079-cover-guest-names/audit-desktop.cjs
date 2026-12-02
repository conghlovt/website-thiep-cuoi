const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
 await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`;
 const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
 const entries=JSON.parse(fs.readFileSync('specs/079-cover-guest-names/covers.json','utf8'));const result=[];
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,mobile:false,deviceScaleFactor:1});
 for(const entry of entries){
  await send('Page.navigate',{url:`http://127.0.0.1:5173/legacy/cinelove/cinelove.me/template/${entry.slug}/preview.html?guest-audit=after-desktop`});
  for(let i=0;i<200;i++){if(await run(`location.pathname.includes('/${entry.slug}/') && !!document.querySelector('[data-v5-cover="${entry.code}"],#cl-bespoke-entry-cover')`))break;await new Promise(r=>setTimeout(r,50))}
  await run(`Promise.race([Promise.all([document.fonts.ready,...[...document.querySelectorAll('[data-v5-cover] img,#cl-bespoke-entry-cover img')].map(i=>i.decode().catch(()=>{}))]),new Promise(r=>setTimeout(r,8000))])`);
  const measure=`(()=>{const e=document.querySelector('[data-copy-key="guest"],[data-cl-cover-role="guest"]');if(!e)return {exists:false};const r=e.getBoundingClientRect(),s=getComputedStyle(e),label=e.firstElementChild||e;return {exists:true,text:e.textContent,visible:r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.9,font:parseFloat(s.fontSize),overflow:label.scrollWidth>e.clientWidth+2||label.scrollHeight>e.clientHeight+2,rect:{x:r.x,y:r.y,width:r.width,height:r.height}}})()`;
  const normal=await run(measure);
  const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(`specs/079-cover-guest-names/after-desktop/${entry.code}.jpg`,Buffer.from(shot.data,'base64'));

  if(JSON.parse(fs.readFileSync('specs/079-cover-guest-names/changed-codes.json','utf8')).includes(entry.code)){
   const clip=await run(`(()=>{const e=document.querySelector('.v5-stage,.cl-ec-book-scene'),r=e.getBoundingClientRect(),w=Math.max(r.width+24,(r.height+24)*1000/1470),h=w*1470/1000;return {x:Math.max(0,r.x+r.width/2-w/2),y:Math.max(0,r.y+r.height/2-h/2),width:w,height:h,scale:1}})()`);
   const thumb=await send('Page.captureScreenshot',{format:'jpeg',quality:92,clip});
   const dir='THIEP_CUOI_ONL/frontend/public/images/covers/'+(entry.profile?'v5/':'bespoke/')+entry.code;
   fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/preview.jpg',Buffer.from(thumb.data,'base64'));
  }
  let personal=null,long=null;
  if(entry.profile&&normal.exists){
   await run(`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:data',{detail:{guest:'Anh Minh & Chị Lan'}}))`);personal=await run(measure);
   await run(`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:data',{detail:{guest:'Gia đình Anh Nguyễn Hoàng Minh và Chị Trần Thùy Dương'}}))`);long=await run(measure);
  }
  const longShot=await send('Page.captureScreenshot',{format:'jpeg',quality:80});fs.mkdirSync('specs/079-cover-guest-names/long-desktop',{recursive:true});fs.writeFileSync('specs/079-cover-guest-names/long-desktop/'+entry.code+'.jpg',Buffer.from(longShot.data,'base64'));
  result.push({code:entry.code,slug:entry.slug,normal,personal,long});console.log(entry.code,JSON.stringify({exists:normal.exists,visible:normal.visible,personalFont:personal?.font,longFont:long?.font,longOverflow:long?.overflow}));
 }
 fs.writeFileSync('specs/079-cover-guest-names/desktop-audit.json',JSON.stringify(result,null,2));ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exit(1)});
