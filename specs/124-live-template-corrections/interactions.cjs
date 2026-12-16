const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.env.QA_ORIGIN='http://localhost:5183';
(async()=>{
 const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect();const checks=[];
 const run=async code=>b.run(code);
 const state=()=>run(`document.querySelector('[data-card-preview]:not([data-card-preview=CLOSED])')?.dataset.cardPreview`);
 const top=()=>run(`(async()=>{const f=document.querySelector('[data-card-preview-frame]'),r=await import('/src/features/invitation/templateDomSync.ts');return f?r.getTemplateScrollRoot(f.contentDocument).scrollTop:0})()`);
 const click=selector=>run(`document.querySelector(${JSON.stringify(selector)}).click()`);
 const first='[data-template-id="cl-thiep-cuoi-42"] .card-preview-trigger';
 try{
  await b.viewport(1440,1000);await b.navigate('/mau-thiep');await b.hover(first);await click(first);
  await b.until(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').dataset.cardPreview==='PREVIEWING'`);
  await b.wait(1000);assert.ok(await top()>5);checks.push('real document auto-scroll');
  await b.leave();await b.until(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').dataset.cardPreview==='PAUSED'`);
  const paused=await top();await b.wait(400);assert.equal(await top(),paused);checks.push('desktop leave pauses without resetting');
  await b.hover(first);await b.until(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').dataset.cardPreview==='PREVIEWING'`);await b.wait(350);assert.ok(await top()>paused);checks.push('hover resumes same position');
  await click('[data-card-preview=PREVIEWING] [aria-label="Tạm dừng xem trước"]');await b.leave();await b.hover(first);assert.equal(await state(),'PAUSED');checks.push('manual pause survives hover');
  await click('[data-template-id="cl-thiep-cuoi-44"] .card-preview-trigger');await b.until(`document.querySelector('[data-template-id="cl-thiep-cuoi-44"]').dataset.cardPreview==='PREVIEWING'`);
  assert.equal(await run('document.querySelectorAll("[data-card-preview-frame]").length'),1);assert.equal(await run('document.querySelector("[data-template-id=cl-thiep-cuoi-42]").dataset.cardPreview'),'CLOSED');checks.push('switch revokes old preview');
  await run(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))`);await b.wait(100);assert.equal(await state(),'PAUSED');await run(`delete document.hidden`);checks.push('hidden tab pauses');
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.navigate('/mau-thiep');await b.hover(first);await click(first);await b.until(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').dataset.cardPreview==='PAUSED'`);
  const before=await top();await b.wait(250);assert.equal(await top(),before);await click('[data-card-preview=PAUSED] .card-preview-manual-step');assert.ok(await top()>before);checks.push('reduced motion: manual scroll only');
  await b.send('Emulation.setEmulatedMedia',{features:[]});await b.viewport(390,900,true);await b.send('Emulation.setTouchEmulationEnabled',{enabled:true});await b.navigate('/mau-thiep');
  await run(`document.querySelector(${JSON.stringify(first)}).scrollIntoView({block:'center'})`);await b.wait(150);
  const point=await run(`(()=>{const r=document.querySelector(${JSON.stringify(first)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+70}})()`);
  await b.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await b.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:point.x,y:point.y-80}]});await b.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await b.wait(300);
  assert.equal(await run('document.querySelectorAll("[data-card-preview-frame]").length'),0);checks.push('mobile swipe does not open a card');
  await b.touch(first);await b.until(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').dataset.cardPreview==='PREVIEWING'`);await b.wait(600);assert.ok(await top()>0);checks.push('mobile tap opens and plays');
  await click('[data-card-preview=PREVIEWING] [aria-label="Tạm dừng xem trước"]');assert.equal(await state(),'PAUSED');checks.push('mobile explicit pause');
  await click('[data-card-preview=PAUSED] .card-preview-information');await b.until(`!!document.querySelector('[data-detail-preview],.lovea-template-info-modal')`);
  assert.equal(await run('document.querySelectorAll("[data-card-preview-frame]").length')<=1,true);checks.push('quick preview releases card lease');
  console.log(checks);
 }finally{fs.writeFileSync(path.join(__dirname,'interaction-results.json'),JSON.stringify({checks,exceptions:b.exceptions},null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
