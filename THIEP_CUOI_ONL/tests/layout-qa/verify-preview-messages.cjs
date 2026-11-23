const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/015-detail-demo-messages');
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
  const openDetail = async () => {
    await evaluate(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').click()`);
    await wait(`!!document.querySelector('[data-preview-messages]')`);
    await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
  };
  try {
    await send('Page.enable');await send('Page.bringToFront');await send('Network.enable');
    await send('Network.setBlockedURLs',{urls:['https://*']});
    for(const width of [1280,390]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url:base+'/mau-thiep/cinelove'});await pause(600);
      await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-42"]')`);
      await evaluate(`sessionStorage.removeItem('template-demo-wishes:v1:cl-thiep-cuoi-42')`);
      await openDetail();
      assert.equal(await evaluate(`document.querySelector('[data-preview-messages] button[aria-expanded]').textContent.trim()`),'Gửi lời chúc…');
      await evaluate(`document.querySelector('[data-preview-messages] button[aria-expanded]').click()`);
      await wait(`!!document.querySelector('[aria-label="Danh sách lời chúc mẫu"]')`);
      assert.equal(await evaluate(`document.querySelectorAll('[aria-label="Danh sách lời chúc mẫu"] li').length`),24);
      assert.equal(await evaluate(`document.querySelector('[aria-label="Gửi lời chúc mẫu"]').disabled`),true);
      await screenshot('messages-'+width);
      const text='Chúc hai bạn hạnh phúc! <img src=x onerror=alert(1)>';
      await evaluate(`document.querySelector('[aria-label="Nội dung lời chúc mẫu"]').focus()`);
      await send('Input.insertText',{text});
      await evaluate(`document.querySelector('[aria-label="Gửi lời chúc mẫu"]').click()`);
      await wait(`document.querySelector('[data-preview-messages] [role="alert"]')?.textContent.includes('bản demo')`);
      assert.equal(await evaluate(`document.querySelectorAll('[aria-label="Danh sách lời chúc mẫu"] li').length`),24);
      assert.equal(await evaluate(`document.querySelectorAll('[aria-label="Danh sách lời chúc mẫu"] img').length`),0);
      assert.equal(await evaluate(`document.querySelector('[aria-label="Nội dung lời chúc mẫu"]').value`),text);
      const bounds=await evaluate(`(()=>{const p=document.querySelector('[aria-label="Lời chúc bản xem thử"]').getBoundingClientRect();return{left:p.left,right:p.right,top:p.top,bottom:p.bottom}})()`);
      assert.ok(bounds.left>=0&&bounds.right<=width&&bounds.top>=0&&bounds.bottom<=900,JSON.stringify(bounds));
      await evaluate(`document.querySelector('[aria-label="Nội dung lời chúc mẫu"]').focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      await wait(`!document.querySelector('[aria-label="Lời chúc bản xem thử"]')`);
      assert.equal(await evaluate(`!!document.querySelector('[role="dialog"]')`),true,'Escape closes messages before the detail modal');
      await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
      await openDetail();
      assert.equal(await evaluate(`document.querySelector('[data-preview-messages] button[aria-expanded]').textContent.trim()`),'Gửi lời chúc…');
      await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
      await evaluate(`[...document.querySelectorAll('[data-template-source="CINELOVE"]')].find(n=>n.dataset.templateId!=='cl-thiep-cuoi-42').click()`);
      await wait(`!!document.querySelector('[data-preview-messages]')`);
      assert.equal(await evaluate(`document.querySelector('[data-preview-messages] button[aria-expanded]').textContent.trim()`),'Gửi lời chúc…','Different template has its own seed');
      await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
      results.push({width,seeds:24,submitBlocked:true,emptyDisabled:true,inputAsText:true,draftRetained:true,isolatedTemplate:true,escape:true,bounds});
    }
    await openDetail();
    await evaluate(`[...document.querySelectorAll('[role="dialog"] button')].find(b=>b.textContent.trim()==='Video demo').click()`);
    await wait(`!!document.querySelector('.feedLayout_count__r6jnL')`);
    assert.ok(await evaluate(`document.querySelector('.feedLayout_count__r6jnL').textContent.startsWith('24 ')`),'Video demo retains the seed messages');
    fs.writeFileSync(path.join(out,process.env.REPAIR_PRODUCTION?'production.json':'development.json'),JSON.stringify({results,videoDemoShared:true},null,2));
    console.log('Preview message seed, demo blocking, isolation and video sharing passed',results.map(r=>r.width));
  } finally {await send('Page.close');ws.close();stopChrome()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
