const fs = require('node:fs');
const path = require('node:path');
const { ensureChrome, CDP_PORT, stopChrome } = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async () => {
  await ensureChrome();
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, {method:'PUT'})).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl); const pending=new Map();let id=0;
  ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
  await new Promise(r=>ws.onopen=r);
  const send=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
  await send('Page.navigate',{url:'http://127.0.0.1:5173/preview/thiep-cuoi-42'});
  await new Promise(r=>setTimeout(r,6000));
  console.log(await evaluate(`(() => {const d=document.querySelector('iframe')?.contentDocument; if(!d)return 'no frame';const s=d.querySelector('[data-autoscroll-root]');s.scrollTop=s.scrollHeight;return 'scrolled';})()`));
  await new Promise(r=>setTimeout(r,2500));
  console.log(JSON.stringify(await evaluate(`(() => {const d=document.querySelector('iframe').contentDocument;const s=d.querySelector('[data-autoscroll-root]');const n=d.querySelector('[data-node-id="pZ80uzN0qd"]');return {scroll:[s.scrollTop,s.scrollHeight,s.clientHeight],root:d.getElementById('root-page-container').getBoundingClientRect().toJSON(),nodes:[n,...n.querySelectorAll('*')].map(x=>({tag:x.tagName,style:x.getAttribute('style'),text:x.textContent,rect:x.getBoundingClientRect().toJSON(),computed:{display:d.defaultView.getComputedStyle(x).display,opacity:d.defaultView.getComputedStyle(x).opacity,font:d.defaultView.getComputedStyle(x).font,height:d.defaultView.getComputedStyle(x).height}}))};})()`),null,2));
  const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'c42-footer-before.png'),Buffer.from(shot.data,'base64'));
  await send('Page.close');ws.close();stopChrome();
})().catch(e=>{console.error(e);stopChrome();process.exitCode=1;});
