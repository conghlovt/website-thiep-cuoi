const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/013-template-demo-scroll');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(); let seq = 0;
  ws.onmessage = ({data}) => {const m=JSON.parse(data), p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}};
  await new Promise(resolve => {ws.onopen=resolve});
  const send = (method, params={}) => new Promise((resolve,reject)=>{pending.set(++seq,{resolve,reject});ws.send(JSON.stringify({id:seq,method,params}))});
  const evaluate = async expression => {const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
  const wait = async expression => {for(let i=0;i<200;i++){if(await evaluate(expression))return;await pause(100)}throw Error('Timeout '+expression)};
  const hover = async selector => {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await pause(150);
    const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+50}})()`);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});
  };
  const screenshot = async name => {const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))};
  try {
    await send('Page.enable');await send('Page.bringToFront');await send('Network.enable');
    await send('Network.setBlockedURLs',{urls:['https://*']});
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:base+'/mau-thiep/cinelove'});
    await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-42"]')`);
    assert.equal(await evaluate(`document.querySelectorAll('iframe').length`),0,'No live documents before hover');
    const card='[data-template-id="cl-thiep-cuoi-42"]';await hover(card);
    await wait(`!!document.querySelector('${card} iframe')?.contentDocument?.querySelector('[data-cl-animation-bound]') && getComputedStyle(document.querySelector('${card} iframe')).opacity==='1'`);
    await evaluate(`window.fd=document.querySelector('${card} iframe').contentDocument;window.root=fd.querySelector('[data-autoscroll-root]')`);
    const initial=await evaluate(`root.scrollTop`);
    await screenshot('hover-start');await pause(3200);
    const moving=await evaluate(`({scroll:root.scrollTop,maximum:root.scrollHeight-root.clientHeight,closed:fd.documentElement.dataset.clCoverOpen,muted:[...fd.querySelectorAll('audio,video')].every(m=>m.muted&&m.paused),layers:fd.querySelectorAll('[data-cl-animation-bound]').length,frames:document.querySelectorAll('iframe').length})`);
    assert.ok(moving.scroll>initial+150,JSON.stringify({initial,moving}));
    assert.ok(moving.maximum>1000);assert.equal(moving.closed,'false');assert.equal(moving.muted,true);assert.equal(moving.frames,1);assert.ok(moving.layers>20);
    await screenshot('hover-scrolled');
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});
    await wait(`document.querySelectorAll('iframe').length===0`);
    await hover(card);await wait(`document.querySelectorAll('iframe').length===1`);
    await evaluate(`window.scrollTo(0,document.body.scrollHeight)`);
    await wait(`document.querySelectorAll('iframe').length===0`);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});await hover(card);await pause(500);
    assert.equal(await evaluate(`document.querySelectorAll('iframe').length`),0,'Reduced motion remains static');
    await send('Emulation.setEmulatedMedia',{features:[]});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});
    // Keyboard focus previews without opening a dialog.
    await evaluate(`document.querySelector('${card} button').focus()`);
    await wait(`document.querySelectorAll('iframe').length===1`);
    await evaluate(`document.activeElement.blur()`);await wait(`document.querySelectorAll('iframe').length===0`);
    await evaluate(`[...document.querySelectorAll('${card} button')].find(b=>b.textContent.trim()==='Chi tiết').click()`);
    await wait(`!!document.querySelector('[role="dialog"]')`);
    await wait(`!!document.querySelector('[data-detail-preview] iframe')`);
    assert.equal(await evaluate(`document.querySelectorAll('[data-template-id] iframe').length`),0,'Opening details must dispose hover playback');
    const actions=await evaluate(`[...document.querySelector('[role="dialog"]').querySelectorAll('button')].filter(b=>!b.closest('[data-detail-preview]')).map(b=>b.textContent.trim()).filter(Boolean)`);
    assert.deepEqual(actions,['Chỉnh sửa mẫu này','Video demo']);
    await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
    await send('Page.navigate',{url:base+'/mau-thiep/chungdoi'});await pause(600);
    await wait(`!!document.querySelector('[data-template-source="CHUNGDOI"] img')`);
    const listing=await evaluate(`(()=>{const i=document.querySelector('[data-template-source="CHUNGDOI"] img');return{src:i.getAttribute('src'),iframes:document.querySelectorAll('iframe').length}})()`);
    assert.match(listing.src,/listing\//);assert.equal(listing.iframes,0);
    const evidence={initial,moving,listing,actions,leaveUnloaded:true,viewportUnloaded:true,reducedMotionStatic:true,keyboardFocus:true};
    fs.writeFileSync(path.join(out,process.env.REPAIR_PRODUCTION?'production.json':'development.json'),JSON.stringify(evidence,null,2));
    console.log('Catalog hover scrolling passed',evidence);
  } finally {await send('Page.close');ws.close();stopChrome()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
