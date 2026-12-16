const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
(async()=>{const b=await connect();try{
 await b.send('Fetch.enable',{patterns:[{urlPattern:'*qa-editor-pending.png*',requestStage:'Request'}]});
 const pending=[];b.on('Fetch.requestPaused',event=>pending.push(event.requestId));
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.pathname.includes('/templates/lovea/'))document.addEventListener('DOMContentLoaded',()=>{const img=document.createElement('img');img.src='/qa-editor-pending.png';document.body.append(img)},{once:true});`});
 for(const width of [390,1440]){
  await b.viewport(width,1000,width===390);
  await b.run('window.__qaPreviousEditorDocument=true');
  await b.send('Page.navigate',{url:'http://localhost:5183/editor-template/cl-thiep-cuoi-20'});
  await b.until(`!window.__qaPreviousEditorDocument&&document.querySelector('iframe')?.style.opacity==='1'&&!!document.querySelector('iframe')?.contentDocument?.querySelector('img[src="/qa-editor-pending.png"]')`,18000);
  await b.wait(100);
  const result=await b.run(`(()=>{const d=document.querySelector('iframe').contentDocument;return {state:d.readyState,nodes:d.querySelectorAll('[data-node-id]').length,ready:document.querySelector('iframe').style.opacity,loading:!!document.querySelector('.editor-load-state')}})()`);
  assert.ok(pending.length>0);assert.notEqual(result.state,'complete');assert.ok(result.nodes>0);assert.equal(result.loading,false);
  if(width===1440){
   await b.run(`(()=>{const input=document.querySelector('#editor-groom-name');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Chú rể QA');input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
   await b.until(`document.querySelector('iframe').contentDocument.body.innerText.includes('Chú rể QA')`);
  }
  await b.shot('editor-pending-media-'+width);
 }
 console.log('PASS: editor opens on desktop/mobile while a media request still blocks iframe window.load.');
}finally{await b.send('Fetch.disable').catch(()=>{});await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
