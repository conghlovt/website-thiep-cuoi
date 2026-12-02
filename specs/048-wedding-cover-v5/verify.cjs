const assert = require('node:assert/strict');
const fs = require('node:fs');
const {ensureChrome,stopChrome,CDP_PORT} = require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
const remote = process.env.QA_REMOTE === '1';
const syncOnly = process.env.QA_SYNC === '1';
const realApi = process.env.QA_REAL_API === '1';
const published = remote || process.env.QA_PUBLISHED === '1';
const guestRoute = published || process.env.QA_GUEST_ROUTE === '1';
const profiles = require('../../THIEP_CUOI_ONL/frontend/src/features/invitation/weddingCoverV5Profiles.json');
async function verify() {
  await ensureChrome();
  const endpoint = 'http://127.0.0.1:'+CDP_PORT;
  const tab = await (await fetch(endpoint+'/json/new?about:blank',{method:'PUT'})).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => socket.onopen = resolve);
  let id = 0;
  const calls = new Map();
  socket.onmessage = ({data}) => {
    const result = JSON.parse(data);
    calls.get(result.id)?.(result);
    calls.delete(result.id);
  };
  const send = (method,params={}) => new Promise((resolve,reject) => {
    calls.set(++id,r=>r.error?reject(Error(JSON.stringify(r.error))):resolve(r.result));
    socket.send(JSON.stringify({id,method,params}));
  });
  const run = async (expression, outer = false) => {
    const target = guestRoute && !outer ? `document.querySelector('iframe')?.contentWindow?.eval(${JSON.stringify(expression)})` : expression;
    const r = await send('Runtime.evaluate',{expression:target,returnByValue:true});
    if(r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const wait = async (expression, outer = false) => {
    for(let i=0;i<100;i++) {if(await run(expression,outer))return;await delay(100);}
    throw Error('Timed out: '+expression);
  };
  const results = [];
  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs',{urls:['https://*']});
    if (syncOnly) {
      await send('Page.navigate',{url:'http://127.0.0.1:5174/favicon.svg'});
      await wait(`location.port==='5174'`,true);
      const result = await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:`(async()=>{
        const {syncPageToServer} = await import('/src/features/cinelove-editor/cineLoveAutosave.ts');
        const payloads=[];
        const originalFetch=window.fetch;
        const suffix=crypto.randomUUID();
        let backendId='qa-v5';
        let token;
        if (${realApi}) {
          const registration = await originalFetch('/api/v1/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'cover-qa-'+suffix+'@example.com',password:crypto.randomUUID(),fullName:'Cover V5 local QA'})});
          if(!registration.ok) throw Error('Local QA registration failed: '+registration.status);
          token=(await registration.json()).data.token;
          backendId=undefined;
        }
        window.fetch=async (url,options)=>{
          if (!options?.body || !String(url).includes('/invitations')) return originalFetch(url,options);
          payloads.push(JSON.parse(options.body));
          if (${realApi}) {
            const headers=new Headers(options.headers);
            headers.set('Authorization','Bearer '+token);
            return originalFetch(url,{...options,headers});
          }
          return new Response(JSON.stringify({data:{id:'qa-v5'}}),{headers:{'Content-Type':'application/json'}});
        };
        const settings={status:'published',customSlug:'qa-v5-published'+(${realApi}?'-'+suffix:''),pageName:'Published',sharedData:{brideName:'Published Bride'}};
        const page={pageId:'qa-v5',backendId,sourceTemplateId:'cl-thiep-cuoi-164',localRevision:5,publishedRevision:4,publishedSettings:settings,publishedDesignState:{photo:{imageUrl:'/published.jpg'}},settings:{...settings,customSlug:'qa-v5-draft',sharedData:{brideName:'Draft Bride'}},designState:{photo:{imageUrl:'/draft.jpg'}}};
        const sync=await syncPageToServer(page);
        if (!${realApi}) return payloads[0];
        if(!sync.backendId) throw Error('No invitation ID returned by local API');
        try {
          await syncPageToServer({...page,backendId:sync.backendId,localRevision:6});
          const response=await originalFetch('/api/v1/invitations/public/'+settings.customSlug);
          if(!response.ok) throw Error('Public read failed: '+response.status);
          return (await response.json()).data;
        } finally {
          const cleanup=await originalFetch('/api/v1/invitations/'+sync.backendId,{method:'DELETE',headers:{Authorization:'Bearer '+token}});
          if(!cleanup.ok) throw Error('QA invitation cleanup failed: '+cleanup.status);
        }
      })()`});
      if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
      const payload = result.result.value;
      assert.match(payload.slug,/^qa-v5-published(?:-|$)/);
      assert.equal(payload.brideName,'Published Bride');
      const canvas = JSON.parse(payload.editorData);
      assert.equal(canvas.revision,4);
      assert.equal(canvas.designState.photo.imageUrl,'/published.jpg');
      results.push({passed:true,slug:payload.slug,revision:canvas.revision,photo:canvas.designState.photo.imageUrl});
      return;
    }
    if (published) {
      await send('Page.addScriptToEvaluateOnNewDocument',{source:`if (window === top && location.port === '5187') {
        const profiles = ${JSON.stringify(profiles)};
        const pages = Object.entries(profiles).map(([slug, profile]) => {
          const nodeId = profile.photoNodes[0];
          const imageUrl = '/images/covers/v5/' + profile.code + '/' + profile.photo_file;
          const settings = {pageName:'QA',customSlug:'qa-v5-'+slug,status:'published',openingEffect:'envelope',autoScroll:false};
          const sharedData = {brideName:'Nguyễn Hoàng Phương Anh',groomName:'Trần Quốc Bảo Minh',weddingDate:'2027-02-14',events:[]};
          return {pageId:'qa-'+slug,sourceTemplateId:'cl-'+slug,demoUrl:'/legacy/cinelove/cinelove.me/template/'+slug+'/preview.html',settings:{...settings,sharedData:{...sharedData,brideName:'Draft QA'}},publishedSettings:{...settings,sharedData},designState:{},publishedDesignState:{[nodeId]:{nodeId,type:'photo',imageUrl:imageUrl+'?published=1'}}};
        });
        if (${remote}) {
          localStorage.removeItem('cinelove_pages_v1');
          const fetchOriginal = window.fetch.bind(window);
          window.fetch = (url, options) => {
            const endpoint = '/api/v1/invitations/public/';
            if (!String(url).startsWith(endpoint)) return fetchOriginal(url, options);
            const page = pages.find(entry => entry.settings.customSlug === String(url).slice(endpoint.length));
            const editorData = page && JSON.stringify({engine:'CINELOVE_CANVAS_V1',settings:page.publishedSettings,designState:page.publishedDesignState});
            return Promise.resolve(new Response(JSON.stringify({data:page && {id:page.pageId,templateId:page.sourceTemplateId,editorData}}),{headers:{'Content-Type':'application/json'}}));
          };
        } else localStorage.setItem('cinelove_pages_v1',JSON.stringify(pages));
      }`});
    }
    for(const width of (process.env.QA_NARROW === '1' ? [320] : [390,1280])) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:width===320?568:width===390?844:800,mobile:width<600,deviceScaleFactor:1});
      for(const n of (process.env.QA_TEMPLATE ? [Number(process.env.QA_TEMPLATE)] : process.env.QA_HERO === '1' ? [49,96] : process.env.QA_GESTURE === '1' ? [15,75,96] : [164,49,3,15,75,87,96])) {
        try {
          const guest = width === 320 ? 'Ông Nguyễn Hoàng Văn Minh & Gia Đình' : 'QA';
          const url = guestRoute ? `http://127.0.0.1:5187/thiep/${published?'qa-v5-':''}thiep-cuoi-${n}?khach=${encodeURIComponent(guest)}` : `http://127.0.0.1:5186/legacy/cinelove/cinelove.me/template/thiep-cuoi-${n}/preview.html?guest=${encodeURIComponent(guest)}`;
          await send('Page.navigate',{url});
          await wait(`document.querySelector('[data-v5-cover]') && [...document.querySelectorAll('[data-v5-cover] img')].every(i=>i.complete && i.naturalWidth)`);
          if (guestRoute) await wait(`document.querySelector('iframe') && Number(getComputedStyle(document.querySelector('iframe')).opacity) >= 0.99`,true);
          if (published) {
            await wait(`document.querySelector('[data-v5-cover]').textContent.includes('Nguyễn Hoàng Phương Anh') && document.querySelector('img[alt="Ảnh cưới"]').src.endsWith('?published=1')`);
            assert.ok(await run(`document.querySelector('[data-v5-cover]').textContent.includes('14/02/2027')`));
            assert.equal(await run(`document.querySelector('[data-v5-cover]').textContent.includes('Draft QA')`),false);
            await delay(1300);
          }
          const closed = await run(`(()=>{const r=document.querySelector('[data-v5-cover]');const b=r.querySelector('.v5-open').getBoundingClientRect();return {code:r.dataset.v5Cover,names:[...r.querySelectorAll('.v5-copy')].map(e=>e.textContent),fits:b.bottom<=innerHeight && b.top>=0,pending:!!document.documentElement.dataset.v5Pending}})()`);
          assert.equal(closed.pending,true);
          assert.equal(closed.fits,true);
          assert.ok(closed.names.includes(guest));
          const clipped = await run(`Array.from(document.querySelectorAll('.v5-copy')).filter(e=>e.firstElementChild && (e.firstElementChild.scrollHeight>e.clientHeight+1 || e.firstElementChild.scrollWidth>e.clientWidth+1)).map(e=>e.textContent)`);
          assert.deepEqual(clipped,[]);
          const screenshot = await send('Page.captureScreenshot',{format:'png'});
          fs.writeFileSync(__dirname+'/'+closed.code+'-'+width+(published?'-published':guestRoute?'-guest':'')+'.png',Buffer.from(screenshot.data,'base64'));
          await run(`window.qaOpenCount=0;window.qaFrames=[];window.qaLastFrame=performance.now();document.addEventListener('cl:cover-open',()=>window.qaOpenCount++);requestAnimationFrame(function sample(now){window.qaFrames.push(now-window.qaLastFrame);window.qaLastFrame=now;if(!window.qaOpenCount)requestAnimationFrame(sample)});true`);
          if (width < 600 && guestRoute) {
            const point = await run(`(()=>{const b=document.querySelector('.v5-open').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
            const offset = await run(`(()=>{const b=document.querySelector('iframe').getBoundingClientRect();return {x:b.left,y:b.top}})()`,true);
            await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x+offset.x,y:point.y+offset.y}]});
            await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            await wait(`document.querySelector('[data-v5-cover]').getAnimations().length > 0`);
          } else await run(`document.querySelector('.v5-open').click();true`);
          await run(`document.querySelector('.v5-open').click();true`);
          assert.equal(await run('window.qaOpenCount'),0);
          const heroTransform = process.env.QA_HERO === '1' ? await run(`document.querySelector('[data-v5-cover] img[alt="Ảnh cưới"]').getAnimations()[0]?.effect.getKeyframes().at(-1).transform`) : undefined;
          if (process.env.QA_HERO === '1') assert.match(heroTransform,/^translate\([^%]+px\) scale\(/);
          if (n===3) {
            assert.equal(await run(`document.querySelectorAll('[data-v5-panel]').length`),3);
            assert.ok(await run(`Array.from(document.querySelectorAll('[data-v5-panel]')).slice(0,2).every(panel=>panel.getAnimations().length===1)`));
          }
          if (published && width===390) {
            await delay(390);
            const frame = await send('Page.captureScreenshot',{format:'png'});
            fs.writeFileSync(__dirname+'/'+closed.code+'-opening.png',Buffer.from(frame.data,'base64'));
          }
          await wait(`document.querySelector('[data-v5-cover]').hidden`);
          assert.equal(await run('window.qaOpenCount'),1);
          assert.equal(await run(`document.documentElement.hasAttribute('data-v5-pending')`),false);
          const frameStats = await run(`(()=>{const frames=window.qaFrames.slice(1).sort((a,b)=>a-b);return {count:frames.length,p95:frames[Math.floor(frames.length*.95)]}})()`);
          if (n===3) assert.equal(await run(`document.querySelectorAll('[data-v5-panel]').length`),0);
          if (published && width===390) {
            await delay(400);
            const frame = await send('Page.captureScreenshot',{format:'png'});
            fs.writeFileSync(__dirname+'/'+closed.code+'-content.png',Buffer.from(frame.data,'base64'));
          }
          await run(`(()=>{const root=document.querySelector('[data-v5-cover]');root.dispatchEvent(new CustomEvent('v5:close'));root.dispatchEvent(new CustomEvent('v5:data',{detail:{bride:'Nguyễn Hoàng Phương Anh',groom:'Trần Quốc Bảo Minh',date:'28/12/2026',photo:root.querySelector('img[alt="Ảnh cưới"]').src+'?updated=1'}}));return true})()`);
          assert.equal(await run(`document.querySelector('img[alt="Ảnh cưới"]').src.endsWith('?updated=1')`),true);
          assert.ok(await run(`document.querySelector('[data-v5-cover]').textContent.includes('Nguyễn Hoàng Phương Anh')`));
          await run(`document.querySelector('.v5-skip').click()`);
          assert.equal(await run(`document.querySelector('[data-v5-cover]').hidden`),true);
          await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
          await run(`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:close'));document.querySelector('.v5-open').click();true`);
          assert.equal(await run(`document.querySelector('[data-v5-cover]').hidden`),true);
          await send('Emulation.setEmulatedMedia',{features:[]});
          if (process.env.QA_GESTURE === '1') {
            await run(`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:close'));true`);
            const point = await run(`(()=>{const b=document.querySelector('.v5-paper').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
            const dx = n === 96 ? 75 : 0;
            const dy = n === 96 ? 0 : -75;
            if(width<600) {
              await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
              await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:point.x+dx,y:point.y+dy}]});
              await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            } else {
              await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1});
              await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x+dx,y:point.y+dy,buttons:1});
              await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x+dx,y:point.y+dy,button:'left',clickCount:1});
            }
            await wait(`document.querySelector('[data-v5-cover]').hidden`);
          }
          if (process.env.QA_KEYBOARD === '1') {
            await run(`document.querySelector('[data-v5-cover]').dispatchEvent(new CustomEvent('v5:close'));document.querySelector('.v5-skip').focus();true`);
            await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
            await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
            assert.equal(await run(`document.activeElement.matches('.v5-open')`),true);
            await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
            await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
            await wait(`document.querySelector('[data-v5-cover]').hidden`);
            assert.equal(await run(`document.activeElement.id`),'root-page-container');
          }
          if (process.env.QA_RECOVERY === '1') {
            await run(`(()=>{const r=document.querySelector('[data-v5-cover]');r.dispatchEvent(new CustomEvent('v5:close'));r.dispatchEvent(new CustomEvent('v5:data',{detail:{photo:'/missing-v5-photo.png'}}));return true})()`);
            await wait(`(()=>{const photo=document.querySelector('[data-v5-cover] img[alt="Ảnh cưới"]');return photo.src.includes('/images/covers/v5/') && photo.complete && photo.naturalWidth>0})()`);
            await run(`(()=>{const r=document.querySelector('[data-v5-cover]');const start=()=>r.dispatchEvent(new CustomEvent('v5:open'));start();document.querySelector('.v5-skip').click();r.dispatchEvent(new CustomEvent('v5:close'));start();return true})()`);
            await delay(100);
            assert.equal(await run(`document.querySelector('[data-v5-cover]').hidden`),false);
            await wait(`document.querySelector('[data-v5-cover]').hidden`);
          }
          results.push({n,width,closed,heroTransform,frameStats,passed:true});
        } catch(error) {results.push({n,width,error:String(error),passed:false});}
        console.log(JSON.stringify(results.at(-1)));
      }
    }
  } finally {
    const resultFile = process.env.QA_TEMPLATE ? `/verification-template-${Number(process.env.QA_TEMPLATE)}.json` : process.env.QA_HERO === '1' ? '/verification-hero.json' : process.env.QA_GESTURE === '1' ? '/verification-gesture.json' : syncOnly ? (realApi ? '/verification-sync-api.json' : '/verification-sync.json') : process.env.QA_NARROW === '1' ? '/verification-narrow.json' : remote ? '/verification-remote.json' : published ? '/verification-published.json' : guestRoute ? '/verification-guest.json' : '/verification.json';
    fs.writeFileSync(__dirname+resultFile,JSON.stringify(results,null,2));
    socket.close();
    await fetch(endpoint+'/json/close/'+tab.id);
    stopChrome();
  }
  assert.ok(results.every(r=>r.passed));
}
verify().catch(error=>{console.error(error);process.exitCode=1;});
