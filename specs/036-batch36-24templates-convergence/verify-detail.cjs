'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {spawn,execFileSync}=require('child_process');
const {CDPClient}=require('./cdp-client.cjs');
const inventory=require(process.env.QA_INVENTORY?path.resolve(process.env.QA_INVENTORY):'./source-inventory.json');
const workspace=path.resolve(__dirname,'../..'),frontend=path.join(workspace,'THIEP_CUOI_ONL/frontend');
const out=path.join(workspace,'.tmp-batch36/detail');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base='http://127.0.0.1:5217',endpoint='http://127.0.0.1:9368';
let server,browser,cdp;
function kill(p){if(p?.pid)try{execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore'});}catch{}}
async function available(url){for(let i=0;i<160;i++){try{if((await fetch(url)).ok)return;}catch{}await sleep(250);}throw Error('Unavailable '+url);}
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const resultName=process.env.QA_HERO?'detail-hero-results.json':process.env.QA_VIDEO_SEED?'detail-video-results.json':process.env.QA_EXTENDED?'detail-extended-results.json':'detail-results.json';
 const resultPath=path.join(__dirname,resultName),selectedCodes=process.env.QA_CODES?.split(',');
 const results=selectedCodes&&fs.existsSync(resultPath)?JSON.parse(fs.readFileSync(resultPath,'utf8')).filter(row=>!selectedCodes.includes(row.code)):[];
 try{
  server=spawn(process.execPath,[path.join(frontend,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port','5217','--strictPort'],{cwd:frontend,stdio:'inherit',windowsHide:true});await available(base);
  browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--remote-debugging-port=9368',`--user-data-dir=${path.join(out,'profile')}`,'--headless=new','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore',windowsHide:true});await available(endpoint+'/json/version');
  const targets=await(await fetch(endpoint+'/json')).json();cdp=new CDPClient(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await cdp.connect();
  for(const method of ['Page.enable','Runtime.enable','Network.enable'])await cdp.send(method);
  await cdp.send('Page.bringToFront');
  let posts=[];cdp.onEvent=m=>{if(m.method==='Network.requestWillBeSent'&&m.params.request.method==='POST')posts.push(m.params.request.url);};
  async function wait(expr){for(let i=0;i<100;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(150);}throw Error('Timeout '+expr);}
  async function shot(name){const s=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(s.data,'base64'));}
  const rootCode=`const frame=document.querySelector('[data-detail-preview] iframe');const doc=frame.contentDocument;const root=doc.querySelector('[data-autoscroll-root]')||doc.scrollingElement;`;
  const selected=process.env.QA_CODES?inventory.filter(i=>process.env.QA_CODES.split(',').includes(i.code)):inventory;
  for(const item of selected)for(const [width,height]of[[390,844],[1280,800]]){
   const result={code:item.code,width,height};results.push(result);
   try{
    posts=[];await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
    await cdp.send('Page.navigate',{url:base+'/mau-thiep/cinelove'});await sleep(450);await wait(`document.querySelector('[data-template-id]')`);
    await cdp.eval(`[...document.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||'').includes('tìm kiếm')).click()`);
    await cdp.eval(`(()=>{const input=document.querySelector('input[placeholder]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(item.code)});input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await wait(`document.querySelector('[data-template-id="${item.catalogId}"]')`);
    if(process.env.QA_EXTENDED||process.env.QA_VIDEO_SEED)await cdp.eval(`sessionStorage.setItem('template-demo-wishes:v1:${item.catalogId}',JSON.stringify([{id:'qa-preserved',senderName:'Khách đã lưu',avatarColor:'#ffe4e6',avatarInitial:'K',message:'Lời chúc đã lưu cần giữ nguyên',timeAgo:'Trước đây'}]))`);
    await cdp.eval(`document.querySelector('[data-template-id="${item.catalogId}"]').click()`);
    await wait(`document.querySelector('[data-detail-preview] button[aria-label^="Chạm"]')?.disabled===false`);
    result.initial=await cdp.eval(`(()=>{${rootCode}return{coverOpen:doc.documentElement.dataset.clCoverOpen,scroll:root.scrollTop,muted:[...doc.querySelectorAll('audio')].every(a=>a.muted),labels:[...document.querySelectorAll('[role="dialog"] button')].filter(b=>!b.closest('[data-detail-preview]')).map(b=>b.textContent.trim()).filter(Boolean)};})()`);
    assert.notEqual(result.initial.coverOpen,'true');assert.equal(result.initial.scroll,0);assert.equal(result.initial.muted,true);
    assert.deepEqual(result.initial.labels,['Chỉnh sửa mẫu này','Video demo']);
    await shot(`${item.code}-${width}-closed`);
    if(width===1280){await cdp.eval(`document.querySelector('[data-detail-preview] button[aria-label^="Chạm"]').focus()`);await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});}
    else{
     const p=await cdp.eval(`(()=>{const r=document.querySelector('[data-detail-preview] iframe').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+Math.min(r.height/2,250)};})()`);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:0}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }
    await wait(`document.querySelector('[data-detail-preview] iframe').contentDocument.documentElement.dataset.clCoverOpen==='true'`);
    if(process.env.QA_HERO){await sleep(120);result.hero=await cdp.eval(`(()=>{${rootCode}return doc.getAnimations().filter(a=>a.id==='cl-opening-hero').map(a=>({id:a.effect.target.dataset.nodeId,layer:a.effect.target.dataset.clHeroLayer,opacity:doc.defaultView.getComputedStyle(a.effect.target).opacity,delay:a.effect.getTiming().delay,duration:a.effect.getTiming().duration,keyframes:a.effect.getKeyframes().map(k=>({opacity:k.opacity,transform:k.transform}))}));})()`);assert.ok(result.hero.length>0,'Opening must produce actual hero motion');if(['CL-093','CL-065','CL-086','CL-160'].includes(item.code))assert.ok(result.hero.every(a=>a.keyframes.every(k=>Number(k.opacity)===1)&&a.duration<=400));else assert.ok(result.hero.some(a=>Number(a.opacity)<.99));await shot(`${item.code}-${width}-hero-motion`);}
    await sleep(2700);
    result.opened=await cdp.eval(`(()=>{${rootCode}return{scroll:root.scrollTop,audio:[...doc.querySelectorAll('audio')].map(a=>({muted:a.muted,paused:a.paused,src:a.currentSrc})),messageBubbles:document.querySelectorAll('[data-floating-wishes] li').length};})()`);
    assert.ok(result.opened.scroll>15,JSON.stringify(result.opened));assert.ok(result.opened.audio.every(a=>!a.muted&&!a.paused));
    await shot(`${item.code}-${width}-opened`);
    if(process.env.QA_EXTENDED){
     const first=await cdp.eval(`Number(document.querySelector('[data-wish-sequence]:last-child')?.dataset.wishSequence)`);await sleep(2300);
     const next=await cdp.eval(`Number(document.querySelector('[data-wish-sequence]:last-child')?.dataset.wishSequence)`);assert.ok(next>first);result.sequentialWishes=true;
     await cdp.eval(`document.querySelector('[data-wish-toggle]').focus()`);
     for(const type of['keyDown','keyUp'])await cdp.send('Input.dispatchKeyEvent',{type,key:' ',code:'Space',windowsVirtualKeyCode:32,text:type==='keyDown'?' ':undefined});
     await wait(`!document.querySelector('[data-floating-wishes]')`);assert.equal(await cdp.eval(`document.querySelector('[data-wish-toggle]').getAttribute('aria-pressed')`),'true');
     await cdp.eval(`document.querySelector('[data-wish-toggle]').click()`);await wait(`document.querySelector('[data-floating-wishes]')`);result.keyboardHideShow=true;
     await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
     await wait(`document.querySelector('[data-floating-wishes]')?.dataset.reducedMotion==='true'`);
     const reducedTop=await cdp.eval(`(()=>{${rootCode}return root.scrollTop;})()`);await sleep(400);assert.equal(await cdp.eval(`(()=>{${rootCode}return root.scrollTop;})()`),reducedTop);
     assert.equal(await cdp.eval(`document.querySelectorAll('[data-wish-sequence]').length`),3);result.reducedMotion=true;
     await shot(`${item.code}-${width}-reduced-motion`);await cdp.send('Emulation.setEmulatedMedia',{features:[]});
    }
    await cdp.eval(`(()=>{${rootCode}doc.dispatchEvent(new doc.defaultView.WheelEvent('wheel',{deltaY:50,bubbles:true}));})()`);await sleep(150);
    const stopped=await cdp.eval(`(()=>{${rootCode}return root.scrollTop;})()`);await sleep(350);assert.equal(await cdp.eval(`(()=>{${rootCode}return root.scrollTop;})()`),stopped);
    await wait(`document.querySelector('[data-preview-play]')`);await cdp.eval(`document.querySelector('[data-preview-play]').click()`);await sleep(350);
    assert.ok(await cdp.eval(`(()=>{${rootCode}return root.scrollTop;})()`)>stopped);result.pauseResume=true;
    // Preserve all media/root references to check cleanup after iframe removal.
    await cdp.eval(`(()=>{${rootCode}window.qaOldMedia=[...doc.querySelectorAll('audio,video')];window.qaOldRoot=root;doc.dispatchEvent(new doc.defaultView.WheelEvent('wheel',{deltaY:50,bubbles:true}));})()`);
    // Wish form receives actual keyboard text. A demo submit must retain the draft.
    await cdp.eval(`document.querySelector('[data-preview-messages] > button[aria-expanded]').click()`);
    await cdp.eval(`document.querySelector('[data-preview-messages] input[aria-label^="Tên"]').focus()`);await cdp.send('Input.insertText',{text:'Khách QA'});
    await cdp.eval(`document.querySelector('[data-preview-messages] input[aria-label^="Nội dung"]').focus()`);await cdp.send('Input.insertText',{text:'Chúc hai bạn hạnh phúc'});
    const beforeStorage=await cdp.eval(`JSON.stringify({...sessionStorage})`);
    await cdp.eval(`document.querySelector('[data-preview-messages] form button[type="submit"]').click()`);
    result.wishForm=await cdp.eval(`(()=>{const p=document.querySelector('[data-preview-messages]');return{draft:p.querySelector('input[aria-label^="Nội dung"]').value,name:p.querySelector('input[aria-label^="Tên"]').value,notice:p.querySelector('[role="alert"]').textContent,count:p.querySelectorAll('li').length,storage:JSON.stringify({...sessionStorage})};})()`);
    assert.equal(result.wishForm.draft,'Chúc hai bạn hạnh phúc');assert.equal(result.wishForm.name,'Khách QA');assert.equal(result.wishForm.storage,beforeStorage);assert.match(result.wishForm.notice,/Đây là bản demo nên không thể gửi thông tin/);assert.ok(result.wishForm.count>=24);delete result.wishForm.storage;
    if(process.env.QA_EXTENDED){assert.equal(result.wishForm.count,25);assert.ok(await cdp.eval(`document.querySelector('[data-preview-messages] ul').textContent.includes('Lời chúc đã lưu cần giữ nguyên')`));result.legacySeedPreserved=true;}
    await shot(`${item.code}-${width}-demo-form`);
    if(process.env.QA_EXTENDED){
     await cdp.eval(`document.querySelector('[data-preview-messages] button[aria-label="Đóng lời chúc"]').click()`);
     let hasRsvp=await cdp.eval(`(()=>{${rootCode}window.qaRsvp=[...doc.forms].find(f=>f.querySelector('input[type="radio"]'));return !!window.qaRsvp;})()`);
     if(!hasRsvp){await cdp.eval(`(()=>{${rootCode}doc.querySelector('.rsvp-form-container button[aria-haspopup="dialog"]')?.click();})()`);hasRsvp=await cdp.eval(`(()=>{${rootCode}window.qaRsvp=[...doc.forms].find(f=>f.querySelector('input[type="radio"]'));return !!window.qaRsvp;})()`);}
     if(hasRsvp){
      await cdp.eval(`(()=>{const f=window.qaRsvp;f.scrollIntoView({block:'center',behavior:'instant'});f.querySelector('input[type="text"]').focus();})()`);await cdp.send('Input.insertText',{text:'Khách RSVP QA'});
      await cdp.eval(`window.qaRsvp.querySelector('input[type="radio"]').focus()`);await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
      const hasCount=await cdp.eval(`!!window.qaRsvp.querySelector('select:not([name="rsvp-guest-side"])')`);
      if(hasCount){await cdp.eval(`window.qaRsvp.querySelector('select:not([name="rsvp-guest-side"])').focus()`);await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});}
      await cdp.eval(`window.qaRsvp.querySelector('button[type="submit"]').click()`);
      result.rsvp=await cdp.eval(`(()=>{${rootCode}return{name:window.qaRsvp.querySelector('input[type="text"]').value,radio:!!window.qaRsvp.querySelector('input[type="radio"]:checked'),count:window.qaRsvp.querySelector('select:not([name="rsvp-guest-side"])')?.value,notice:doc.querySelector('[data-demo-submit-notice]')?.textContent};})()`);
      assert.equal(result.rsvp.name,'Khách RSVP QA');assert.equal(result.rsvp.radio,true);if(hasCount)assert.equal(result.rsvp.count,'2');assert.match(result.rsvp.notice,/Đây là bản demo nên không thể gửi thông tin/);
      await shot(`${item.code}-${width}-rsvp-demo`);
     }else result.rsvp={absent:true};
    }
    if(process.env.QA_VIDEO_SEED){
     await cdp.eval(`[...document.querySelectorAll('[role="dialog"] button')].find(b=>b.textContent.trim()==='Video demo').click()`);
     await wait(`document.querySelector('.feedLayout_count__r6jnL')`);
     result.videoSeed=await cdp.eval(`({count:document.querySelector('.feedLayout_count__r6jnL').textContent,legacy:document.body.textContent.includes('Lời chúc đã lưu cần giữ nguyên')})`);assert.ok(result.videoSeed.count.startsWith('25 '));assert.equal(result.videoSeed.legacy,true);
     await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await wait(`document.querySelector('[role="dialog"]')`);
    }
    await cdp.eval(`document.querySelector('[aria-label="Đóng"]').click()`);await wait(`!document.querySelector('[role="dialog"]')`);
    result.cleanup=await cdp.eval(`({iframeCount:document.querySelectorAll('iframe').length,mediaPaused:window.qaOldMedia.every(m=>m.paused),oldScroll:window.qaOldRoot.scrollTop})`);
    assert.equal(result.cleanup.iframeCount,0);assert.equal(result.cleanup.mediaPaused,true);assert.deepEqual(posts,[]);result.pass=true;
   }catch(e){result.error=String(e.stack||e);result.pass=false;console.log('FAIL',item.code,width,result.error);await shot(`${item.code}-${width}-failure`).catch(()=>{});}
   fs.writeFileSync(path.join(__dirname,process.env.QA_HERO?'detail-hero-results.json':process.env.QA_VIDEO_SEED?'detail-video-results.json':process.env.QA_EXTENDED?'detail-extended-results.json':'detail-results.json'),JSON.stringify(results,null,2));console.log(item.code,width,result.pass?'PASS':'FAIL');
  }
  if(results.some(r=>!r.pass))process.exitCode=1;
 }finally{cdp?.close();kill(browser);kill(server);}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
