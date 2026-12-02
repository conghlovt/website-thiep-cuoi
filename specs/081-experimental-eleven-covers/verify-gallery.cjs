const fs=require('fs');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
 const catalog=require('../../THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json'),changed=new Set(require('./changed-codes.json')),covers=require('./covers.json');
 const entries=covers.filter(e=>changed.has(e.code));
 const links=await Promise.all(entries.map(async e=>{const t=catalog.find(t=>t.originalSlug===e.slug),r=await fetch('http://127.0.0.1:5173'+t.thumbnailUrl);const bytes=(await r.arrayBuffer()).byteLength;if(!r.ok||!r.headers.get('content-type')?.startsWith('image/')||bytes<2000)throw Error(e.code+' thumbnail failed');return {code:e.code,url:t.thumbnailUrl,status:r.status,bytes}}));
 const previews=await Promise.all(covers.map(async e=>{const url='http://127.0.0.1:5173/legacy/cinelove/cinelove.me/template/'+e.slug+'/preview.html';const r=await fetch(url,{method:'HEAD'});if(!r.ok)throw Error(e.code+' preview failed');return {code:e.code,status:r.status}}));
 await ensureChrome();const base=`http://127.0.0.1:${CDP_PORT}`,tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json(),ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
 const gallery=[];
 for(const [code,width,height]of [['CL157',1440,1000],['CL148',390,844]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await send('Page.navigate',{url:'http://127.0.0.1:5173/mau-thiep/cinelove?q=CL-'+code.slice(2).padStart(3,'0')});
  const url=links.find(e=>e.code===code).url;
  for(let i=0;i<240;i++){if(await run(`location.pathname.includes('/mau-thiep/') && !!document.querySelector('img[src="${url}"]')`))break;await new Promise(r=>setTimeout(r,100))}
  await run(`document.documentElement.style.scrollBehavior='auto';document.querySelector('img[src="${url}"]')?.scrollIntoView({block:'center',behavior:'instant'})`);
  await new Promise(r=>setTimeout(r,500));
  for(let i=0;i<100;i++){if(await run(`document.querySelector('img[src="${url}"]')?.naturalWidth>0`))break;await new Promise(r=>setTimeout(r,50))}
  const item=await run(`(()=>{const e=document.querySelector('img[src="${url}"]');return e&&{src:e.getAttribute('src'),loaded:e.complete&&e.naturalWidth>0,width:e.naturalWidth,height:e.naturalHeight,objectFit:getComputedStyle(e).objectFit}})()`);
  if(!item?.loaded)throw Error(code+' gallery image not loaded');
  const screenshot=await send('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync('specs/081-experimental-eleven-covers/gallery-'+code+'.jpg',Buffer.from(screenshot.data,'base64'));gallery.push({code,...item});
 }
 fs.writeFileSync('specs/081-experimental-eleven-covers/gallery-verification.json',JSON.stringify({links,previews,gallery},null,2));
 console.log('PASS',links.length,'thumbnails,',previews.length,'preview links; gallery desktop/mobile');ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exit(1)});
