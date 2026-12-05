const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {connect}=require('./browser.cjs');
const report={checks:[]},check=(name,value)=>{assert(value,name);report.checks.push(name)};
(async()=>{
 const b=await connect(),ready=()=>b.until(`!!document.querySelector('.card-interior-viewport[data-ready="true"]')`),idle=()=>b.until(`!document.querySelector('.card-interior-viewport')`);
 try{
  await b.viewport(1440);await b.navigate('/mau-thiep');await b.hover('[data-card-preview]');await ready();
  await b.run(`window.__maxPreview=0;window.__watch=new MutationObserver(()=>window.__maxPreview=Math.max(window.__maxPreview,document.querySelectorAll('.card-interior-viewport').length));window.__watch.observe(document.body,{childList:true,subtree:true})`);
  for(const index of [2,3,1,4,2])await b.hover(`.lovea-catalog-card:nth-child(${index}) [data-card-preview]`);
  await ready();check('Rapid switching keeps a single preview',await b.run(`window.__maxPreview===1&&document.querySelectorAll('.card-interior-viewport').length===1`));
  const other=await b.send('Target.createTarget',{url:'about:blank',background:false});await b.send('Target.activateTarget',{targetId:other.targetId});
  await b.until('document.hidden');await idle();check('Hidden tab releases moving preview',true);
  await b.send('Target.closeTarget',{targetId:other.targetId});await b.send('Target.activateTarget',{targetId:b.tabId});await b.until('!document.hidden');
  await b.leave();await b.hover('[data-card-preview]');await ready();await b.run(`window.__old=document.querySelector('.card-interior-viewport');scrollTo({top:document.body.scrollHeight,behavior:'instant'})`);
  await b.until('!window.__old.isConnected');check('Offscreen owner is released',true);
  await b.navigate('/mau-thiep?q=zzzz-not-found',`!!document.querySelector('.lovea-empty')`);await idle();check('Filtering removes preview',true);
  const remove=b.on('Fetch.requestPaused',e=>{void b.send('Fetch.fulfillRequest',{requestId:e.requestId,responseCode:404,responseHeaders:[{name:'Content-Type',value:'image/webp'},{name:'Cache-Control',value:'no-store'}],body:''})});
  await b.send('Network.enable');await b.send('Network.setCacheDisabled',{cacheDisabled:true});
  await b.send('Fetch.enable',{patterns:[{urlPattern:'*/images/card-interiors/*',requestStage:'Request'}]});
  await b.navigate('/mau-thiep');await b.hover('[data-card-preview]');await b.until(`document.querySelector('.card-preview-status')?.textContent.includes('Chưa')`);
  check('Image404 retains poster and usable information action',await b.run(`!!document.querySelector('[data-card-preview] > img')&&!document.querySelector('iframe')&&!!document.querySelector('.card-preview-information')`));await b.shot('instant-load-failure');
  await b.send('Fetch.disable');remove();await b.run(`document.querySelector('.card-preview-information').click()`);await b.until(`!!document.querySelector('[role=dialog]')`);check('Details remain accessible after failure',true);
  await b.press('Escape','Escape',27);await b.until(`!document.querySelector('[role=dialog]')`);await b.leave();await idle();
  await b.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:200000,uploadThroughput:100000,connectionType:'cellular4g'});
  const coldStart=Date.now();await b.hover('[data-card-preview]');await ready();report.coldNetworkReadyMs=Date.now()-coldStart;
  check('Cold throttled image request retries and displays preview',await b.run(`[...document.querySelectorAll('[data-card-preview-strip]')].length>0&&[...document.querySelectorAll('[data-card-preview-strip]')].every(i=>i.naturalWidth>0)`));
  await b.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.wait(100);
  const stopped=await b.run(`document.querySelector('.card-interior-strip-track').style.transform`);await b.wait(400);
  check('Changing reduced motion immediately stops travel',await b.run(`document.querySelector('.card-interior-strip-track').style.transform`)===stopped);
  await b.leave();await idle();
  check('No application exceptions in edge cases',b.exceptions.length===0);report.status='passed';
 }finally{report.exceptions=b.exceptions;fs.writeFileSync(path.join(__dirname,'instant-edge-report.json'),JSON.stringify(report,null,2));await b.close()}
 console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exitCode=1});
