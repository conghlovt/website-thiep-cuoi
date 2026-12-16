const fs=require('node:fs'),path=require('node:path');
process.env.QA_ORIGIN='http://localhost:5183';
(async()=>{
 const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect();
 const results=[];
 try{
  await b.viewport(1440,1000);await b.navigate('/mau-thiep');
  const templates=(await b.run(`(async()=>{const {getAllTemplates}=await import('/src/services/catalogService.ts');return getAllTemplates().map(t=>({id:t.id,slug:t.originalSlug,code:t.referenceCode||t.code}))})()`)).filter(t=>!process.env.QA_TEMPLATE_IDS||process.env.QA_TEMPLATE_IDS.split(',').includes(t.id));
  for(const [index,template] of templates.entries()){
   const started=Date.now();
   try{
    await b.run(`(()=>{history.pushState(null,'','/mau-thiep?q='+encodeURIComponent(${JSON.stringify(template.code)}));dispatchEvent(new PopStateEvent('popstate'))})()`);
    const selector='[data-template-id="'+template.id+'"] .card-preview-trigger';
    await b.until(`!!document.querySelector(${JSON.stringify(selector)})`);
    await b.hover(selector);await b.wait(150);
    await b.run(`document.querySelector(${JSON.stringify(selector)}).click()`);
    await b.until(`!!document.querySelector('[data-card-preview-frame]')`);
    let openingScroll=0;
    for(let poll=0;poll<300;poll++){
     const state=await b.run(`(()=>{const c=document.querySelector('[data-card-preview]:not([data-card-preview=CLOSED])'),f=c?.querySelector('iframe'),d=f?.contentDocument,r=d?.querySelector('[data-autoscroll-root],[data-cd-scroll-container]')||d?.scrollingElement;return {phase:c?.dataset.cardPreview,top:r?.scrollTop||0}})()`);
     if(state.phase==='OPENING')openingScroll=Math.max(openingScroll,state.top);
     if(['PREVIEWING','PAUSED','ERROR'].includes(state.phase))break;
     await b.wait(70);
    }
    const status=await b.run(`(()=>{const c=document.querySelector('[data-card-preview]:not([data-card-preview=CLOSED])'),d=c?.querySelector('iframe')?.contentDocument;return {phase:c?.dataset.cardPreview,nodes:d?.querySelectorAll('[data-node-id]').length||0,fonts:d?.fonts.status,closedCover:d?.querySelector('[data-v5-cover]')?.hidden===false,frames:document.querySelectorAll('[data-card-preview-frame]').length}})()`);
    const ok=['PREVIEWING','PAUSED'].includes(status.phase)&&!status.closedCover&&openingScroll===0&&status.frames===1;
    results.push({...template,...status,openingScroll,ok,ms:Date.now()-started});
   }catch(e){results.push({...template,ok:false,error:e.message,ms:Date.now()-started});}
   if((index+1)%10===0)console.log(`${index+1}/${templates.length}, failures=${results.filter(r=>!r.ok).length}`);
   fs.writeFileSync(path.join(__dirname,process.env.QA_RESULT||'all-templates-results.json'),JSON.stringify({total:templates.length,passed:results.filter(r=>r.ok).length,results},null,2));
  }
  console.log(JSON.stringify({total:results.length,passed:results.filter(r=>r.ok).length,failed:results.filter(r=>!r.ok)}));
  if(results.some(r=>!r.ok))process.exitCode=1;
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
