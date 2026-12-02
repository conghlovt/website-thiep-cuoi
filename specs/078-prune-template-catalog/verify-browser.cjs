const fs = require('fs');
const {ensureChrome,CDP_PORT} = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
(async()=>{
  await ensureChrome();
  const base=`http://127.0.0.1:${CDP_PORT}`;
  const tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);pending.get(m.id)?.(m.result);pending.delete(m.id)};
  const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
  const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  const go=async path=>{await send('Page.navigate',{url:'http://127.0.0.1:5173'+path});};
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,mobile:false,deviceScaleFactor:1});
  await go('/mau-thiep/cinelove');
  for(let i=0;i<150;i++){if(await run(`!!document.querySelector('[data-template-id]')`))break;await delay(100)}
  const before=await run(`localStorage.getItem('cinelove_pages_v1')`);
  const stats=await run(`(async()=>{const s=await import('/src/services/catalogService.ts');const all=s.getAllTemplates();return {total:all.length,wedding:all.filter(t=>t.eventType==='WEDDING').length,withCover:s.filterTemplates({opening:'WITH_OPENING'}).length,withoutCover:s.filterTemplates({opening:'WITHOUT_OPENING'}).length,ids:all.map(t=>t.id)}})()`);
  if(stats.total!==157||stats.wedding!==157||stats.withCover!==118||stats.withoutCover!==39)throw Error(JSON.stringify(stats));
  const removed=JSON.parse(fs.readFileSync('specs/078-prune-template-catalog/removed-templates.json','utf8'));
  if(removed.some(t=>stats.ids.includes(t.id)))throw Error('Retired entry still in runtime catalog');
  fs.mkdirSync('specs/078-prune-template-catalog/screenshots',{recursive:true});
  const gallery=[];
  for(const width of [390,1280])for(const opening of ['with','without']){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width<600,deviceScaleFactor:1});
    await go('/mau-thiep/cinelove?opening='+opening);
    for(let i=0;i<100;i++){if(await run(`!!document.querySelector('[data-template-id]')`))break;await delay(100)}
    const state=await run(`(async()=>{const cards=[...document.querySelectorAll('[data-template-id]')];await Promise.all(cards.slice(0,4).flatMap(c=>[...c.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))));return {ids:cards.map(c=>c.dataset.templateId),firstImages:cards.slice(0,4).map(c=>c.querySelector('img')?.naturalWidth||0)}})()`);
    if(!state.ids.length||removed.some(t=>state.ids.includes(t.id))||state.firstImages.some(x=>!x))throw Error(JSON.stringify(state));
    const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`specs/078-prune-template-catalog/screenshots/catalog-${opening}-${width}.png`,Buffer.from(shot.data,'base64'));gallery.push({width,opening,...state});
  }
  const redirects=[];
  const paths=removed.map(t=>'/template/'+t.originalSlug+'/preview').concat(removed.slice(0,5).map(t=>'/editor-template/'+t.id),['/preview/cl135','/preview?template=C135']);
  for(const path of paths){
    await go(path);let redirected=false;
    for(let i=0;i<120;i++){if(await run(`location.pathname==='/mau-thiep/cinelove'`)){redirected=true;break}await delay(50)}
    if(!redirected)throw Error('Retired route still active: '+path);
    redirects.push({path,redirected});
  }
  const retained=[];
  for(const n of [122,129,153]){
    await go('/template/thiep-cuoi-'+n+'/preview');let ready=false;
    for(let i=0;i<150;i++){if(await run(`document.querySelector('iframe')?.contentDocument?.querySelector('[data-v5-cover]')?.dataset.v5Cover==='CL${n}'`)){ready=true;break}await delay(100)}
    if(!ready)throw Error('Retained preview unavailable: CL'+n);
    retained.push({code:'CL'+n,ready});
  }
  const after=await run(`localStorage.getItem('cinelove_pages_v1')`);
  if(before!==after)throw Error('Retired editor created or modified local drafts');
  fs.writeFileSync('specs/078-prune-template-catalog/browser-verification.json',JSON.stringify({stats,gallery,redirects,retained,localDraftsUnchanged:true},null,2));
  console.log('PASS: 157 wedding templates, 118/39 cover filters, 38 retired redirects, 3 retained previews, local drafts unchanged');
  ws.close();await fetch(base+'/json/close/'+tab.id);
})().catch(e=>{console.error(e);process.exit(1)});
