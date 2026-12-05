const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {ensureChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
const root=path.resolve('THIEP_CUOI_ONL/fe/web'),out=path.join(root,'public/images/interiors');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'src/services/fullTemplateCatalog.json'),'utf8'));
const requested=process.argv.slice(2).map(code=>'thiep-cuoi-'+Number(code));
const rows=catalog.filter(row=>!requested.length||requested.includes(row.originalSlug));
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await ensureChrome();fs.mkdirSync(out,{recursive:true});
  const base=`http://127.0.0.1:${CDP_PORT}`;let next=0;
  const evidence=[];
  async function worker(){
    const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
    const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
    let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
    const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
    const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r?.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r?.result?.value};
    await send('Page.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['*.mp3','*.wav','*.ogg','*.m4a']});await send('Emulation.setDeviceMetricsOverride',{width:390,height:700,mobile:true,deviceScaleFactor:1});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    while(next<rows.length){
      const row=rows[next++],slug=row.originalSlug;
      try{
        await send('Page.navigate',{url:'http://127.0.0.1:5173'+row.demoUrl});
        await pause(180);
        for(let n=0;n<150;n++){if(await run(`document.readyState==='complete'&&!!document.querySelector('#root-page-container, #app-view-index, .pc-content')`))break;await pause(40)}
        let state=await run(`(async()=>{
          const runtime=await import('/src/features/invitation/templateDomSync.ts');
          runtime.cleanTemplateWatermarks(document);
          runtime.dismissFullscreenOpeningImmediately(document);
          runtime.setupCineLoveCinematicReveals(document,false,${JSON.stringify(slug)},true);
          const root=runtime.getTemplateScrollRoot(document);root.scrollTop=0;
          document.querySelectorAll('audio,video').forEach(e=>{e.muted=true;e.pause()});
          const style=document.createElement('style');style.textContent='*{animation:none!important;transition:none!important;caret-color:transparent!important}::-webkit-scrollbar{display:none!important}.audio-toggle,.v5-replay,[data-v5-replay]{display:none!important}';document.head.append(style);
          await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3500))]);
          const visible=[...document.images].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<700&&r.width>0});
          await Promise.race([Promise.all(visible.map(e=>e.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,4500))]);
          return {coverHidden:!document.querySelector('[data-v5-cover]')||document.querySelector('[data-v5-cover]').hidden||getComputedStyle(document.querySelector('[data-v5-cover]')).display==='none',visibleImages:visible.length,loadedImages:visible.filter(e=>e.naturalWidth>0).length,text:document.body.innerText.replace(/\\s+/g,' ').slice(0,140)};
        })()`);
        if(!state.coverHidden){
          // Some covers deliberately require real activation. Exercise them in QA only;
          // never weaken their opening guard in the application.
          await send('Page.bringToFront');
          const point=await run(`(()=>{const e=document.querySelector('[data-v5-cover] .v5-open, [data-v5-cover] button');if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
          if(!point)throw Error('No cover activation control');
          await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
          for(let n=0;n<70;n++){if(await run(`document.querySelector('[data-v5-cover]').hidden`)){state.coverHidden=true;break}await pause(60)}
          await run(`(async()=>{const r=await import('/src/features/invitation/templateDomSync.ts');r.getTemplateScrollRoot(document).scrollTop=0;document.querySelectorAll('audio,video').forEach(e=>{e.muted=true;e.pause()})})()`);
        }
        if(!state.coverHidden)throw Error('Cover not hidden after activation');
        await pause(120);
        const captureHeight=slug==='thiep-cuoi-74'?600:700;
        const shot=await send('Page.captureScreenshot',{format:'webp',quality:85,captureBeyondViewport:false,clip:{x:0,y:0,width:390,height:captureHeight,scale:1}});
        const buffer=Buffer.from(shot.data,'base64');fs.writeFileSync(path.join(out,slug+'.webp'),buffer);
        const original=path.join(root,'public',new URL(row.demoUrl,'http://localhost').pathname.replace(/^\//,''));
        evidence.push({slug,demoUrl:row.demoUrl,asset:'/images/interiors/'+slug+'.webp',captureHeight,bytes:buffer.length,sha256:sha(buffer),sourceSha256:fs.existsSync(original)?sha(fs.readFileSync(original)):null,...state});
        console.log(slug,buffer.length,state.loadedImages+'/'+state.visibleImages);
      }catch(error){evidence.push({slug,error:String(error)});console.log('FAIL',slug,String(error))}
    }
    ws.close();await fetch(base+'/json/close/'+tab.id);
  }
  await Promise.all([worker(),worker()]);
  let previous=[];const file='specs/088-interior-parallax/interior-manifest.json';if(fs.existsSync(file))previous=JSON.parse(fs.readFileSync(file,'utf8')).rows;
  const merged=new Map(previous.map(row=>[row.slug,row]));for(const row of evidence)merged.set(row.slug,row);
  fs.writeFileSync(file,JSON.stringify({conditions:'Actual original demo documents,390x700,reduced motion,cover dismissed immediately,muted; WebP viewport screenshots; no source data modified',rows:[...merged.values()].sort((a,b)=>a.slug.localeCompare(b.slug))},null,2));
  if(evidence.some(row=>row.error))process.exitCode=1;
})();
