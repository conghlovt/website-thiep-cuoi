const fs=require('node:fs'),path=require('node:path');
process.env.QA_ORIGIN='http://localhost:5183';process.env.QA_BROWSER=process.env.CAPTURE_SLUGS?'chrome':'edge';
(async()=>{const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect(),results=[],reportPath=path.join(__dirname,process.env.CAPTURE_SLUGS?'interior-target-results.json':'interior-results.json');try{
 await b.viewport(500,735);await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.navigate('/mau-thiep');
 const allTemplates=await b.run(`(async()=>{const {getAllTemplates}=await import('/src/services/catalogService.ts');return getAllTemplates().map(t=>({slug:t.originalSlug,demoUrl:t.demoUrl}));})()`);
 const templates=allTemplates.filter(template=>!process.env.CAPTURE_SLUGS||process.env.CAPTURE_SLUGS.split(',').includes(template.slug));
 const out=path.resolve('THIEP_CUOI_ONL/fe/web/public/images/template-interiors');fs.mkdirSync(out,{recursive:true});
 for(const template of templates){
  const file=path.join(out,template.slug+'.webp');
  
  try{
   await b.navigate(template.demoUrl,'!!document.querySelector("[data-node-id]")');
   const metadata=await b.run(`(async()=>{const bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts'),dom=await import('/src/features/invitation/templateDomSync.ts'),auto=await import('/src/features/lovea-editor/loveaAutosave.ts');await document.fonts.ready;const nodes=bridge.scanLoveaNodes(document);bridge.applyDesignStateToCanvas(document,{}, {...auto.createDefaultPageSettings({name:'Preview'}),openingEffect:'direct',autoScroll:false},true,nodes);dom.stopMotionDemo(document);const sourceAction=document.querySelector('[data-v5-cover] .v5-open,[data-cl-collection-cover],.core-cover');if(sourceAction)sourceAction.click();else dom.triggerOpenEnvelope(document);for(const cover of document.querySelectorAll('[data-v5-cover],[data-cl-entry-cover],.core-cover,.slr-root,.ip-opening-container,.animated-image-overlay,.animated-background,.animated-image-container,.photobooth-opening,.opening-envelope-splash,.card-opening-overlay,.card-opening-container,.canvas-sliding-door--overlay,.envelope-modal-backdrop')){cover.hidden=true;cover.style.setProperty('display','none','important');}const page=document.getElementById('root-page-container');if(page){page.style.setProperty('display','block','important');page.style.setProperty('opacity','1','important');page.style.setProperty('visibility','visible','important');}const end=Math.max(0,...nodes.filter(n=>n.type==='envelope').map(n=>n.top+n.height));const photo=nodes.find(n=>n.type==='photo'&&n.top>end+30&&n.width>180&&n.height>180)||nodes.find(n=>n.type==='photo'&&n.width>180&&n.height>180);const root=dom.getTemplateScrollRoot(document);root.scrollTop=Math.max(0,(photo?.top||end)-36);return {photo:photo?.nodeId,top:root.scrollTop,nodes:nodes.length,coverFree:true};})()`);
   await b.run(`(()=>{for(const element of document.querySelectorAll('body *')){const box=element.getBoundingClientRect(),style=getComputedStyle(element);if(element.tagName==='BUTTON'||(style.position==='fixed'&&box.width<180&&box.height<180))element.style.setProperty('visibility','hidden','important');}})()`);
   await b.wait(800);
   const shot=await b.send('Page.captureScreenshot',{format:'webp',quality:84,fromSurface:true});fs.writeFileSync(file,Buffer.from(shot.data,'base64'));results.push({slug:template.slug,...metadata,bytes:fs.statSync(file).size});
  }catch(error){results.push({slug:template.slug,error:error.message});}
  fs.writeFileSync(reportPath,JSON.stringify(results,null,2));console.log(results.length+'/'+templates.length,template.slug,results.at(-1).error?'FAIL':'PASS');
 }
 if(results.some(r=>r.error))process.exitCode=1;
}finally{fs.writeFileSync(reportPath,JSON.stringify(results,null,2));await b.close();}})().catch(error=>{console.error(error);process.exitCode=1});
