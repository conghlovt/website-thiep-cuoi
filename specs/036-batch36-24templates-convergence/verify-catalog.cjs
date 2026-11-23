'use strict';
const fs=require('fs');
const path=require('path');
const {spawn,execFileSync}=require('child_process');
const {CDPClient}=require('./cdp-client.cjs');
const inventory=require(process.env.QA_INVENTORY?path.resolve(process.env.QA_INVENTORY):'./source-inventory.json');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let browserProcess,serverProcess;
const endpoint='http://127.0.0.1:9367';
async function main(){
 const frontend=path.resolve(__dirname,'../../THIEP_CUOI_ONL/frontend');
 serverProcess=spawn(process.execPath,[path.join(frontend,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port','5219','--strictPort'],{cwd:frontend,stdio:'inherit',windowsHide:true});
 let serverReady=false;
 for(let i=0;i<120;i++){try{if((await fetch('http://127.0.0.1:5219')).ok){serverReady=true;break;}}catch{}await sleep(250);}
 if(!serverReady)throw Error('Catalog production server did not start');
 browserProcess=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--remote-debugging-port=9367',`--user-data-dir=${path.resolve(__dirname,'../../.tmp-batch36/catalog-chrome-profile')}`,
  '--headless=new','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore',windowsHide:true});
 let ready=false;
 for(let i=0;i<100;i++){try{if((await fetch(endpoint+'/json/version')).ok){ready=true;break;}}catch{}await sleep(200);}
 if(!ready)throw Error('Catalog Chrome did not start');
 const target=await(await fetch(endpoint+'/json/new?about:blank',{method:'PUT'})).json();
 const cdp=new CDPClient(target.webSocketDebuggerUrl);await cdp.connect();
 const results=[];
 async function wait(expr){for(let i=0;i<100;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(150);}throw Error('Timeout: '+expr);}
 try{
  await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Page.bringToFront');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await cdp.send('Page.navigate',{url:'http://127.0.0.1:5219/mau-thiep/cinelove'});await sleep(700);
  await wait(`document.querySelector('[data-template-id]')`);
  await cdp.eval(`[...document.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||'').includes('tìm kiếm')).click()`);
  for(const item of inventory){
   await cdp.eval(`(()=>{const input=document.querySelector('input[placeholder]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(item.code)});input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
   await sleep(300);await wait(`document.querySelector('[data-template-id="${item.catalogId}"]')`);
   await cdp.eval(`document.querySelector('[data-template-id="${item.catalogId}"]').scrollIntoView({block:'center',behavior:'instant'})`);
   await sleep(300);
   const point=await cdp.eval(`(()=>{const card=document.querySelector('[data-template-id="${item.catalogId}"]');const r=card.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
   await sleep(200);await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point,pointerType:'mouse'});
   await wait(`document.querySelector('[data-template-id="${item.catalogId}"] iframe')?.contentDocument?.querySelector('[data-node-id]')`);
   await sleep(2200);
   await wait(`(()=>{const doc=document.querySelector('[data-template-id="${item.catalogId}"] iframe')?.contentDocument;return doc&&((doc.querySelector('[data-autoscroll-root]')||doc.scrollingElement).scrollTop>15);})()`);
   const res=await cdp.eval(`(()=>{const card=document.querySelector('[data-template-id="${item.catalogId}"]'),img=card.querySelector('img'),f=card.querySelector('iframe'),doc=f.contentDocument;const root=doc.querySelector('[data-autoscroll-root]')||doc.scrollingElement;const nodes=[...doc.querySelectorAll('[data-cl-effect]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>5&&r.height>5&&r.bottom>0&&r.top<doc.defaultView.innerHeight;});return{thumbnail:!!img?.naturalWidth,scrollTop:root.scrollTop,broken:[...doc.images].filter(i=>!i.complete||!i.naturalWidth).length,inViewVisibleRatio:nodes.length?nodes.filter(e=>parseFloat(getComputedStyle(e).opacity)>=.5).length/nodes.length:1};})()`);
   await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:2,pointerType:'mouse'});await sleep(350);
   res.released=await cdp.eval(`!document.querySelector('[data-template-id="${item.catalogId}"] iframe')`);
   // A short viewport allows the filtered card to move fully offscreen without
   // adding fake DOM spacers or loading unrelated catalog pages.
   await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point,pointerType:'mouse'});
   await wait(`document.querySelector('[data-template-id="${item.catalogId}"] iframe')`);
   await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:300,deviceScaleFactor:1,mobile:false});
   await cdp.eval(`window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})`);await sleep(400);
   res.offscreenReleased=await cdp.eval(`(()=>{const card=document.querySelector('[data-template-id="${item.catalogId}"]');return card.getBoundingClientRect().bottom<0&&!card.querySelector('iframe');})()`);
   await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:2,pointerType:'mouse'});
   await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
   res.code=item.code;res.pass=res.thumbnail&&res.scrollTop>15&&res.broken===0&&res.inViewVisibleRatio>=.85&&res.released&&res.offscreenReleased;
   results.push(res);console.log(item.code,JSON.stringify(res));
   fs.writeFileSync(path.join(__dirname,'catalog-results.json'),JSON.stringify(results,null,2));
  }
  // Changing collections must dispose a running CineLove iframe.
  await cdp.eval(`document.querySelector('[data-template-id]').scrollIntoView({block:'center',behavior:'instant'})`);
  const p=await cdp.eval(`(()=>{const r=document.querySelector('[data-template-id]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',...p,pointerType:'mouse'});
  await wait(`document.querySelector('[data-template-id] iframe')`);
  await cdp.eval(`window.qaOldPreview=document.querySelector('[data-template-id] iframe');document.querySelector('a[href="/mau-thiep/chungdoi"]').click()`);
  await wait(`document.querySelector('[data-template-source="CHUNGDOI"]')`);
  const lifecycle=await cdp.eval(`({collectionReleased:!window.qaOldPreview.isConnected,noIframe:!document.querySelector('[data-template-id] iframe')})`);
  await cdp.eval(`document.querySelector('[data-template-source="CHUNGDOI"]').scrollIntoView({block:'center',behavior:'instant'})`);
  await wait(`document.querySelector('[data-template-source="CHUNGDOI"] img')?.naturalHeight>0`);
  const cp=await cdp.eval(`(()=>{const card=document.querySelector('[data-template-source="CHUNGDOI"]'),img=card.querySelector('img'),r=card.getBoundingClientRect();window.qaCdImage=img;window.qaCdBefore=img.getBoundingClientRect().top;return{x:r.x+r.width/2,y:r.y+50};})()`);
  await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',...cp,pointerType:'mouse'});await sleep(3000);
  Object.assign(lifecycle,await cdp.eval(`({longListing:qaCdImage.naturalHeight>qaCdImage.naturalWidth*2,imageScroll:qaCdImage.getBoundingClientRect().top<qaCdBefore-5,noChungDoiIframe:!document.querySelector('[data-template-source="CHUNGDOI"] iframe')})`));
  fs.writeFileSync(path.join(__dirname,'catalog-lifecycle-results.json'),JSON.stringify(lifecycle,null,2));
  console.log('Lifecycle',lifecycle);
  if(results.some(r=>!r.pass)||Object.values(lifecycle).some(value=>!value))process.exitCode=1;
 }finally{cdp.close();await fetch(`${endpoint}/json/close/${target.id}`);}
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{
 if(browserProcess?.pid)try{execFileSync('taskkill',['/PID',String(browserProcess.pid),'/T','/F'],{stdio:'ignore'});}catch{}
 if(serverProcess?.pid)try{execFileSync('taskkill',['/PID',String(serverProcess.pid),'/T','/F'],{stdio:'ignore'});}catch{}
});
