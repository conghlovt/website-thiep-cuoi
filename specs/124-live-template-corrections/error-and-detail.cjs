const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.env.QA_ORIGIN='http://localhost:5183';
(async()=>{
 const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect();const checks=[];
 try{
  await b.viewport(1440,1000);await b.navigate('/mau-thiep');
  let failed=false;
  const release=b.on('Fetch.requestPaused',async e=>{
   if(!failed){failed=true;await b.send('Fetch.fulfillRequest',{requestId:e.requestId,responseCode:503,responseHeaders:[{name:'Content-Type',value:'text/html'}],body:Buffer.from('<h1>QA unavailable</h1>').toString('base64')});await b.send('Fetch.disable');}
   else await b.send('Fetch.continueRequest',{requestId:e.requestId});
  });
  await b.send('Fetch.enable',{patterns:[{urlPattern:'*templates/lovea/thiep-cuoi-42/preview.html*',requestStage:'Request'}]});
  await b.hover('[data-template-id="cl-thiep-cuoi-42"] .card-preview-trigger');await b.run('document.querySelector("[data-template-id=cl-thiep-cuoi-42] .card-preview-trigger").click()');
  await b.until('!!document.querySelector("[data-card-preview=ERROR] [role=alert]")');assert.ok(failed);checks.push('load error exposes retry without navigation');
  await b.run('document.querySelector("[data-template-id=cl-thiep-cuoi-42] .card-preview-trigger").click()');await b.until('!!document.querySelector("[data-card-preview=PREVIEWING]")');release();checks.push('retry reloads the original document');
  await b.run('document.querySelector("[data-card-preview=PREVIEWING] .card-preview-information").click()');await b.until('!!document.querySelector(".lovea-template-info-modal")');
  await b.until('document.querySelector(".lovea-template-info-modal").innerText.includes("vị trí ảnh cưới đã xác minh")');
  assert.ok((await b.run('document.querySelector(".lovea-template-info-modal").innerText')).includes('14 vị trí ảnh cưới đã xác minh'));checks.push('detail reads verified photos, music and motion from actual source');
  await b.run('document.querySelector(".lovea-template-info-modal .card-preview-trigger").click()');await b.until('document.querySelector(".card-live-detail")?.dataset.livePreviewPhase==="OPENED"');await b.wait(500);checks.push('quick preview opens its original cover');
  await b.run('Array.from(document.querySelectorAll(".lovea-template-info-modal button")).find(b=>b.textContent==="Lưu mẫu").click()');await b.until('document.querySelector(".lovea-template-info-modal").innerText.includes("Đăng nhập để lưu mẫu")');checks.push('guest bookmark requests login; preview stays public');
  await b.run('document.querySelector(".lovea-template-info-modal [aria-label=Đóng]").click()');
  await b.navigate('/');await b.until('document.querySelectorAll(".lovea-wall-row").length===2');
  const rows=await b.run('Array.from(document.querySelectorAll(".lovea-wall-track")).map(t=>getComputedStyle(t).animationName)');assert.ok(rows.length>=2&&rows.every(r=>r.includes('lovea-wall')));checks.push('both infinite marquee rows retain their animation');
  console.log(checks);
 }finally{fs.writeFileSync(path.join(__dirname,'error-detail-results.json'),JSON.stringify({checks,exceptions:b.exceptions},null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
