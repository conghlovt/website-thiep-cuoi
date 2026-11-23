'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {spawn,execFileSync}=require('child_process');const {CDPClient}=require('./cdp-client.cjs');
const inventory=require(process.env.QA_INVENTORY?path.resolve(process.env.QA_INVENTORY):'./source-inventory.json');const workspace=path.resolve(__dirname,'../..');
const out=path.join(workspace,'.tmp-batch36/standalone'),frontend=path.join(workspace,'THIEP_CUOI_ONL/frontend');
const base='http://127.0.0.1:5218',endpoint='http://127.0.0.1:9369',sleep=ms=>new Promise(r=>setTimeout(r,ms));
let server,browser,cdp;
function kill(p){if(p?.pid)try{execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore'});}catch{}}
async function available(url){for(let i=0;i<160;i++){try{if((await fetch(url)).ok)return;}catch{}await sleep(250);}throw Error('Unavailable '+url);}
async function main(){
 fs.mkdirSync(out,{recursive:true});const report=[];
 try{
  server=spawn(process.execPath,[path.join(frontend,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port','5218','--strictPort'],{cwd:frontend,stdio:'inherit',windowsHide:true});await available(base);
  browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--remote-debugging-port=9369',`--user-data-dir=${path.join(out,'profile')}`,'--headless=new','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore',windowsHide:true});await available(endpoint+'/json/version');
  const targets=await(await fetch(endpoint+'/json')).json();cdp=new CDPClient(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.connect();await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Page.bringToFront');
  async function wait(expr){for(let i=0;i<100;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100);}throw Error('Timeout '+expr);}
  const selectors='.slr-ui-open-button,.photobooth-opening__cta,.opening-envelope-page,.envelope-container,.animated-envelope-component,.card-opening-container,.ip-skip-btn';
  const selected=process.env.QA_CODES?inventory.filter(item=>process.env.QA_CODES.split(',').includes(item.code)):inventory;
  for(const item of selected)for(const [width,height]of[[390,844],[1280,800]]){
   const row={code:item.code,width,height};report.push(row);
   try{
    await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
    await cdp.send('Page.navigate',{url:`${base}/legacy/cinelove/cinelove.me/template/${item.slug}/preview.html`});await sleep(500);
    await wait(`document.querySelector('[data-node-id]')&&document.documentElement.dataset.clInteractions==='ready'`);
    row.demoGuardAbsent=await cdp.eval(`!document.documentElement.dataset.demoFormsReady`);assert.ok(row.demoGuardAbsent);
    // Exercise the exported script itself without importing the application's runtime.
    row.serialized=await cdp.eval(`(()=>{const script=[...document.scripts].find(s=>s.textContent.includes('function applyC42Presentation'));if(!script)return false;const code=script.textContent.replace('(function applyC42Presentation','(window.qaApply=function applyC42Presentation').replace('(function applyTemplateLayoutCorrections','(window.qaLayout=function applyTemplateLayoutCorrections');(0,eval)(code);return typeof window.qaApply==='function'&&typeof window.qaLayout==='function';})()`);assert.ok(row.serialized);
    if(item.openingType!=='none'){
     const p=await cdp.eval(`(()=>{for(const el of document.querySelectorAll(${JSON.stringify(selectors)})){const r=el.getBoundingClientRect();if(r.width>10&&r.height>10&&r.top<innerHeight&&getComputedStyle(el).visibility!=='hidden')return{x:r.left+r.width/2,y:r.top+Math.min(r.height/2,250)};}return null;})()`);
     assert.ok(p,'Missing opening control');
     const s=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${item.code}-${width}-closed.png`),Buffer.from(s.data,'base64'));
     for(const type of['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1,pointerType:'mouse'});
     await sleep(2300);
     row.openingClick=await cdp.eval(`document.documentElement.dataset.clCoverOpen==='true'||![...document.querySelectorAll('.slr-root,.photobooth-opening,.opening-envelope-splash')].some(e=>getComputedStyle(e).display!=='none'&&parseFloat(getComputedStyle(e).opacity)>.1&&!e.classList.contains('cinelove-opening-dismissed'))`);
     assert.ok(row.openingClick,'Opening overlay stayed closed');
    }
    row.repairs=await cdp.eval(`(()=>{
     const q=id=>document.querySelector('[data-node-id="'+id+'"]');
     const calendar=[...document.querySelectorAll('.calendar')].map(c=>({date:c.dataset.clAlignedDate||null,heading:c.querySelector('.one-head,.two-head')?.textContent,heart:c.querySelector('.colorF')?.textContent,aria:c.getAttribute('aria-label')}));
     const map=[...document.querySelectorAll('[data-cl-map-address]')].map(a=>({text:a.textContent,href:a.href}));
     const welcome=q('IKZ3t4W9cF'),photo=q('of1df0zma8'),countdown=q('0gLRHx5YbR');
     return{calendar,map,welcome:welcome?{html:welcome.querySelector('[contenteditable]')?.innerHTML,top:welcome.style.top}:null,portraitCountdownGap:photo&&countdown?countdown.getBoundingClientRect().top-photo.getBoundingClientRect().bottom:null};})()`);
    if(item.code==='CL-108'){assert.match(row.repairs.welcome.html,/Welcome To Our<br>Wedding/);assert.equal(row.repairs.welcome.top,'1485px');}
    if(item.code==='CL-093')assert.ok(row.repairs.portraitCountdownGap>0,JSON.stringify(row.repairs));
    if(['CL-099','CL-105'].includes(item.code)){assert.equal(row.repairs.calendar[0].date,item.code==='CL-099'?'2026-11-29':'2026-11-28');assert.equal(row.repairs.calendar[0].heart,item.code==='CL-099'?'29':'28');}
    if(item.code==='CL-099')assert.ok(row.repairs.map.some(m=>m.text.includes('Xuân Thủy')&&!m.text.includes('Lê Văn Lương')));
    if(item.code==='CL-105'){
     row.poemGeometry=await cdp.eval(`(()=>{const source=JSON.parse(document.getElementById('cinelove-source-template').textContent);const q=id=>document.querySelector('[data-node-id="'+id+'"]');const text=q('_UUqTsPnsK').getBoundingClientRect();const photos=Object.entries(source.nodes).filter(([,n])=>n.type.resolvedName==='PhotoBox').map(([id])=>({id,r:q(id)?.getBoundingClientRect()})).filter(p=>p.r&&Math.min(p.r.right,text.right)-Math.max(p.r.left,text.left)>2&&Math.min(p.r.bottom,text.bottom)-Math.max(p.r.top,text.top)>2);return {overlappingPhotos:photos.map(p=>p.id),nextGap:q('D0SOxzlOe_').getBoundingClientRect().top-text.bottom};})()`);
     assert.deepEqual(row.poemGeometry.overlappingPhotos,[]);assert.ok(row.poemGeometry.nextGap>0);
     row.timelineMapGap=await cdp.eval(`(()=>{const q=id=>document.querySelector('[data-node-id="'+id+'"]');return q('3JvJKwV1Wb').getBoundingClientRect().top-q('MS1WecbpnD').getBoundingClientRect().bottom;})()`);
     assert.ok(row.timelineMapGap>10);
    }
    row.countdowns=await cdp.eval(`(()=>{const source=JSON.parse(document.getElementById('cinelove-source-template').textContent);return [...document.querySelectorAll('.countdown')].map(box=>{const id=box.closest('[data-node-id]').dataset.nodeId,props=source.nodes[id]?.props,values=[...box.children].slice(0,4).map(c=>Number(c.children[0]?.textContent));const target=Date.parse(props.selectedDate.slice(0,10)+'T'+(props.selectedTime||'00:00')+':00+07:00');const expected=Math.max(0,Math.floor((target-Date.now())/1000));return{id,values,actual:values[0]*86400+values[1]*3600+values[2]*60+values[3],expected};});})()`);
    assert.ok(row.countdowns.every(c=>Math.abs(c.actual-c.expected)<=2),JSON.stringify(row.countdowns));
    if(['CL-059','CL-117','CL-136'].includes(item.code)){
     row.motionDepth=await cdp.eval(`(()=>{const nodes=[...document.querySelectorAll('[data-cl-depth-delay]')];return {count:nodes.length,violations:nodes.flatMap(node=>(node.dataset.clDepthDependencies||'').split(',').filter(Boolean).filter(id=>{const under=nodes.find(e=>e.dataset.nodeId===id);return !under||Number(node.dataset.clDepthDelay)<Number(under.dataset.clDepthDelay)+.119;}).map(id=>({node:node.dataset.nodeId,under:id})))};})()`);
     assert.ok(row.motionDepth.count>0);assert.deepEqual(row.motionDepth.violations,[]);
    }
    const targeted={ 'CL-082':'INGmLzgRSy','CL-108':'IKZ3t4W9cF','CL-093':'of1df0zma8','CL-105':'wSkPuWHVst','CL-099':'oqA4_Sd6Pk','CL-089':'wgber8Ka8L' }[item.code];
    if(targeted){row.dirtyPreserved=await cdp.eval(`(()=>{const e=document.querySelector('[data-node-id="${targeted}"]');e.setAttribute('data-cl-dirty','true');e.style.top='123px';const before=e.innerHTML;window.qaApply(document,${JSON.stringify(item.slug)});window.qaLayout(document,${JSON.stringify(item.slug)});return e.style.top==='123px'&&e.innerHTML===before;})()`);assert.ok(row.dirtyPreserved);}
    row.pass=true;
   }catch(e){row.error=String(e.stack||e);row.pass=false;console.log('FAIL',item.code,width,row.error);}
   fs.writeFileSync(path.join(__dirname,process.env.QA_CODES?'standalone-targeted-results.json':'standalone-results.json'),JSON.stringify(report,null,2));console.log(item.code,width,row.pass?'PASS':'FAIL');
  }
  if(report.some(r=>!r.pass))process.exitCode=1;
 }finally{cdp?.close();kill(browser);kill(server);}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
