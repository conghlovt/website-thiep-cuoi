const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
const origin=process.env.QA_ORIGIN||'http://192.168.1.2:5183';
(async()=>{const b=await connect();try{
 await b.viewport(1440,1000);
 await b.send('Page.navigate',{url:origin+'/editor-template/cl-thiep-cuoi-42'});
 await b.until(`document.querySelector('iframe')?.style.opacity==='1'`,20000);
 const cryptoState=await b.run(`(async()=>{const {randomUuid}=await import('/src/utils/randomUuid.ts');const ids=Array.from({length:100},()=>randomUuid());return {secure:isSecureContext,native:typeof crypto.randomUUID,unique:new Set(ids).size,valid:ids.every(id=>/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id))}})()`);
 assert.equal(cryptoState.secure,false);assert.equal(cryptoState.native,'undefined');assert.equal(cryptoState.unique,100);assert.equal(cryptoState.valid,true);
 const page=await b.run('location.pathname');
 for(const width of [390,768,1440,390]){
  await b.viewport(width,844,width===390);await b.wait(200);
  const state=await b.run(`(()=>{const f=document.querySelector('iframe'),d=f.contentDocument,r=d.querySelector('#root-page-container');return {path:location.pathname,ready:f.style.opacity,nodes:d.querySelectorAll('[data-node-id]').length,width:r.getBoundingClientRect().width,height:r.getBoundingClientRect().height,loading:!!document.querySelector('.editor-load-state')}})()`);
  assert.equal(state.path,page);assert.equal(state.ready,'1');assert.ok(state.nodes>0);assert.ok(state.width>0&&state.height>0);assert.equal(state.loading,false);
  await b.shot('lan-cl42-resize-'+width);
 }
 assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
 console.log('PASS: CL42 on actual HTTP LAN origin without randomUUID; secure random IDs, desktop/mobile/tablet resizing preserves visible editable canvas.');
}finally{await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
