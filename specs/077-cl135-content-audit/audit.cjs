const fs = require('fs');
const {ensureChrome, CDP_PORT} = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async () => {
  await ensureChrome();
  const base = `http://127.0.0.1:${CDP_PORT}`;
  const tab = await (await fetch(base + '/json/new?about:blank', {method:'PUT'})).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => ws.onopen = resolve);
  let id = 0;
  const pending = new Map();
  ws.onmessage = e => {const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id);};
  const send = (method,params={}) => new Promise(resolve => {pending.set(++id,resolve);ws.send(JSON.stringify({id,method,params}));});
  const run = async expression => {
    const result = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result?.value;
  };
  await send('Page.enable');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const source = JSON.parse(fs.readFileSync('THIEP_CUOI_ONL/frontend/public/legacy/cinelove/config/thiep-cuoi-135.json','utf8'));
  const results=[];
  for(const width of [390,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,mobile:width===390,deviceScaleFactor:1});
    await send('Page.navigate',{url:'http://127.0.0.1:5173/legacy/cinelove/cinelove.me/template/thiep-cuoi-135/preview.html?audit=content'});
    for(let i=0;i<150;i++) {
      if(await run(`!!document.querySelector('.v5-open')`))break;
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    await run(`Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))])`);
    await run(`document.querySelector('.v5-open').click()`);
    for(let i=0;i<100;i++) {
      if(await run(`document.querySelector('[data-v5-cover]').hidden`))break;
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    const metrics = await run(`(()=>{
      const candidates=[document.scrollingElement,...document.querySelectorAll('*')].filter(e=>e&&e.clientHeight>200&&e.scrollHeight>e.clientHeight+50&&(e===document.scrollingElement||/auto|scroll/.test(getComputedStyle(e).overflowY)));
      candidates.sort((a,b)=>(b.scrollHeight-b.clientHeight)-(a.scrollHeight-a.clientHeight));
      window.contentAuditRoot=candidates[0]||document.scrollingElement;
      window.contentAuditSeen=new Set();
      const r=window.contentAuditRoot;
      return {scrollHeight:r.scrollHeight,clientHeight:r.clientHeight,tag:r.tagName,className:r.className,rootCanvasHeight:document.getElementById('root-page-container')?.getBoundingClientRect().height};
    })()`);
    const frames=[];
    const max=metrics.scrollHeight-metrics.clientHeight;
    const positions=[...new Set([...Array.from({length:Math.ceil(max/(metrics.clientHeight*.75))+1},(_,i)=>Math.min(max,Math.round(i*metrics.clientHeight*.75))),max])];
    for(let index=0;index<positions.length;index++) {
      await run(`window.contentAuditRoot.scrollTo({top:${positions[index]},behavior:'instant'})`);
      await new Promise(resolve=>setTimeout(resolve,250));
      const state=await run(`(()=>{
        const source=JSON.parse(document.getElementById('cinelove-source-template').textContent);
        for(const id of Object.keys(source.nodes||{})) {
          const n=document.querySelector('[data-node-id="'+id+'"]');
          if(!n)continue;
          const r=n.getBoundingClientRect(),s=getComputedStyle(n);
          if(r.height>0&&r.width>0&&r.bottom>0&&r.top<innerHeight&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.9)window.contentAuditSeen.add(id);
        }
        return {scrollTop:window.contentAuditRoot.scrollTop,seen:[...window.contentAuditSeen]};
      })()`);
      const shot=await send('Page.captureScreenshot',{format:'png'});
      const file=`specs/077-cl135-content-audit/screenshots/content-${width}-${index}.png`;
      fs.writeFileSync(file,Buffer.from(shot.data,'base64'));
      frames.push({file,...state});
    }
    const content=await run(`(()=>{
      const expected=JSON.parse(document.getElementById('cinelove-source-template').textContent).nodes;
      const nodes=Object.entries(expected).map(([id,n])=>{
        const el=document.querySelector('[data-node-id="'+id+'"]');
        const s=el&&getComputedStyle(el);
        return {id,type:n.type?.resolvedName,sourceText:n.props?.text||'',exists:!!el,seen:window.contentAuditSeen.has(id),display:s?.display,opacity:s?.opacity,text:el?.innerText||''};
      });
      return {nodes,text:document.body.innerText,links:[...document.querySelectorAll('a[href]')].map(a=>({text:a.innerText,href:a.href})),buttons:[...document.querySelectorAll('button')].map(b=>({text:b.innerText,hidden:!b.getClientRects().length})),coverHidden:document.querySelector('[data-v5-cover]').hidden};
    })()`);
    const missingText=content.nodes.filter(n=>n.sourceText&&(!n.exists||!n.seen));
    results.push({width,metrics,frames,...content,missingText});
    console.log(JSON.stringify({width,metrics,sourceNodes:Object.keys(source.nodes).length,missingText}));
  }
  fs.writeFileSync('specs/077-cl135-content-audit/render-audit.json',JSON.stringify(results,null,2));
  ws.close();
  await fetch(base+'/json/close/'+tab.id);
})().catch(error=>{console.error(error);process.exit(1)});
