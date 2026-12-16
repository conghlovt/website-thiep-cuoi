const fs=require('node:fs'),assert=require('node:assert/strict');process.env.QA_ORIGIN='http://127.0.0.1:5183';
(async()=>{const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect(),results=[];try{
for(const width of [1440,390,768]){
 await b.viewport(width,900,width===390);await b.send('Emulation.setTouchEmulationEnabled',{enabled:width===390});
 await b.navigate('/mau-thiep?q=L53','!!document.querySelector(".catalog-view-template")');await b.run(`document.querySelector('.catalog-view-template').click()`);await b.until(`document.querySelector('.card-live-detail')?.dataset.ready==='true'`,30000);
 await b.until(`document.querySelector('.card-interior-frame').contentDocument.fonts.check('36px "Lovea Envelope Serif"')`);
 const state=await b.run(`(()=>{const frame=document.querySelector('.card-interior-frame'),d=frame.contentDocument,e=d.querySelector('.l53-envelope-names');return {width:innerWidth,preview:'original',font:getComputedStyle(e).fontFamily,names:e.textContent,fonts:[...d.fonts].filter(f=>f.family.includes('Lovea Envelope Serif')).map(f=>f.status),stats:[...document.querySelectorAll('.template-details-stats dd')].map(e=>e.textContent),overflow:document.documentElement.scrollWidth>innerWidth+1,toolbar:document.querySelectorAll('.lovea-guest-tools').length,buttons:[...document.querySelectorAll('.template-details-actions button')].map(e=>({label:e.textContent,height:e.getBoundingClientRect().height}))}})()`);
 assert.ok(state.font.includes('Lovea Envelope Serif'));assert.ok(state.fonts.includes('loaded'));assert.equal(state.overflow,false);assert.equal(state.toolbar,0);assert.ok(state.stats.every(n=>Number(n.replaceAll('.',''))>0));assert.ok(state.buttons.every(b=>b.height>=44));
 let shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(__dirname+'/details-'+width+'.png',Buffer.from(shot.data,'base64'));
 await b.run(`document.querySelector('.card-live-detail>.card-preview-trigger').click()`);await b.until(`['OPENED','PREVIEWING','PAUSED'].includes(document.querySelector('.card-live-detail').dataset.livePreviewPhase)`,15000);
 await b.until(`document.querySelector('.card-interior-frame').contentDocument.querySelector('[data-l53-envelope]').hidden`);
 await b.run(`(async()=>{const {getTemplateScrollRoot}=await import('/src/features/invitation/templateDomSync.ts');window.__detailScrollRoot=getTemplateScrollRoot(document.querySelector('.card-interior-frame').contentDocument)})()`);
 await b.until(`window.__detailScrollRoot.scrollTop>0`);
 assert.equal(await b.run(`document.querySelectorAll('.card-live-transport').length`),1);state.originalPreviewOpensAndScrolls=true;
 await b.run(`document.querySelector('.card-live-transport').click()`);await b.wait(200);const before=await b.run(`window.__detailScrollRoot.scrollTop`);await b.wait(250);assert.equal(await b.run(`window.__detailScrollRoot.scrollTop`),before);state.pauseWorks=true;
 await b.run(`document.querySelector('.template-details-save button').click()`);await b.until(`!!document.querySelector('.template-details-save [role="status"]')`);state.saveFeedback=true;
 if(width===390){await b.run(`document.querySelector('.template-details-body').scrollTop=10000`);await b.wait(150);shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(__dirname+'/details-info-mobile.png',Buffer.from(shot.data,'base64'));}
 await b.run(`document.querySelector('.template-details-fullscreen').click()`);await b.until(`!!document.querySelector('.lovea-template-demo-modal')`);state.fullPreview=true;
 await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await b.until(`!!document.querySelector('.template-details-dialog')`);state.backFromPreview=true;
 await b.run(`document.querySelector('.template-details-close').click()`);await b.until(`!document.querySelector('.lovea-template-info-modal')`);results.push(state);
}
}finally{fs.writeFileSync(__dirname+'/browser-results.json',JSON.stringify({results,exceptions:b.exceptions},null,2));await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
