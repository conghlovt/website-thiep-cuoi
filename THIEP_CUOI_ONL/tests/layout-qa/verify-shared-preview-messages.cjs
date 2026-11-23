const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/020-shared-preview-messages');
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
  const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../frontend/src/services/fullTemplateCatalog.json'), 'utf8'));
  const results = [];
  let baseline;
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    await send('Network.enable');
    await send('Network.setBlockedURLs', {urls:['https://*']});
    await send('Emulation.setDeviceMetricsOverride', {width:1280,height:1000,deviceScaleFactor:1,mobile:false});
    for (const collection of [{slug:'cinelove',source:'CINELOVE',count:188},{slug:'chungdoi',source:'CHUNGDOI',count:89}]) {
      await send('Page.navigate', {url:base+'/mau-thiep/'+collection.slug});
      await pause(600);
      await wait(`!!document.querySelector('[data-template-source="${collection.source}"]')`);
      for (let attempt=0;attempt<20;attempt++) {
        const more = await evaluate(`(() => {const button=[...document.querySelectorAll('button')].find(node=>node.textContent.includes('Xem thêm mẫu'));if(!button)return false;button.click();return true;})()`);
        if (!more) break;
        await pause(100);
      }
      const ids = await evaluate(`[...document.querySelectorAll('[data-template-source="${collection.source}"]')].map(card=>card.dataset.templateId)`);
      assert.equal(ids.length, collection.count);
      assert.deepEqual([...ids].sort(), catalog.filter(template=>template.source===collection.source).map(template=>template.id).sort());
      for (const id of ids) {
        await evaluate(`document.querySelector('[data-template-id="${id}"]').click()`);
        await wait(`!!document.querySelector('[aria-label="Mở form gửi lời chúc"]')`);
        await evaluate(`document.querySelector('[aria-label="Mở form gửi lời chúc"]').click()`);
        const settings = await evaluate(`(() => {
          const root=document.querySelector('[data-preview-messages]');
          const panel=root.querySelector('[aria-label="Lời chúc bản xem thử"]');
          const style=getComputedStyle(root);
          return {
            seeds:[...panel.querySelectorAll('li')].map(node=>node.textContent),
            senderLimit:panel.querySelector('[aria-label="Tên người gửi lời chúc mẫu"]').maxLength,
            messageLimit:panel.querySelector('[aria-label="Nội dung lời chúc mẫu"]').maxLength,
            region:style.getPropertyValue('--preview-wish-region'),
            duration:style.getPropertyValue('--preview-wish-transition'),
            textColor:style.getPropertyValue('--preview-wish-text'),
            panelBlur:getComputedStyle(panel).backdropFilter,
            panelHeight:getComputedStyle(panel).maxHeight
          };
        })()`);
        assert.equal(settings.seeds.length,24,id);
        assert.equal(settings.senderLimit,80,id);
        assert.equal(settings.messageLimit,500,id);
        assert.equal(settings.duration,'450ms',id);
        assert.equal(settings.textColor,'#563747',id);
        assert.match(settings.panelBlur,/blur\(20px\)/,id);
        if (!baseline) baseline=settings;
        assert.deepEqual(settings,baseline,id);
        await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
        await wait(`!document.querySelector('[role="dialog"]')`);
        results.push({id,source:collection.source,seeds:settings.seeds.length,sharedSettings:true});
        if (results.length % 25===0) console.log('Shared detail messages verified',results.length);
      }
      console.log('Collection shared messages passed',collection.source,collection.count);
    }
    fs.writeFileSync(path.join(out,process.env.REPAIR_PRODUCTION?'production.json':'development.json'),JSON.stringify({total:results.length,settings:baseline,templates:results},null,2));
    console.log('All 277 detail dialogs share the message seed and configuration');
  } finally {
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
