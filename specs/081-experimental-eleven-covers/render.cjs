const fs=require('fs');const{ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`,t=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json(),w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>w.onopen=r);let id=0,p=new Map();w.onmessage=e=>{const m=JSON.parse(e.data);p.get(m.id)?.(m.result);p.delete(m.id)};const send=(method,params={})=>new Promise(r=>{p.set(++id,r);w.send(JSON.stringify({id,method,params}))});const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r?.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r?.result?.value};
await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});const results=[];const mode=process.argv[2]||'mobile',width=mode==='desktop'?1440:mode==='narrow'?320:390,height=mode==='desktop'?1000:844;
await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
fs.mkdirSync(`specs/081-experimental-eleven-covers/${mode}`,{recursive:true});
for(const e of require('./inventory.json')){
 if(process.argv[3]&&e.code!==process.argv[3])continue;
 await send('Page.navigate',{url:`http://127.0.0.1:5173/legacy/cinelove/cinelove.me/template/${e.slug}/preview.html?rev=avant-1&open=true`});
 for(let n=0;n<240;n++){if(await run(`location.pathname.includes('/${e.slug}/')&&!!document.querySelector('[data-v5-cover="${e.code}"]')`))break;await new Promise(r=>setTimeout(r,50))}
 await run(`Promise.all([document.fonts.load('18px "Quartet Serif"').catch(()=>[]),...[...document.querySelectorAll('[data-v5-cover] img')].map(i=>i.decode().catch(()=>{}))])`);
 const measure=`(()=>{const cover=document.querySelector('[data-v5-cover]'),paper=cover.querySelector('.v5-paper'),p=paper.getBoundingClientRect();return {hidden:cover.hidden,fonts:document.fonts.check('18px "Quartet Serif"'),images:[...cover.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0),paper:{x:p.x,y:p.y,width:p.width,height:p.height},copies:[...cover.querySelectorAll('[data-copy-key]')].map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el),l=el.firstElementChild||el;return {key:el.dataset.copyKey,text:el.textContent,font:parseFloat(s.fontSize),overflow:l.scrollWidth>el.clientWidth+2||l.scrollHeight>el.clientHeight+2,rect:{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}}})}})()`;
 let normal=await run(measure);
 for(let retry=0;retry<2&&(!normal.fonts||!normal.images);retry++){
  await send('Page.reload',{ignoreCache:true});await new Promise(r=>setTimeout(r,600));
  for(let n=0;n<200;n++){if(await run(`!!document.querySelector('[data-v5-cover="${e.code}"]')`))break;await new Promise(r=>setTimeout(r,50))}
  await run(`Promise.all([document.fonts.load('18px "Quartet Serif"').catch(()=>[]),...[...document.querySelectorAll('[data-v5-cover] img')].map(i=>i.decode().catch(()=>{}))])`);normal=await run(measure);
 }
 if(!normal.fonts||!normal.images)throw Error(e.code+' assets did not load');
 let shot=await send('Page.captureScreenshot',{format:'jpeg',quality:90});fs.writeFileSync(`specs/081-experimental-eleven-covers/${mode}/${e.code}.jpg`,Buffer.from(shot.data,'base64'));
 if(mode==='desktop'){
 const clip=await run(`(()=>{const r=document.querySelector('.v5-paper').getBoundingClientRect(),w=Math.max(r.width+20,(r.height+20)*1000/1470),h=w*1470/1000;return {x:r.x+r.width/2-w/2,y:Math.max(0,r.y+r.height/2-h/2),width:w,height:h,scale:1}})()`);
 shot=await send('Page.captureScreenshot',{format:'jpeg',quality:94,clip});fs.writeFileSync(`THIEP_CUOI_ONL/frontend/public/images/covers/v5/${e.code}/preview.jpg`,Buffer.from(shot.data,'base64'));
 }
 await run(`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:data',{detail:{guest:'Gia đình Anh Nguyễn Hoàng Minh và Chị Trần Thùy Dương'}}))`);
 const long=await run(measure);shot=await send('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync(`specs/081-experimental-eleven-covers/${mode}/${e.code}-long.jpg`,Buffer.from(shot.data,'base64'));
 results.push({code:e.code,normal,long});console.log(e.code,normal.copies.map(c=>c.key+':'+c.text).join(' | '),long.copies.filter(c=>c.overflow).map(c=>c.key));
}
const destination=`specs/081-experimental-eleven-covers/${mode}-audit.json`;const complete=process.argv[3]&&fs.existsSync(destination)?JSON.parse(fs.readFileSync(destination,'utf8')).filter(e=>e.code!==process.argv[3]).concat(results):results;fs.writeFileSync(destination,JSON.stringify(complete,null,2));w.close();await fetch(base+'/json/close/'+t.id)})();
