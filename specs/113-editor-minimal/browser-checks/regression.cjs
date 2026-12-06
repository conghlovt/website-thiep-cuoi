const fs = require('node:fs');
const {connect} = require('./browser.cjs');
const checks=[];let b, mode='error';const calls=[];
const id='22222222-2222-4222-8222-222222222222', templateId='33333333-3333-4333-8333-333333333333';
const check=(name,passed,evidence)=>{checks.push({name,passed:!!passed,evidence});if(!passed)console.log('FAIL: '+name,JSON.stringify(evidence));};

async function reveal(selector) {
  await b.run(`(() => {
    const node=document.querySelector(${JSON.stringify(selector)});
    if(!node)throw Error('Missing target '+${JSON.stringify(selector)});
    document.querySelectorAll('.editor-tools-popover:popover-open').forEach(p=>{if(!p.contains(node))p.hidePopover()});
    const ancestors=[];for(let n=node.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')ancestors.unshift(n);
    for(const d of ancestors)if(!d.open&&d.querySelector(':scope>summary')!==node)d.querySelector(':scope>summary').click();
    const menu=node.closest('.editor-tools-popover');
    if(menu&&!menu.matches(':popover-open'))document.querySelector('.editor-canvas-tools-trigger').click();
  })()`);await b.wait(70);
}

const click=async selector=>{await reveal(selector);await b.run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);const p=await b.run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await b.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});await b.wait(90);};
const headerAction=async text=>{await b.run(`(()=>{const n=[...document.querySelectorAll('header button')].find(n=>n.textContent.trim()===${JSON.stringify(text)});n.dataset.qaAction='target'})()`);await click('[data-qa-action=target]');await b.run(`document.querySelector('[data-qa-action=target]')?.removeAttribute('data-qa-action')`);};
const edit=async(selector,value)=>{await reveal(selector);await b.run(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});const proto=n.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.wait(120);};
const record=()=>b.run(`JSON.parse(localStorage.getItem('cinelove_pages_v1'))[0]`);
const axScan=async label=>{const ax=await b.send('Accessibility.getFullAXTree');const controls=ax.nodes.filter(n=>!n.ignored&&['textbox','searchbox','combobox','spinbutton','slider','checkbox','button'].includes(n.role?.value));const missing=controls.filter(n=>!n.name?.value).map(n=>({role:n.role.value,node:n.backendDOMNodeId}));check('Accessible names: '+label,missing.length===0,{controls:controls.length,missing});};
(async()=>{
  b=await connect();
  try {
    b.on('Page.javascriptDialogOpening',()=>b.send('Page.handleJavaScriptDialog',{accept:true}));
    await b.send('Fetch.enable',{patterns:[{urlPattern:'*/api/*'}]});
    b.on('Fetch.requestPaused',async e=>{try{const req=e.request,url=new URL(req.url);let status=200,data={};
      if(req.method==='OPTIONS')data={};
      else if(url.pathname==='/api/v1/templates')data={items:[{id:templateId,code:'C122',slug:'cl-thiep-cuoi-122',originalSlug:'thiep-cuoi-122',source:'CINELOVE',eventType:'WEDDING'}],totalPages:1};
      else if(url.pathname.startsWith('/api/v1/invitations')){calls.push({method:req.method,path:url.pathname});if(req.method==='GET')data={items:[],totalPages:0};else if(mode==='error'){status=503;data=null;}else if(mode==='unauthorized'){status=401;data=null;}else data={id,templateId,isPublished:JSON.parse(req.postData||'{}').isPublished??false};}
      else if(url.pathname==='/api/v1/auth/me')data={id:'44444444-4444-4444-8444-444444444444',fullName:'QA Editor',email:'qa-editor@example.test',role:'USER',plan:'FREE',provider:'EMAIL'};
      else {status=401;data=null;}
      await b.send('Fetch.fulfillRequest',{requestId:e.requestId,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5183'},{name:'Access-Control-Allow-Credentials',value:'true'},{name:'Access-Control-Allow-Headers',value:'authorization,content-type'},{name:'Access-Control-Allow-Methods',value:'GET,POST,PUT,DELETE,OPTIONS'}],body:Buffer.from(JSON.stringify({success:status<400,data,message:status<400?'QA saved':'QA unavailable'})).toString('base64')});
    }catch(error){console.error('fixture',error.message)}});
    await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.origin==='http://localhost:5183'){localStorage.setItem('tc_auth_token','qa-editor108');}`});
    await b.viewport(1440,900);await b.navigate('/editor-template/thiep-cuoi-122','!!document.querySelector(".editor-toolbar")');
    await b.until('document.querySelectorAll("input,textarea").length>5');await b.wait(900);await b.send('Accessibility.enable');
    await b.run(`window.__originalCanvas=document.querySelector('iframe');window.__canvasDocument=window.__originalCanvas.contentDocument`);
    await axScan('initial desktop');
    await click('.editor-photo-slots button');await b.wait(100);await axScan('selected photo properties');
    const layouts=[];
    for(const [width,height] of [[320,740],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080],[844,390]]){
      await b.viewport(width,height,width<800);await b.wait(150);
      const r=await b.run(`(()=>{const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};const viewport=rect(document.querySelector('.editor-canvas-scroll')),frame=rect(document.querySelector('.editor-canvas-frame'));return{width:innerWidth,height:innerHeight,viewport,frame,documentWidth:document.documentElement.scrollWidth,bodyHeight:document.body.scrollHeight,actions:[...document.querySelectorAll('.editor-toolbar-actions button')].map(n=>({name:n.textContent.trim(),...rect(n)})),sameCanvas:window.__originalCanvas===document.querySelector('iframe'),sameDocument:window.__canvasDocument===document.querySelector('iframe').contentDocument}})()`);layouts.push(r);
      check('Canvas fit and stable '+width+'x'+height,r.frame.w>150&&r.frame.x>=r.viewport.x-1&&r.frame.right<=r.viewport.right+1&&r.sameCanvas&&r.sameDocument,r);
      check('Toolbar actions fit '+width,r.actions.every(n=>n.x>=0&&n.right<=width+1&&n.h>=44),r.actions);
    }
    await b.viewport(390,844,true);await b.send('Emulation.setTouchEmulationEnabled',{enabled:true});await b.wait(130);
    await b.touch('[aria-controls="editor-library-panel"]');await b.until('document.querySelector("#editor-library-panel").open');
    check('Touch opens one named content dialog',await b.run(`document.querySelectorAll('dialog[open]').length===1&&document.querySelector('#editor-library-panel').ariaLabel==='Nội dung thiệp'`));
    await edit('#editor-library-panel textarea','QA108 preserved text');
    const changed=await b.run(`document.querySelector('#editor-library-panel textarea').value`);
    await b.press('Escape','Escape',27);await b.wait(100);
    check('Content Escape closes and restores focus',await b.run(`!document.querySelector('#editor-library-panel').open&&document.activeElement.getAttribute('aria-controls')==='editor-library-panel'`),await b.run(`document.activeElement.outerHTML.slice(0,240)`));
    await click('[aria-controls="editor-inspector-panel"]');await b.until('document.querySelector("#editor-inspector-panel").open');await axScan('mobile inspector');await b.shot('editor-mobile-inspector');await b.press('Escape','Escape',27);await b.wait(80);
    await click('[aria-controls="editor-library-panel"]');
    check('Edit survives panel close/reopen',await b.run(`document.querySelector('#editor-library-panel textarea').value===${JSON.stringify(changed)} && window.__originalCanvas===document.querySelector('iframe')`));
    await b.shot('editor-mobile-content');await b.press('Escape','Escape',27);await b.wait(80);
    await headerAction('Xem trước');await b.until('!!document.querySelector(".editor-preview-modal[open]")');
    await b.until(`document.querySelector('.editor-preview-modal iframe')?.style.opacity==='1'`,18000);await b.wait(180);
    const preview=await b.run(`(()=>{const d=document.querySelector('.editor-preview-modal'),f=d.querySelector('.editor-preview-frame'),r=f.getBoundingClientRect(),a=d.getBoundingClientRect();return{name:d.ariaLabel,width:r.width,left:r.left,right:r.right,dialogWidth:a.width,focusInside:d.contains(document.activeElement),canvasStable:window.__originalCanvas===document.querySelector('iframe')}})()`);
    check('Preview is named and fits phone',!!preview.name&&preview.width<=390&&preview.left>=0&&preview.right<=390&&preview.focusInside&&preview.canvasStable,preview);
    check('Preview renders original invitation after loading',await b.run(`(()=>{const f=document.querySelector('.editor-preview-modal iframe');return f.style.opacity==='1' && f.contentDocument.body.textContent.includes('Mở thiệp') && f.contentDocument.images.length>0})()`));
    await b.shot('editor-mobile-preview');await b.press('Escape','Escape',27);await b.wait(100);
    check('Preview Escape removes preview and returns focus',await b.run(`!document.querySelector('.editor-preview-modal')&&document.querySelectorAll('iframe').length===1&&document.activeElement.textContent.trim()==='Xem trước'`),await b.run(`document.activeElement.outerHTML.slice(0,220)`));
    await edit('.editor-title-field input','QA108 giữ nội dung');await headerAction('Lưu nháp');await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');await b.wait(100);
    const failed=await record();const failedStatus=await b.run(`document.querySelector('.editor-toolbar-status').textContent`);
    check('503 never acknowledges cloud and preserves draft',failed.syncedRevision===0&&failed.settings.pageName==='QA108 giữ nội dung'&&!failedStatus.includes('Đã đồng bộ')&&calls.some(c=>c.method==='POST'),{revision:failed.localRevision,ack:failed.syncedRevision,status:failedStatus,calls});await b.shot('editor-save-error');
    await headerAction('Xuất bản');await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');
    check('Publish failure keeps draft and no success dialog',(await record()).settings.status==='draft'&&!(await b.run(`!!document.querySelector('dialog[aria-label*="Xuất bản"][open]')`)));
    mode='success';await headerAction('Lưu nháp');await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');await b.wait(90);
    const saved=await record();check('Success acknowledges only current revision',saved.syncedRevision===saved.localRevision&&saved.backendId===id,{revision:saved.localRevision,ack:saved.syncedRevision,status:await b.run(`document.querySelector('.editor-toolbar-status').textContent`)});
    mode='unauthorized';await edit('.editor-title-field input','QA108 chưa đồng bộ');const previousAck=saved.syncedRevision;await headerAction('Lưu nháp');await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');
    check('401 retains previous acknowledgement',(await record()).syncedRevision===previousAck&&(await record()).settings.pageName==='QA108 chưa đồng bộ');
    await b.run(`Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false})`);await edit('.editor-title-field input','QA108 ngoại tuyến');const before=calls.length;await headerAction('Lưu nháp');await b.wait(120);
    check('Offline saves locally without API',calls.length===before&&(await record()).settings.pageName==='QA108 ngoại tuyến'&&(await record()).syncedRevision===previousAck);
    await b.run(`Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true})`);
    await b.viewport(1440,900);await b.send('Emulation.setTouchEmulationEnabled',{enabled:false});await b.wait(150);
    // All tool interiors are reached through their existing rail buttons.
    const rail=await b.run(`Array.from(document.querySelectorAll('.editor-library-rail button')).map(n=>n.textContent.trim())`);
    for(let index=0;index<rail.length;index++){
      await b.run(`document.querySelectorAll('.editor-library-rail button')[${index}]?.click()`);await b.wait(100);await axScan('tool '+rail[index]);
    }
    await b.run(`Array.from(document.querySelectorAll('.editor-inspector-tabs button')).find(n=>n.textContent.includes('Cài đặt')).click()`);await b.wait(100);await axScan('page settings');
    const beforePublish=calls.length;
    await b.run(`(()=>{const n=document.querySelector('#editor-page-status');n.value='published';n.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');
    check('Visibility menu cannot fake a published state on failure',(await record()).settings.status==='draft'&&calls.length>beforePublish);
    mode='success';await headerAction('Xuất bản');await b.until(`!!document.querySelector('dialog[aria-label="Chia sẻ thiệp đã xuất bản"][open]')`);await axScan('publication dialog');
    const published=await record();check('Publish confirmation follows full server acknowledgement',published.settings.status==='published'&&published.publishedRevision===published.localRevision&&published.syncedRevision===published.localRevision);
    await b.run(`window.__qaClipboardWrite=navigator.clipboard.writeText;Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new DOMException('QA clipboard denied','NotAllowedError')}});[...document.querySelectorAll('.editor-publish-modal button')].find(n=>n.textContent.includes('Sao ch\u00e9p')).click()`);
    await b.until(`document.querySelector('.editor-toast')?.textContent.includes('Ch\u01b0a sao ch\u00e9p')`);
    check('Denied clipboard keeps actionable feedback above publication dialog',await b.run(`document.querySelector('.editor-toast').matches(':popover-open') && ![...document.querySelectorAll('.editor-publish-modal button')].some(n=>n.textContent.includes('\u0110\u00e3 ch\u00e9p'))`));await b.shot('clipboard-denied');
    await b.run(`Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{}});[...document.querySelectorAll('.editor-publish-modal button')].find(n=>n.textContent.includes('Sao ch\u00e9p')).click()`);
    await b.until(`[...document.querySelectorAll('.editor-publish-modal button')].some(n=>n.textContent.includes('\u0110\u00e3 ch\u00e9p'))`);
    check('Clipboard success is acknowledged after promise resolves',await b.run(`document.querySelector('.editor-toast').textContent.includes('\u0110\u00e3 sao ch\u00e9p')`));
    await b.run(`Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:window.__qaClipboardWrite})`);
    await b.press('Escape','Escape',27);await b.wait(90);
    await edit('.editor-title-field input','QA108 riêng sau xuất bản');await headerAction('Lưu nháp');await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');
    const privateDraft=await record();check('Draft after publish keeps frozen public snapshot',privateDraft.settings.pageName==='QA108 riêng sau xuất bản'&&privateDraft.publishedSettings.pageName===published.settings.pageName&&privateDraft.syncedRevision===published.publishedRevision&&privateDraft.localRevision>privateDraft.syncedRevision);
    await click('[aria-label="Tùy chọn trình chỉnh sửa"]');
    check('Native options and theme state',await b.run(`!!document.querySelector(':popover-open')&&document.querySelectorAll('.editor-theme-options [aria-pressed=true]').length===1`));await b.press('Escape','Escape',27);
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});check('Reduced motion media respected',await b.run(`matchMedia('(prefers-reduced-motion:reduce)').matches`));
    check('Canvas still same after all interactions',await b.run(`window.__originalCanvas===document.querySelector('iframe')&&window.__canvasDocument===document.querySelector('iframe').contentDocument`));
    await b.navigate('/editor/'+privateDraft.pageId,'!!document.querySelector(".editor-toolbar")');await b.until('!!document.querySelector("iframe")');await b.wait(500);
    check('Reload retains private edits and frozen published copy',await b.run(`document.querySelector('.editor-title-field input').value==='QA108 riêng sau xuất bản'`)&&(await record()).publishedRevision===published.publishedRevision);
    await b.run(`window.__qaStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='cinelove_pages_v1'||k.startsWith('cinelove_backup_'))throw new DOMException('QA quota','QuotaExceededError');return window.__qaStorageSet.call(this,k,v)}`);
    mode='error';await edit('.editor-title-field input','QA108 chưa lưu quota');await headerAction('Lưu nháp');await b.until('!document.querySelector(".editor-toolbar-actions button:disabled")');
    check('Quota failure keeps RAM edit and exposes error',await b.run(`document.querySelector('.editor-title-field input').value==='QA108 chưa lưu quota'&&document.querySelector('.editor-toolbar-status').getAttribute('role')==='alert'`)&&(await record()).settings.pageName!=='QA108 chưa lưu quota');
    await b.run(`Storage.prototype.setItem=window.__qaStorageSet`);
    await b.wait(3300);await b.shot('editor-desktop-final');await b.viewport(390,844,true);await b.wait(150);await b.shot('editor-mobile-final');
    check('No uncaught runtime exceptions',b.exceptions.length===0,b.exceptions.map(e=>e.text));
    const report={browser:process.env.QA_BROWSER||'chrome',fixtureOnly:true,checks,count:checks.length,allPassed:checks.every(c=>c.passed),layouts,calls,exceptions:b.exceptions,limits:'Viewport and touch emulation; no physical devices, real account/database writes, real publication or provider consent.'};
    fs.writeFileSync(__dirname+'/regression-'+(process.env.QA_BROWSER||'chrome')+'.json',JSON.stringify(report,null,2));console.log(JSON.stringify({count:report.count,allPassed:report.allPassed,failed:checks.filter(c=>!c.passed)}));if(!report.allPassed)process.exitCode=1;
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
