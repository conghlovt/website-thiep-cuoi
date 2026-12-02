const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/014-template-detail-preview');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(); let seq = 0;
  ws.onmessage = ({data}) => {const m=JSON.parse(data), p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result)}};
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
  const results=[];
  try {
    await send('Page.enable');await send('Page.bringToFront');await send('Network.enable');
    await send('Network.setBlockedURLs',{urls:['https://*']});
    for(const width of [1280,390]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url:base+'/mau-thiep/cinelove'});await pause(600);
      await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-42"]')`);
      await evaluate(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').click()`);
      await wait(`!!document.querySelector('[data-detail-preview] iframe')?.contentDocument?.querySelector('[data-cl-animation-bound]') && document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled===false`);
      await evaluate(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').click()`);
      await evaluate(`window.fd=document.querySelector('[data-detail-preview] iframe').contentDocument;window.root=fd.querySelector('[data-autoscroll-root]')`);
      const initial=await evaluate(`root.scrollTop`);await pause(3000);
      const scroll=await evaluate(`root.scrollTop`);assert.ok(scroll>initial+30,JSON.stringify({width,initial,scroll}));
      assert.equal(await evaluate(`fd.documentElement.dataset.clCoverOpen`),'true');
      assert.equal(await evaluate(`[...fd.querySelectorAll('audio')].every(m=>!m.muted)`),true);
      await evaluate(`fd.dispatchEvent(new fd.defaultView.WheelEvent('wheel',{deltaY:80,bubbles:true}))`);await pause(100);
      const stopped=await evaluate(`root.scrollTop`);await pause(450);
      assert.equal(await evaluate(`root.scrollTop`),stopped);
      assert.equal(await evaluate(`document.querySelectorAll('[data-preview-play]').length`),1);
      assert.equal(await evaluate(`!!document.querySelector('[aria-label="Tạm dừng xem trước"], [aria-label="Phát lại xem trước"]')`),false);
      await evaluate(`document.querySelector('[aria-label="Tiếp tục xem trước"]').click()`);await pause(500);
      assert.ok(await evaluate(`root.scrollTop`)>stopped);
      assert.equal(await evaluate(`document.querySelectorAll('[data-preview-play]').length`),0);
      await evaluate(`fd.dispatchEvent(new fd.defaultView.WheelEvent('wheel',{deltaY:100,bubbles:true}))`);
      await wait(`!!document.querySelector('[aria-label="Tiếp tục xem trước"]')`);
      const bounds=await evaluate(`(()=>{const r=document.querySelector('[data-detail-preview]').getBoundingClientRect();return{left:r.left,right:r.right,width:r.width,height:r.height}})()`);
      assert.ok(bounds.left>=0&&bounds.right<=width&&bounds.height>200,JSON.stringify(bounds));
      const labels=await evaluate(`[...document.querySelectorAll('[role="dialog"] button')].filter(b=>!b.closest('[data-detail-preview]')).map(b=>b.textContent.trim()).filter(Boolean)`);
      assert.deepEqual(labels,['Chỉnh sửa mẫu này','Video demo']);
      await screenshot('detail-'+width);
      await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);await wait(`!document.querySelector('[role="dialog"]')`);
      assert.equal(await evaluate(`document.querySelectorAll('iframe').length`),0);
      results.push({width,scroll,pause:true,resume:true,resumeInPlace:true,manualScrollPauses:true,muted:true,bounds,labels});
      console.log('Detail viewport passed',width);
    }
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await evaluate(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').click()`);
    await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled===false`);
    await evaluate(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').click()`);
    await evaluate(`window.fd=document.querySelector('[data-detail-preview] iframe').contentDocument;window.root=fd.querySelector('[data-autoscroll-root]')`);
    await pause(2000);assert.equal(await evaluate(`root.scrollTop`),0);
    await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
    await send('Emulation.setEmulatedMedia',{features:[]});
    fs.writeFileSync(path.join(out,process.env.REPAIR_PRODUCTION?'production.json':'development.json'),JSON.stringify({results,reducedMotionPaused:true},null,2));
    console.log('Detail preview passed',results.map(r=>({width:r.width,scroll:r.scroll})));
  } finally {await send('Page.close');ws.close();stopChrome()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
