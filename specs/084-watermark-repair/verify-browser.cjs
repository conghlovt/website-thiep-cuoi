const fs=require('fs');
const dir='specs/084-watermark-repair', findings=require('../083-full-watermark-audit/findings.json'), replacements=require('./replacements.json');
findings.push({...findings.find(a=>a.id===2733),id:'2733-shared-88',aliases:['/legacy/cinelove/inpainted/f58857baa8318aea7d553d66.webp'],placements:[{code:'CL-088',slug:'thiep-cuoi-88',node:'Y2dFLvsetL'}]});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const tab=await(await fetch('http://127.0.0.1:9333/json/new?about:blank',{method:'PUT'})).json(), ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map;
 ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
 const point=async selector=>run(`(()=>{const f=document.querySelector('iframe'),e=f.contentDocument.querySelector(${JSON.stringify(selector)});if(!e)return null;const r=e.getBoundingClientRect(),p=f.getBoundingClientRect();return {x:p.x+(r.x+r.width/2)*p.width/f.clientWidth,y:p.y+(r.y+r.height/2)*p.height/f.clientHeight}})()`);
 const click=async p=>{if(!p)return;await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1})};
 await send('Page.enable');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 const allSlugs=[...new Set(findings.flatMap(a=>a.placements.map(p=>p.slug)))], slugs=process.argv.length>2?process.argv.slice(2):allSlugs;
 const rows=process.argv.length>2&&fs.existsSync(dir+'/browser-checks.json')?JSON.parse(fs.readFileSync(dir+'/browser-checks.json')).filter(r=>!slugs.includes(r.slug)):[];fs.mkdirSync(dir+'/verified',{recursive:true});
 for(const slug of slugs)for(const width of [390,1440]){
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,mobile:width<600,deviceScaleFactor:1});
  await send('Page.navigate',{url:'http://127.0.0.1:5173/template/'+slug+'/preview?verify=084-final'});
  let ready=false;for(let i=0;i<350;i++){ready=await run(`location.pathname.includes('/${slug}/')&&document.querySelector('iframe')?.classList.contains('opacity-100')&&!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-node-id]')`);if(ready)break;await pause(70)}
  if(!ready)throw Error(slug+' not ready');
  const row={slug,width,opening:'no separate cover',nodes:[]};
  const open='[data-v5-cover]:not([hidden]) .v5-open';const p=await point(open);
  if(p){
   if(width===1440){await run(`document.querySelector('iframe').contentDocument.querySelector(${JSON.stringify(open)}).focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});row.opening='Enter';}
   else{await click(p);row.opening='pointer';}
   for(let n=0;n<120;n++){if(await run(`document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`))break;await pause(80)}
   row.opened=await run(`document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]').hidden`);
   if(!row.opened)throw Error(slug+' cover did not finish');
  }
  await pause(300);
  row.wrapperBrand=await run(`document.body.innerText.includes('CineLove')`);
  for(const asset of findings.filter(a=>a.placements.some(p=>p.slug===slug))){
   const urls=[...new Set(asset.aliases.map(a=>replacements[a]).filter(Boolean))];
   for(const placement of [...new Map(asset.placements.filter(p=>p.slug===slug).map(p=>[p.node,p])).values()]){
    const selector='[data-node-id="'+placement.node+'"]';
    await run(`document.querySelector('iframe').contentDocument.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);await pause(700);
    const thumbSelector=await run(`(()=>{const n=document.querySelector('iframe').contentDocument.querySelector(${JSON.stringify(selector)}),urls=${JSON.stringify(urls)},thumb=[...n.querySelectorAll('button img')].find(i=>urls.includes(i.getAttribute('src')));if(!thumb)return null;thumb.setAttribute('data-qa-084-thumb','true');thumb.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});return '[data-qa-084-thumb="true"]'})()`);
    if(thumbSelector){await click(await point(thumbSelector));await pause(650);}
    const state=await run(`(()=>{const n=document.querySelector('iframe').contentDocument.querySelector(${JSON.stringify(selector)}),d=n.ownerDocument,w=d.defaultView;return {images:[...n.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0})),backgrounds:[n,...n.querySelectorAll('*')].flatMap(e=>[...w.getComputedStyle(e).backgroundImage.matchAll(/url\\(["']?(.*?)["']?\\)/g)].map(m=>m[1]))}})()`);
    const shown=[...state.images.map(i=>i.src),...state.backgrounds.map(u=>u.replace('http://127.0.0.1:5173',''))];
    const repaired=shown.some(u=>urls.includes(u));if(!repaired)throw Error(slug+' '+asset.id+' repaired image missing '+JSON.stringify(shown));
    const bad=shown.filter(u=>Object.hasOwn(replacements,u));if(bad.length)throw Error('Old image active '+JSON.stringify(bad));
    const file=placement.code+'-'+asset.id+'-'+placement.node+'-'+width+'.jpg';const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:94});fs.writeFileSync(dir+'/verified/'+file,Buffer.from(shot.data,'base64'));
    const result={asset:asset.id,node:placement.node,file,repaired,...state};
    if(thumbSelector){
     const full=selector+' .photo-gallery-wrapper button[aria-label="Xem toàn màn hình"]';const fp=await point(full);
     if(fp){
      await click(fp);await pause(350);
      result.lightbox=await run(`(()=>{const i=document.querySelector('iframe').contentDocument.querySelector('[data-cl-gallery-lightbox-img]');return i?{src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0}:null})()`);
      if(!result.lightbox?.loaded||!urls.includes(result.lightbox.src))throw Error(slug+' '+asset.id+' lightbox uses wrong/unloaded image');
      const lbshot=await send('Page.captureScreenshot',{format:'jpeg',quality:94});fs.writeFileSync(dir+'/verified/lightbox-'+file,Buffer.from(lbshot.data,'base64'));
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
     }
    }
    row.nodes.push(result);
    await run(`document.querySelector('iframe').contentDocument.querySelector('[data-qa-084-thumb]')?.removeAttribute('data-qa-084-thumb')`);
   }
  }
  rows.push(row);fs.writeFileSync(dir+'/browser-checks.json',JSON.stringify(rows,null,2));console.log(slug,width,row.opening,row.nodes.length,'repaired nodes');
 }
 ws.close();await fetch('http://127.0.0.1:9333/json/close/'+tab.id);
})();
