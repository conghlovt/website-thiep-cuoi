const fs = require('node:fs'), path = require('node:path');
process.env.QA_ORIGIN = 'http://localhost:5183';
const assert = require('node:assert/strict');
(async () => {
 const b = await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect();
 const results=[];
 const shot=async name=>{const r=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from(r.data,'base64'));};
 try {
  for(const width of [1440,768,390]) {
   await b.viewport(width,1000,width===390);
   await b.send('Emulation.setTouchEmulationEnabled',{enabled:width===390});
   await b.navigate('/mau-thiep');
   await b.until('document.querySelectorAll("[data-card-preview]").length>0');
   assert.equal(await b.run('document.querySelectorAll("[data-card-preview-frame]").length'),0,'Closed catalog must not mount live documents');
   const trigger='[data-card-preview] .card-preview-trigger';
   await b.hover(trigger); await b.wait(600);
   assert.equal(await b.run('document.querySelectorAll("[data-card-preview-frame]").length'),0,'Hover must not open closed cards');
   await shot('catalog-closed-'+width);
   if(width===390) await b.touch(trigger);
   else {const p=await b.point?.(trigger);if(p)await b.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await b.run('document.querySelector("[data-card-preview] .card-preview-trigger").click()');}
   await b.until('!!document.querySelector("[data-card-preview-frame]")');
   await b.until('!!document.querySelector("[data-card-preview=PREVIEWING],[data-card-preview=PAUSED],[data-card-preview=ERROR]")',30000);
   const state=await b.run('(()=>{const c=document.querySelector("[data-card-preview]:not([data-card-preview=CLOSED])"),f=c?.querySelector("iframe"),d=f?.contentDocument;return {phase:c?.dataset.cardPreview,live:c?.querySelector("[data-live-preview-phase]")?.dataset.livePreviewPhase,cover:d?.querySelector("[data-v5-cover]")?.hidden,root:d?.querySelector("[data-autoscroll-root],#root-page-container")?.scrollTop,frames:document.querySelectorAll("[data-card-preview-frame]").length,width:document.documentElement.scrollWidth}})()');
   console.log(width,state);results.push({width,...state});
   await shot('catalog-open-'+width);
   assert.notEqual(state.phase,'ERROR');assert.equal(state.frames,1);
   await b.run('document.querySelector("[data-card-preview]:not([data-card-preview=CLOSED]) .card-preview-stop")?.click()');
   await b.wait(200);
  }
  const guestBefore=await b.run('localStorage.getItem("lovea_editor_pages_v2:guest")');
  await b.navigate('/editor-template/cl-thiep-cuoi-42','location.pathname==="/dang-nhap"');
  assert.equal(await b.run('location.pathname'),'/dang-nhap');
  assert.equal(await b.run('sessionStorage.getItem("lovea-selected-template")'),'cl-thiep-cuoi-42');
  assert.equal(await b.run('localStorage.getItem("lovea_editor_pages_v2:guest")'),guestBefore);
  console.log('Authentication continuation and guest draft guard passed');
 } finally {
  fs.writeFileSync(path.join(__dirname,'browser-results.json'),JSON.stringify({results,exceptions:b.exceptions},null,2));
  await b.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
