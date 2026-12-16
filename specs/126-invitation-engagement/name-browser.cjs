const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.env.QA_ORIGIN='http://127.0.0.1:5183';process.env.QA_BROWSER='edge';
(async()=>{const b=await require('../114-lovea-editor-v2/browser-checks/browser.cjs').connect(),results=process.env.QA_TEMPLATE_IDS||!fs.existsSync(path.join(__dirname,'name-browser-results.json'))?[]:JSON.parse(fs.readFileSync(path.join(__dirname,'name-browser-results.json'),'utf8'));try{
 await require('./fixture.cjs')(b);await b.viewport(1280,900);
 let slugs=fs.readdirSync(path.resolve('THIEP_CUOI_ONL/shared/editor-manifests')).filter(n=>n.endsWith('.json')).map(n=>n.slice(0,-5));
 if(process.env.QA_TEMPLATE_IDS)slugs=slugs.filter(slug=>process.env.QA_TEMPLATE_IDS.split(',').includes(slug));
 for(const slug of slugs){
  if(results.some(r=>r.slug===slug&&r.bride&&r.groom))continue;
  await b.navigate('/editor-template/'+slug,'!!document.querySelector(".lovea-editor-workspace iframe")');
  await b.until('!document.querySelector(".editor-load-state")',30000);
  const result=await b.run(`(async()=>{const bridge=await import('/src/features/lovea-editor/loveaCanvasBridge.ts'),auto=await import('/src/features/lovea-editor/loveaAutosave.ts'),d=document.querySelector('.lovea-editor-workspace iframe').contentDocument,nodes=bridge.scanLoveaNodes(d);const shared={...auto.createDefaultSharedData(),brideName:'Nguyễn Thanh Hà',groomName:'Trần Minh Đức',personalizedFields:['brideName','groomName']};bridge.applyDesignStateToCanvas(d,{}, {sharedData:shared},true,nodes);const body=d.body.innerText,cover=d.querySelector('[data-v5-cover],[data-cl-entry-cover]')?.textContent||'',text=body+String.fromCharCode(10)+cover;return {coverOnly:!body.includes(shared.brideName)&&cover.includes(shared.brideName),bride:text.includes(shared.brideName)||text.includes(shared.brideName.toUpperCase()),groom:text.includes(shared.groomName)||text.includes(shared.groomName.toUpperCase()),nodes:nodes.length};})()`);
  const existing=results.findIndex(row=>row.slug===slug);if(existing>=0)results[existing]={slug,...result};else results.push({slug,...result});console.log(slug,result.bride&&result.groom?'PASS':'FAIL');
  fs.writeFileSync(path.join(__dirname,'name-browser-results.json'),JSON.stringify(results,null,2));
 }
 assert.ok(results.every(r=>r.bride&&r.groom),JSON.stringify(results.filter(r=>!r.bride||!r.groom)));
}catch(e){console.error(await b.run('({url:location.href,text:document.body.innerText.slice(0,1800)})'));throw e;}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
