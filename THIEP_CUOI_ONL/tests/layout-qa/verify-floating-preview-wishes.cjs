const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, stopChrome, CDP_PORT } = require('./chrome-harness');
const base = process.env.BASE_URL || 'http://127.0.0.1:5174';
const out = path.resolve(__dirname, '../../../specs/017-floating-preview-wishes');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(); let seq = 0;
  const writes=[];
  ws.onmessage = ({data}) => {const m=JSON.parse(data), p=pending.get(m.id);if(m.method==='Network.requestWillBeSent'&&!['GET','HEAD','OPTIONS'].includes(m.params.request.method))writes.push({method:m.params.request.method,url:m.params.request.url});if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result)}};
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
  const results = [];
  try {
    await send('Page.enable');
    await send('Page.bringToFront');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['https://*'] });
    for (const width of [1280, 390]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: base + '/mau-thiep/cinelove' });
      await pause(600);
      await wait(`!!document.querySelector('[data-template-id="cl-thiep-cuoi-42"]')`);
      // An older session may contain only the original seeds and local additions.
      await evaluate(`sessionStorage.setItem('template-demo-wishes:v1:cl-thiep-cuoi-42', JSON.stringify([
        {id:'w-1',senderName:'Minh Quân & Thu Trang',avatarColor:'#ffe4e6',avatarInitial:'Q',message:'stale-seed-must-refresh',timeAgo:'Vừa xong'},
        {id:'local-saved',senderName:'Bạn xem trước',avatarColor:'#ffe4e6',avatarInitial:'B',message:'Lời chúc đã lưu trong phiên cũ',timeAgo:'Hôm qua'}
      ]))`);
      await evaluate(`document.querySelector('[data-template-id="cl-thiep-cuoi-42"]').click()`);
      await wait(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]')?.disabled === false`);
      assert.equal(await evaluate(`!!document.querySelector('[data-floating-wishes]')`), false);
      await evaluate(`document.querySelector('[aria-label="Chạm để mở thiệp xem trước"]').click()`);
      await wait(`!!document.querySelector('[data-wish-sequence="0"]')`);
      await pause(600);
      const initialTop = await evaluate(`document.querySelector('[data-wish-sequence="0"]').getBoundingClientRect().top`);
      await wait(`!!document.querySelector('[data-wish-sequence="1"]')`);
      await pause(600);
      const shiftedTop = await evaluate(`document.querySelector('[data-wish-sequence="0"]').getBoundingClientRect().top`);
      assert.ok(shiftedTop < initialTop - 10, JSON.stringify({ initialTop, shiftedTop }));
      await wait(`!!document.querySelector('[data-wish-sequence="2"]')`);
      await pause(500);
      const stack = await evaluate(`(() => {
        const stream = document.querySelector('[data-floating-wishes]');
        const rect = stream.getBoundingClientRect();
        const bubble = stream.querySelector('[data-wish-sequence]');
        const style = getComputedStyle(bubble);
        const preview = document.querySelector('[data-detail-preview]').getBoundingClientRect();
        return { count: stream.children[0].children.length, left: rect.left, right: rect.right,
          top: rect.top, bottom: rect.bottom, color: style.color, background: style.backgroundColor,
          previewHeight: preview.height, previewBottom: preview.bottom,
          pointerEvents: getComputedStyle(stream).pointerEvents, animation: style.animationName };
      })()`);
      assert.ok(stack.count >= 3 && stack.count <= 7);
      assert.ok(stack.left >= 0 && stack.right <= width && stack.top >= 0 && stack.bottom <= 900);
      assert.equal(stack.pointerEvents, 'none');
      assert.equal(stack.animation, 'preview-wish-arrive');
      const occupiedRatio = (stack.previewBottom - stack.top) / stack.previewHeight;
      assert.ok(occupiedRatio > .32 && occupiedRatio < .34, JSON.stringify({occupiedRatio, stack}));
      assert.equal(stack.color, 'rgb(86, 55, 71)');
      const composerBar = await evaluate(`(() => {
        const button=document.querySelector('[data-preview-messages] button[aria-expanded]');
        const rect=button.getBoundingClientRect();
        return {text:button.textContent.trim(),top:rect.top,width:rect.width};
      })()`);
      assert.equal(composerBar.text, 'Gửi lời chúc…');
      assert.ok(composerBar.top >= stack.bottom && composerBar.width > 180);
      await screenshot('floating-' + width);
      assert.equal(await evaluate(`document.querySelectorAll('[aria-label="Ẩn hiệu ứng lời chúc"], [aria-label="Hiện hiệu ứng lời chúc"]').length`), 0);
      await evaluate(`document.querySelector('[data-preview-messages] button[aria-expanded]').click()`);
      assert.equal(await evaluate(`!!document.querySelector('[data-floating-wishes]')`), false);
      await evaluate(`document.querySelector('[aria-label="Tên người gửi lời chúc mẫu"]').focus()`);
      await send('Input.insertText', { text: 'Khách xem thử' });
      await evaluate(`document.querySelector('[aria-label="Nội dung lời chúc mẫu"]').focus()`);
      await send('Input.insertText', { text: 'Chúc mừng hạnh phúc!' });
      await evaluate(`document.querySelector('[aria-label="Gửi lời chúc mẫu"]').click()`);
      await wait(`document.querySelector('[data-preview-messages] [role="alert"]')?.textContent.includes('bản demo')`);
      assert.equal(await evaluate(`document.querySelectorAll('[aria-label="Danh sách lời chúc mẫu"] li').length`), 25);
      assert.ok(await evaluate(`document.querySelector('[aria-label="Danh sách lời chúc mẫu"]').textContent.includes('Lời chúc đã lưu trong phiên cũ')`));
      assert.equal(await evaluate(`document.querySelector('[aria-label="Danh sách lời chúc mẫu"]').textContent.includes('stale-seed-must-refresh')`),false);
      const glass = await evaluate(`(() => {
        const panel=document.querySelector('[aria-label="Lời chúc bản xem thử"]');
        const style=getComputedStyle(panel);
        return {backdrop:style.backdropFilter,background:style.backgroundImage,border:style.borderTopColor};
      })()`);
      assert.match(glass.backdrop, /blur\(20px\)/);
      assert.match(glass.background, /linear-gradient/);
      await screenshot('glass-panel-' + width);
      await evaluate(`document.querySelector('[aria-label="Đóng lời chúc"]').click()`);
      await wait(`!!document.querySelector('[data-floating-wishes]')`);
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await wait(`document.querySelector('[data-floating-wishes]')?.dataset.reducedMotion === 'true'`);
      const reduced = await evaluate(`[...document.querySelectorAll('[data-wish-sequence]')].map(node => ({ sequence: node.dataset.wishSequence, animation: getComputedStyle(node).animationName }))`);
      await pause(2400);
      assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-wish-sequence]')].map(node => ({ sequence: node.dataset.wishSequence, animation: getComputedStyle(node).animationName }))`), reduced);
      assert.ok(reduced.every(item => item.animation === 'none'));
      await send('Emulation.setEmulatedMedia', { features: [] });
      await evaluate(`document.querySelector('[aria-label="Đóng"]').click()`);
      assert.equal(await evaluate(`document.querySelectorAll('iframe').length`), 0);
      results.push({ width, initialTop, shiftedTop, stack, glass, seedCount:24, legacyAdditionPreserved:true, hideShow: true, composerDemoBlocked: true, reducedMotionStatic: true, closeStopped: true });
    }
    assert.deepEqual(writes, []);
    fs.writeFileSync(path.join(out, process.env.REPAIR_PRODUCTION ? 'production.json' : 'development.json'), JSON.stringify({ results, writes }, null, 2));
    console.log('Floating wishes move upward and preserve demo controls', results.map(result => result.width));
  } finally {
    await send('Page.close');
    ws.close();
    stopChrome();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
