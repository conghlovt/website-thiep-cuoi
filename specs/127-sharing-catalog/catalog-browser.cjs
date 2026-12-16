const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');process.env.QA_ORIGIN='http://127.0.0.1:5183';
(async()=>{const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect(),results=[];try{
 await require('../126-invitation-engagement/fixture.cjs')(b);
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const original=fetch;window.__favoriteWrites=[];window.fetch=async(input,init)=>{const url=new URL(typeof input==='string'?input:input.url,location.origin);if(url.pathname.startsWith('/api/v1/account/saved-templates')){let slugs=JSON.parse(localStorage.getItem('qa-127-favorites')||'[]');const method=init?.method||'GET';if(method!=='GET'){window.__favoriteWrites.push(method);const slug=decodeURIComponent(url.pathname.split('/').pop());slugs=method==='PUT'?[...new Set([...slugs,slug])]:slugs.filter(value=>value!==slug);localStorage.setItem('qa-127-favorites',JSON.stringify(slugs));}return new Response(JSON.stringify({success:true,data:slugs.map(slug=>({slug:'cl-'+slug,original_slug:slug}))}),{headers:{'Content-Type':'application/json'}});}return original(input,init);};})()`});
 for(const width of [1440,390]){
  await b.viewport(width,1000,width===390);await b.navigate('/mau-thiep?q=CL42','!!document.querySelector(".lovea-catalog-card")');
  await b.until('!!document.querySelector(".lovea-catalog-card img")?.naturalWidth');
  const poster=await b.run(`document.querySelector('.lovea-catalog-card img').getAttribute('src')`);assert.ok(poster.includes('/template-interiors/'));
  const visibility=await b.run(`(()=>{const card=document.querySelector('.lovea-catalog-card'),caption=card.querySelector(':scope>div');return {title:getComputedStyle(card.querySelector('h2')).display,opacity:getComputedStyle(caption).opacity,visibility:getComputedStyle(caption).visibility,pointerEvents:getComputedStyle(caption).pointerEvents,overflow:document.documentElement.scrollWidth>innerWidth+1}})()`);
  assert.notEqual(visibility.title,'none');assert.equal(visibility.opacity,'1');assert.equal(visibility.visibility,'visible');assert.notEqual(visibility.pointerEvents,'none');assert.equal(visibility.overflow,false);
  await b.run(`[...document.querySelectorAll('.lovea-catalog-card button')].find(button=>button.querySelector('.lucide-bookmark')).click()`);
  await b.until('document.querySelector(".catalog-favorite-tabs button:last-child").textContent.includes("(1)")');
  await b.run(`document.querySelector('.catalog-favorite-tabs button:last-child').click()`);await b.until('location.search.includes("favorites=true")');assert.equal(await b.run('document.querySelectorAll(".lovea-catalog-card").length'),1);
  await b.run(`document.querySelector('.lovea-catalog-card').scrollIntoView({block:'start'})`);await b.wait(300);
  const shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(__dirname,'catalog-'+width+'.png'),Buffer.from(shot.data,'base64'));
  await b.run(`[...document.querySelectorAll('.lovea-catalog-card button')].find(button=>button.querySelector('.lucide-bookmark')).click()`);
  await b.until('document.querySelectorAll(".lovea-catalog-card").length===0');results.push({width,poster,favoritesAddedAndRemoved:true});
 }
 await b.run(`document.querySelector('.catalog-favorite-tabs button:first-child').click()`);await b.until('!!document.querySelector(".lovea-catalog-card")');
 await b.run(`localStorage.removeItem('tc_auth_token');dispatchEvent(new Event('lovea-auth-change'))`);await b.wait(200);
 const before=await b.run('window.__favoriteWrites.length');await b.run(`[...document.querySelectorAll('.lovea-catalog-card button')].find(button=>button.querySelector('.lucide-bookmark')).click()`);assert.equal(await b.run('window.__favoriteWrites.length'),before);results.push({guestNoServerWrite:true});
 for(const width of [1440,390]){
  await b.viewport(width,1000,width===390);await b.navigate('/mau-thiep','!!document.querySelector(".lovea-catalog-card")');
  await b.run(`document.getElementById('lovea-catalog-results').scrollIntoView({block:'start'})`);await b.wait(500);
  const shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(__dirname,'catalog-grid-'+width+'.png'),Buffer.from(shot.data,'base64'));
 }
}finally{fs.writeFileSync(path.join(__dirname,'catalog-browser-results.json'),JSON.stringify({results,exceptions:b.exceptions},null,2));await b.close();}})().catch(error=>{console.error(error);process.exitCode=1});
