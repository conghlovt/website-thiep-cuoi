const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {ensureChrome,stopChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
const base=process.env.BASE_URL||'http://127.0.0.1:5175',pause=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 await ensureChrome();const t=await(await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`,{method:'PUT'})).json();
 const ws=new WebSocket(t.webSocketDebuggerUrl),pending=new Map();let seq=0;
 ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}};await new Promise(r=>ws.onopen=r);
 const send=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++seq,{resolve,reject});ws.send(JSON.stringify({id:seq,method,params}))});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 const wait=async x=>{for(let i=0;i<180;i++){if(await ev(x))return;await pause(100)}throw Error('Timeout '+x)};
 const click=async selector=>{await ev(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);const p=await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p})};
 const results=[];const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'../../THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json'),'utf8'));
 try{
 await send('Page.enable');await send('Page.bringToFront');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*']});
 for(const width of [390,1280]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:base+'/mau-thiep/cinelove'});await wait(`!!document.querySelector('[data-template-source="CINELOVE"]')`);
 for(let i=0;i<30;i++){const more=await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Xem thêm mẫu'));if(!b)return false;b.click();return true})()`);if(!more)break;await pause(70)}
 for(const n of [9,37,32,22,27,25,79,70,75,66,74]){
  const template=catalog.find(x=>x.originalSlug===`thiep-cuoi-${n}`&&x.source==='CINELOVE');assert.ok(template);
  await ev(`document.querySelector('[data-template-id="${template.id}"]').click();true`);
  await wait(`!!document.querySelector('[data-detail-preview] iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-${n}"]')`);
  await wait(`!!document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')`);
  await ev(`window.fd=document.querySelector('[data-detail-preview] iframe').contentDocument;true`);await pause(250);
  assert.equal(await ev(`fd.documentElement.dataset.clCoverOpen`),'false',`detail CL${n} closed`);
  if(n===25)assert.equal(await ev(`!!fd.querySelector('[data-cl-entry-cover]')&&!fd.querySelector('[data-cl-curtain-emblem]')`),true);
  await click('[aria-label="Chạm để mở thiệp xem trước"]');await wait(`fd.documentElement.dataset.clCoverOpen==='true'`);await pause(1150);
  const state=await ev(`(()=>{const ids=${JSON.stringify({9:'-vSC1QoDUj',37:'Iy_tk9XxJW',22:'31VGLSVWCR',27:'PkIwUz5OCH',79:'Zc10Bkvzsg',70:'ZtMWKMSdSH',74:'m63fo8_lR3',66:'D2sEsVthdK'})};const node=ids[${n}]&&fd.querySelector('[data-node-id="'+ids[${n}]+ '"]');return {left:node?.style.left,top:node?.style.top,height:node?.style.height,caption:${n}===74?node?.textContent:null,calendar:fd.querySelector('[data-cl-calendar-heading]')?.textContent,motions:${n}===79?[...fd.querySelectorAll('[data-node-id="Fqs2K144n2"] [style*="animation-name"],[data-node-id="tGeTfYG5fs"] [style*="animation-name"]')].map(x=>x.style.animationName):[],gif:${n}===37?node?.outerHTML.includes('.gif'):null,coverHidden:${n}===25?getComputedStyle(fd.querySelector('[data-cl-entry-cover]')).display==='none':null}})()`);
  if(n===9)assert.equal(state.left,'292px');if(n===37){assert.equal(state.top,'1655px');assert.equal(state.gif,true)}if(n===22)assert.equal(state.top,'3400px');if(n===27)assert.equal(state.left,'181px');if(n===79){assert.equal(state.top,'5020px');assert.equal(state.motions.length,2);assert.ok(state.motions.every(x=>x.includes('wobble')))}if(n===70)assert.equal(state.left,'24px');if(n===74)assert.equal(state.caption,'Niềm hạnh phúc');if(n===66)assert.equal(state.height,'1193px');if(n===25)assert.equal(state.coverHidden,true);if(n===32)assert.equal(state.calendar,'THÁNG 12 · 2025');if(n===75)assert.equal(state.calendar,'THÁNG 11 · 2026');
  results.push({surface:'detail',n,width,...state});await ev(`document.querySelector('[aria-label="Đóng"]').click();true`);await wait(`!document.querySelector('[role="dialog"]')`);console.log('Detail',n,width);
 }
 }
 for(const n of [25,32,66,75]){
  await send('Page.navigate',{url:base+`/legacy/cinelove/cinelove.me/template/thiep-cuoi-${n}/preview.html`});await wait(`!!document.getElementById('cinelove-source-template')`);await ev(`Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]);true`);await pause(500);
  const state=await ev(`(()=>{const root=document.getElementById('root-page-container');return {calendar:document.querySelector('[data-cl-calendar-heading]')?.textContent,height:parseFloat(root.style.height),closed:document.documentElement.dataset.clCoverOpen,cover:!!document.querySelector('[data-cl-entry-cover]')}})()`);
  if(n===32)assert.equal(state.calendar,'THÁNG 12 · 2025');if(n===75)assert.equal(state.calendar,'THÁNG 11 · 2026');if(n===66)assert.ok(state.height<13300&&state.height>13150,JSON.stringify(state));
  if(n===25){assert.equal(state.closed,'false');assert.equal(state.cover,true);await ev(`document.querySelector('[data-cl-entry-cover]').focus();true`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await pause(1200);assert.equal(await ev(`document.documentElement.dataset.clCoverOpen`),'true');}
  results.push({surface:'standalone',n,...state});console.log('Standalone',n);
 }
 fs.writeFileSync(path.join(__dirname,'surfaces.json'),JSON.stringify(results,null,2));
 }finally{await send('Page.close');ws.close();stopChrome()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
