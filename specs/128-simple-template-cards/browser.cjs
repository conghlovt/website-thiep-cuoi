const fs=require('node:fs'),assert=require('node:assert/strict');process.env.QA_ORIGIN='http://127.0.0.1:5183';
(async()=>{const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect(),results=[];try{
await require('../126-invitation-engagement/fixture.cjs')(b);
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const original=fetch;window.__favoriteWrites=[];window.fetch=async(input,init)=>{const url=new URL(typeof input==='string'?input:input.url,location.origin);if(url.pathname.startsWith('/api/v1/account/saved-templates')){let slugs=JSON.parse(localStorage.getItem('qa-127-favorites')||'[]');const method=init?.method||'GET';if(method!=='GET'){window.__favoriteWrites.push(method);const slug=decodeURIComponent(url.pathname.split('/').pop());slugs=method==='PUT'?[...new Set([...slugs,slug])]:slugs.filter(value=>value!==slug);localStorage.setItem('qa-127-favorites',JSON.stringify(slugs));}return new Response(JSON.stringify({success:true,data:slugs.map(slug=>({slug:'cl-'+slug,original_slug:slug}))}),{headers:{'Content-Type':'application/json'}});}return original(input,init);};})()`});

for(const width of [1440,390]){
await b.viewport(width,1000,width===390);await b.send('Emulation.setTouchEmulationEnabled',{enabled:width===390});await b.send('Emulation.setEmulatedMedia',{features:[{name:'hover',value:width===390?'none':'hover'}]});await b.navigate('/mau-thiep?size=36','!!document.querySelector(".catalog-view-template")');
await b.until('document.querySelectorAll(".lovea-catalog-card").length===12');
const state=await b.run(`(()=>{const cards=[...document.querySelectorAll('.lovea-catalog-card')];return {count:cards.length,buttons:cards.map(c=>[...c.querySelectorAll('button')].map(b=>b.textContent)),overflow:document.documentElement.scrollWidth>innerWidth+1,images:cards.map(c=>c.querySelector('img').getAttribute('src')),codes:cards.map(c=>c.textContent),sizeSelectors:document.querySelectorAll('.catalog-page-size select').length}})()`);
assert.equal(state.count,12); assert.ok(state.images.every(src=>!src.includes('/images/covers/v5/'))); assert.equal(await b.run(`document.querySelectorAll('.lovea-catalog-card h2,.lovea-catalog-code').length`),0);assert.equal(state.sizeSelectors,0);assert.equal(state.overflow,false);assert.ok(state.buttons.every(v=>v.length===1));
await b.run(`document.getElementById('lovea-catalog-results').scrollIntoView({block:'start'})`);await b.wait(500);
if(width===1440){
await b.send('Emulation.setEmulatedMedia',{features:[{name:'hover',value:'hover'}]});
await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});await b.wait(250);
state.restingOpacity=await b.run(`getComputedStyle(document.querySelector('.catalog-template-overlay')).opacity`);assert.equal(state.restingOpacity,'0');
const box=await b.run(`(()=>{const r=document.querySelector('.catalog-template-visual').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...box});await b.wait(250);
state.hoverOpacity=await b.run(`getComputedStyle(document.querySelector('.catalog-template-overlay')).opacity`);assert.equal(state.hoverOpacity,'1');
}
let shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(__dirname+'/catalog-'+width+'.png',Buffer.from(shot.data,'base64'));
await b.run(`document.querySelector('.catalog-view-template').click()`);await b.until('!!document.querySelector(".lovea-template-info-modal")');
assert.equal(await b.run(`document.querySelector('.lovea-catalog-card').textContent.includes('Minh h'+String.fromCharCode(7885)+'a')`),false);state.detailSave=await b.run(`!!document.querySelector('.lovea-template-info-modal .lucide-bookmark')`);assert.equal(state.detailSave,true);
await b.run(`document.querySelector('.lovea-template-info-modal .lucide-bookmark').closest('button').click()`);
await b.until('window.__favoriteWrites.length>0');state.saveWrite=await b.run('window.__favoriteWrites.at(-1)');
results.push({width,...state});
await b.navigate('/mau-thiep?page=2','document.querySelectorAll(".lovea-catalog-card").length===12');
assert.equal(await b.run(`document.querySelectorAll('.lovea-catalog-card').length`),12);
await b.run(`document.querySelector('.lovea-pagination').scrollIntoView({block:'center'})`);await b.wait(500);
assert.equal(await b.run(`document.querySelectorAll('.lovea-catalog-card img').length`),12);
for(let i=0;i<12;i++){await b.run(`document.querySelectorAll('.lovea-catalog-card')[${i}].scrollIntoView({block:'center'})`);await b.until(`document.querySelectorAll('.lovea-catalog-card img')[${i}].naturalWidth>0`);}
assert.equal(await b.run(`document.querySelectorAll('.lovea-catalog-card h2').length`),0);
results.push({width,page:2,count:12});
}
}finally{fs.writeFileSync(__dirname+'/browser-results.json',JSON.stringify({results,exceptions:b.exceptions},null,2));await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
