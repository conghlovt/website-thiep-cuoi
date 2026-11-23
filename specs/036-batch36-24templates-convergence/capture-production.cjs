'use strict';
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { CDPClient } = require('./cdp-client.cjs');
const inventory = require(process.env.QA_INVENTORY ? path.resolve(process.env.QA_INVENTORY) : './source-inventory.json');
const workspace = path.resolve(__dirname, '../..');
const frontend = path.join(workspace, 'THIEP_CUOI_ONL/frontend');
if (process.env.QA_STAGE && !/^[a-z0-9-]+$/.test(process.env.QA_STAGE)) throw new Error('Invalid QA stage');
const out = path.join(workspace, '.tmp-batch36', process.env.QA_STAGE || '');
const profile = path.join(out, 'chrome-profile');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = 5216, debugPort = 9366;
const base = `http://127.0.0.1:${port}`;
async function waitUrl(url) {
  for (let i = 0; i < 240; i++) {
    try { const r = await fetch(url); if (r.ok) return r; } catch {}
    await sleep(250);
  }
  throw new Error(`Unavailable: ${url}`);
}
function kill(proc) {
  if (!proc?.pid) return;
  try { execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
}
const rootCode = `const doc = document.querySelector('iframe').contentDocument;
 const root = doc.querySelector('[data-autoscroll-root]') || doc.querySelector('[class*="customScroll"], [data-cd-scroll-container]') ||
 [doc.getElementById('app-view-index'), doc.querySelector('.pc-content'), doc.querySelector('.pc-container'),doc.scrollingElement,doc.documentElement,doc.body].find(e=>e&&e.scrollHeight>e.clientHeight+10)||doc.scrollingElement;`;
async function main() {
  fs.mkdirSync(out, {recursive:true});
  if (!profile.startsWith(workspace + path.sep)) throw new Error('Invalid QA profile');
  let server, chrome, cdp;
  const reportFile = path.join(out, 'report.json');
  const report = process.env.QA_RESUME && fs.existsSync(reportFile)
    ? JSON.parse(fs.readFileSync(reportFile, 'utf8')).filter(r => r.geometry) : [];
  try {
    if (!process.env.QA_EXTERNAL_SERVER) server = spawn(process.execPath, [path.join(frontend,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port',String(port),'--strictPort'], {cwd:frontend,stdio:'inherit',windowsHide:true});
    await waitUrl(base);
    chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'--headless=new','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore',windowsHide:true});
    await waitUrl(`http://127.0.0.1:${debugPort}/json/version`);
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
    cdp = new CDPClient(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await cdp.connect(); await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
    let errors=[];
    cdp.onEvent=m=>{if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
    const selected=process.env.QA_CODES ? inventory.filter(t=>process.env.QA_CODES.split(',').includes(t.code)) : inventory;
    for(const item of selected) for(const [width,height] of [[390,844],[1280,800]]) {
      if (report.some(r => r.code === item.code && r.width === width && r.geometry)) continue;
      errors=[];
      const result={code:item.code,slug:item.slug,width,height,shots:[]};
      report.push(result);
      await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
      await cdp.send('Page.navigate',{url:`${base}/template/${item.slug}/preview`});
      await sleep(500);
      const ready=await cdp.eval(`(async()=>{for(let i=0;i<100;i++){const f=document.querySelector('iframe');if(f?.contentDocument?.querySelector('[data-node-id]')&&getComputedStyle(f).opacity==='1')return true;await new Promise(r=>setTimeout(r,150));}return false;})()`);
      if(!ready){result.error='iframe not ready';continue;}
      await sleep(800);
      const opener=await cdp.eval(`(()=>{${rootCode}
        const selectors=['.slr-ui-open-button','.photobooth-opening__cta','.opening-envelope-page','.envelope-container','.animated-envelope-component','.card-opening-container','.canvas-sliding-door__seal','.ip-skip-btn'];
        for(const s of selectors){const e=doc.querySelector(s);if(!e)continue;const r=e.getBoundingClientRect(),f=document.querySelector('iframe').getBoundingClientRect();if(r.width>5&&r.height>5&&r.top<doc.defaultView.innerHeight)return {selector:s,x:f.left+r.left+r.width/2,y:f.top+Math.max(5,r.top+Math.min(r.height/2,300))};} return null;})()`);
      result.opener=opener;
      if(opener){
        const shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${item.code}-${width}-cover.png`),Buffer.from(shot.data,'base64'));
        for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,x:opener.x,y:opener.y,button:'left',clickCount:1,pointerType:'mouse'});
        await sleep(3200);
      }
      // A real wheel gesture pauses preview autoscroll before controlled capture.
      await cdp.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:width/2,y:height/2,deltaX:0,deltaY:1,pointerType:'mouse'});
      result.opened=await cdp.eval(`document.querySelector('iframe').contentDocument.documentElement.dataset.clCoverOpen`);
      const dims=await cdp.eval(`(()=>{${rootCode}return {height:root.scrollHeight,viewport:root.clientHeight,width:root.clientWidth};})()`);
      result.dimensions=dims;
      // Reveal the complete invitation before settled visual capture. A large
      // screenshot stride alone can jump over nodes below the 70% reveal line.
      await cdp.eval(`(async()=>{${rootCode}
        for(let y=0;y<root.scrollHeight;y+=300){root.scrollTop=y;doc.defaultView.scrollTo(0,y);root.dispatchEvent(new Event('scroll'));doc.defaultView.dispatchEvent(new Event('scroll'));await new Promise(r=>setTimeout(r,100));}
        root.scrollTop=0;doc.defaultView.scrollTo(0,0);root.dispatchEvent(new Event('scroll'));doc.defaultView.dispatchEvent(new Event('scroll'));
      })()`);
      const step=Math.max(300,Math.min(height,dims.viewport)-100);
      for(let y=0,index=0;y<dims.height;y+=step,index++){
        await cdp.eval(`(()=>{${rootCode}root.scrollTop=${y};doc.defaultView.scrollTo(0,${y});root.dispatchEvent(new Event('scroll'));doc.defaultView.dispatchEvent(new Event('scroll'));})()`);
        await sleep(1900);
        const shot=await cdp.send('Page.captureScreenshot',{format:'png'});
        const name=`${item.code}-${width}-${String(index).padStart(2,'0')}.png`;
        fs.writeFileSync(path.join(out,name),Buffer.from(shot.data,'base64'));
        result.shots.push(name);
      }
      result.geometry=await cdp.eval(`(()=>{${rootCode}
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y+root.scrollTop,w:r.width,h:r.height};};
        return {overflow:root.scrollWidth>doc.defaultView.innerWidth+2,broken:[...doc.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),
        nodes:[...doc.querySelectorAll('[data-node-id]')].map(e=>({id:e.dataset.nodeId,type:e.className,text:(e.innerText||'').slice(0,240),rect:rect(e),opacity:getComputedStyle(e).opacity,z:getComputedStyle(e).zIndex})),
        calendars:[...doc.querySelectorAll('.calendar')].map(e=>({rect:rect(e),opacity:getComputedStyle(e).opacity,text:e.innerText})),
        videos:[...doc.querySelectorAll('video')].map(e=>({paused:e.paused,muted:e.muted,loop:e.loop,ready:e.readyState}))};})()`);
      result.presentation=await cdp.eval(`(()=>{${rootCode}
        const source=JSON.parse(doc.getElementById('cinelove-source-template').textContent);
        const entries=Object.entries(source.nodes).flatMap(([id,definition])=>{const box=doc.querySelector('[data-node-id="'+id+'"]'),editable=box?.querySelector('[contenteditable]');if(!box||!editable||getComputedStyle(box).display==='none')return[];const r=editable.getBoundingClientRect();return[{id,text:editable.innerText,rect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},font:getComputedStyle(editable).fontFamily,size:getComputedStyle(editable).fontSize,color:getComputedStyle(editable).color,opacity:getComputedStyle(editable).opacity}];});
        const overlaps=[];for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){const a=entries[i],b=entries[j],x=Math.min(a.rect.right,b.rect.right)-Math.max(a.rect.left,b.rect.left),y=Math.min(a.rect.bottom,b.rect.bottom)-Math.max(a.rect.top,b.rect.top);if(x>12&&y>4)overlaps.push({first:a.id,second:b.id,x,y,firstText:a.text.slice(0,100),secondText:b.text.slice(0,100)});}
        return {text:entries,overlaps,maps:[...doc.querySelectorAll('[data-cl-map-address]')].map(e=>({text:e.textContent,href:e.href})),depth:[...doc.querySelectorAll('[data-cl-depth-delay]')].map(e=>({id:e.dataset.nodeId,layer:e.dataset.clDepthLayer,delay:e.dataset.clDepthDelay,dependencies:e.dataset.clDepthDependencies})),photos:[...doc.querySelectorAll('.photo-bg-wrap')].map(e=>({node:e.closest('[data-node-id]')?.dataset.nodeId,url:getComputedStyle(e).backgroundImage}))};})()`);
      result.errors=[...errors];
      fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
      console.log(item.code,width,'shots',result.shots.length,'broken',result.geometry.broken.length,'overflow',result.geometry.overflow,'errors',errors.length);
    }
  } finally {
    cdp?.close();kill(chrome);kill(server);
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
    fs.writeFileSync(path.join(out,'owned-processes.json'),JSON.stringify({server:server?.pid,chrome:chrome?.pid,stopped:true}));
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
