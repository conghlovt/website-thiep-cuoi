const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/019-cinelove-template-references');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(); let seq = 0;
  let intercepted = null;
  ws.onmessage = ({data}) => {const m=JSON.parse(data), p=pending.get(m.id);if(m.method==='Fetch.requestPaused')intercepted=m.params;if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result)}};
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
  const serviceRoot = path.resolve(__dirname, '../../frontend/src/services');
  const mapping = JSON.parse(fs.readFileSync(path.join(serviceRoot, 'cineLoveTemplateReferences.json'), 'utf8'));
  const originals = JSON.parse(fs.readFileSync(path.join(serviceRoot, 'fullTemplateCatalog.json'), 'utf8')).filter(item => item.source === 'CINELOVE');
  assert.equal(originals.length, 188);
  assert.equal(Object.keys(mapping).length, 188);
  assert.deepEqual(Object.values(mapping).sort(), Array.from({length:188}, (_, index) => `CL-${String(index+1).padStart(3,'0')}`));
  for (const item of originals) {
    assert.ok(mapping[item.id]);
    if (/^C\d+$/.test(item.code)) assert.equal(mapping[item.id], `CL-${item.code.slice(1).padStart(3,'0')}`);
  }
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    await send('Network.enable');
    await send('Network.setBlockedURLs', {urls:['https://*']});
    await send('Emulation.setDeviceMetricsOverride', {width:1280,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate', {url:base+'/mau-thiep/cinelove'});
    await wait(`!!document.querySelector('[data-template-reference]')`);
    for (let attempt=0; attempt<20; attempt++) {
      const more = await evaluate(`(() => {const button=[...document.querySelectorAll('button')].find(node=>node.textContent.includes('Xem thêm mẫu'));if(!button)return false;button.click();return true;})()`);
      if (!more) break;
      await pause(150);
    }
    const labels = await evaluate(`[...document.querySelectorAll('[data-template-source="CINELOVE"]')].map(card=>({id:card.dataset.templateId,code:card.querySelector('[data-template-reference]')?.textContent.trim()}))`);
    assert.equal(labels.length,188);
    for (const label of labels) assert.equal(label.code,mapping[label.id]);
    await evaluate(`(()=>{const select=[...document.querySelectorAll('select')].find(node=>[...node.options].some(option=>option.value==='CODE'));select.value='CODE';select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await wait(`document.querySelector('[data-template-reference]')?.textContent.trim()==='CL-001'`);
    await evaluate(`Promise.race([Promise.all([...document.querySelectorAll('[data-template-id] img')].slice(0,6).map(image=>image.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,1500))])`);
    await pause(300);
    await screenshot('catalog-numbered');
    await evaluate(`document.querySelector('[aria-label="Mở ô tìm kiếm"]').click()`);
    await evaluate(`document.querySelector('input[placeholder*="CL-042"]').focus()`);
    await send('Input.insertText', {text:'CL-042'});
    await wait(`document.querySelectorAll('[data-template-id]').length===1`);
    assert.equal(await evaluate(`document.querySelector('[data-template-id]').dataset.templateId`),'cl-thiep-cuoi-42');
    await evaluate(`document.querySelector('[data-template-id]').click()`);
    await wait(`document.querySelector('[role="dialog"] h2')?.textContent.includes('CL-042')`);
    await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled===false`);
    await pause(300);
    await screenshot('detail-numbered');
    await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
    await send('Page.navigate',{url:base+'/mau-thiep/chungdoi'});
    await pause(600);
    await wait(`!!document.querySelector('[data-template-source="CHUNGDOI"]')`);
    assert.equal(await evaluate(`document.querySelectorAll('[data-template-reference]').length`),0);
    const result={mapped:188,rendered:labels.length,unique:true,preservedCNumbers:true,search:'CL-042',searchId:'cl-thiep-cuoi-42',sorted:true,detail:true};
    fs.writeFileSync(path.join(out,process.env.REPAIR_PRODUCTION?'production.json':'development.json'),JSON.stringify(result,null,2));
    console.log('CineLove stable references passed',result);
  } finally {
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
