const {spawn}=require('node:child_process');
const {CDPClient}=require('../specs/036-batch36-24templates-convergence/cdp-client.cjs');
const fs=require('node:fs');
const debugPort=9400+Number(process.argv[2]||60);
(async()=>{
 const browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+debugPort,'--user-data-dir=D:/developer/Website/tmp/cover-browser-'+debugPort,'--no-first-run'],{windowsHide:true,stdio:'ignore'});
 let c;
 try {
  for(let i=0;i<40;i++){try{await fetch('http://127.0.0.1:'+debugPort+'/json/version');break}catch{await new Promise(r=>setTimeout(r,200))}}
  const t=await(await fetch('http://127.0.0.1:'+debugPort+'/json/new?about:blank',{method:'PUT'})).json();
  c=new CDPClient(t.webSocketDebuggerUrl);await c.connect();await c.send('Page.enable');await c.send('Runtime.enable');
  for (const [width,height,reduced] of [[360,800,false],[390,844,false],[1440,900,false],[390,844,true]]) {
  await c.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
  await c.send('Page.navigate',{url:'http://127.0.0.1:5173/legacy/cinelove/cinelove.me/template/thiep-cuoi-'+(process.argv[2]||'60')+'/preview.html'});
  await new Promise(r=>setTimeout(r,3000));
  console.log('source-photo',JSON.stringify(await c.send('Runtime.evaluate',{expression:"getComputedStyle(document.querySelector('[data-node-id=\"cDyyICAMV_\"] .photo-bg-wrap')||document.body).backgroundImage",returnByValue:true})));
  const before=await c.send('Runtime.evaluate',{expression:`JSON.stringify({names:[...document.querySelectorAll('[data-v5-cover] .v5-copy span')].map(e=>e.textContent),buttonHeight:document.querySelector('.v5-open').getBoundingClientRect().height})`,returnByValue:true});
  console.log(width,reduced,'before',before.result.value);
  await c.send('Runtime.evaluate',{expression:`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:data',{detail:{bride:'Nguyễn Hoàng Phương Anh',groom:'Trần Quốc Bảo Minh',guest:'Ông Nguyễn Văn Minh và Gia đình'}}))`});
  const fit=await c.send('Runtime.evaluate',{expression:`JSON.stringify([...document.querySelectorAll('[data-v5-cover] .v5-copy')].map(e=>({text:e.textContent,overflow:e.firstElementChild.scrollHeight>e.clientHeight+1||e.firstElementChild.scrollWidth>e.clientWidth+1})))`,returnByValue:true});
  if(JSON.parse(fit.result.value).some(e=>e.overflow))throw Error('Text overflow');
  const closed=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('D:/developer/Website/tmp/cl60-long-'+width+'-'+reduced+'.png',Buffer.from(closed.data,'base64'));
  await c.send('Runtime.evaluate',{expression:"document.querySelector('.v5-open').focus()"});
  await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await new Promise(r=>setTimeout(r,2500));
  const result=await c.send('Runtime.evaluate',{expression:`JSON.stringify({coverHidden:document.querySelector('[data-v5-cover]').hidden,curtains:[...document.querySelectorAll('.card-opening-container,.card-opening-overlay')].map(e=>getComputedStyle(e).display),contentHeight:document.querySelector('#root-page-container').getBoundingClientRect().height,topElement:document.elementFromPoint(195,350)?.className})`,returnByValue:true});
  console.log(JSON.stringify(result));
  const state=JSON.parse(result.result.value);if(!state.coverHidden||state.curtains.some(s=>s!=='none')||state.contentHeight<1000)throw Error('Opening blocked');
  await c.send('Runtime.evaluate',{expression:"document.querySelector('.v5-replay').click();document.querySelector('.v5-open').click()"});
  await new Promise(r=>setTimeout(r,2000));
  const replay=await c.send('Runtime.evaluate',{expression:"document.querySelector('[data-v5-cover]').hidden",returnByValue:true});
  if(!replay.result.value)throw Error('Replay failed');
  const shot=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('D:/developer/Website/tmp/cl60-open-fixed.png',Buffer.from(shot.data,'base64'));
  }
 }finally{browser.kill();}
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
