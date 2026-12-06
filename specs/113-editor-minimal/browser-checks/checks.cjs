/* Real browser regression for editor shell; all API writes are intercepted. */
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
const engine = process.env.QA_BROWSER === 'edge' ? 'edge' : 'chrome';
const checks = [], screenshots = [], apiWrites = [];
let browser, browserVersion;
const resultPath = path.join(__dirname, `responsive-${engine}.json`);

function check(name, passed, evidence) {
  checks.push({ name, passed: Boolean(passed), ...(evidence === undefined ? {} : { evidence }) });
  if (!passed) console.log('FAIL', name, JSON.stringify(evidence));
}
async function scenario(name, run) {
  try { await run(); } catch (error) {
    check(name, false, { error: error.message });
    if(await browser.run(`!!document.querySelector('.editor-panel-compact[open]')`))await closePanel();
  }
}
async function screenshot(name) { await browser.shot('responsive-'+name); screenshots.push('responsive-'+name); }

async function reveal(selector) {
  await browser.run(`(() => {
    const node=document.querySelector(${JSON.stringify(selector)});
    if(!node)throw Error('Missing target '+${JSON.stringify(selector)});
    document.querySelectorAll('.editor-tools-popover:popover-open').forEach(p=>{if(!p.contains(node))p.hidePopover()});
    const ancestors=[];for(let n=node.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')ancestors.unshift(n);
    for(const d of ancestors)if(!d.open&&d.querySelector(':scope>summary')!==node)d.querySelector(':scope>summary').click();
    const menu=node.closest('.editor-tools-popover');
    if(menu&&!menu.matches(':popover-open'))document.querySelector('.editor-canvas-tools-trigger').click();
  })()`);await browser.wait(70);
}

async function click(selector) {
  await reveal(selector);
  const point = await browser.run(`(() => {
    const node = document.querySelector(${JSON.stringify(selector)});
    if (!node) throw Error('Missing click target: ' + ${JSON.stringify(selector)});
    node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const rect = node.getBoundingClientRect();
    return {x: rect.x + rect.width / 2, y: rect.y + rect.height / 2};
  })()`);
  await browser.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
  await browser.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
  await browser.wait(100);
}
async function keyActivate(selector, key = 'Enter') {
  await reveal(selector);
  await browser.run(`(() => {
    const node = document.querySelector(${JSON.stringify(selector)});
    node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}); node.focus();
  })()`);
  await browser.press(key, key === ' ' ? 'Space' : key, key === ' ' ? 32 : 13);
  await browser.wait(100);
}
async function targetButton(container, text) {
  return browser.run(`(() => {
    document.querySelectorAll('[data-editor-qa-target]').forEach(n=>n.removeAttribute('data-editor-qa-target'));
    const node = [...document.querySelectorAll(${JSON.stringify(container)} + ' button')]
      .find(n => n.textContent.trim().includes(${JSON.stringify(text)}));
    if (!node) throw Error('Missing button: ' + ${JSON.stringify(text)});
    node.setAttribute('data-editor-qa-target','true'); return node.textContent.trim();
  })()`);
}
async function closePanel() {
  await browser.press('Escape', 'Escape', 27);
  await browser.until(`!document.querySelector('.editor-panel-compact[open]')`);
}
async function assertPanel(id, name) {
  const state = await browser.run(`(() => {
    const dialogs=[...document.querySelectorAll('.editor-panel-compact[open]')];
    return {ids:dialogs.map(n=>n.id),focusInside:dialogs[0]?.contains(document.activeElement)};
  })()`);
  check(name, state.ids.length === 1 && state.ids[0] === id && state.focusInside, state);
}
async function names(name) {
  const tree = await browser.send('Accessibility.getFullAXTree');
  const roles = ['textbox','searchbox','combobox','spinbutton','slider','checkbox','radio','button'];
  const controls = tree.nodes.filter(n => !n.ignored && roles.includes(n.role?.value));
  const missing = controls.filter(n => !n.name?.value?.trim()).map(n => ({role:n.role.value, backendDOMNodeId:n.backendDOMNodeId}));
  for (const item of missing.slice(0, 8)) {
    const detail = await browser.send('DOM.describeNode', {backendNodeId:item.backendDOMNodeId});
    item.attributes = detail.node.attributes;
  }
  check('Accessible names: ' + name, controls.length > 0 && missing.length === 0, {controls:controls.length,missing});
}
async function touchTargets(name) {
  const targets = await browser.run(`(() => {
    const panel=document.querySelector('.editor-panel-compact[open]');
    return [...panel.querySelectorAll('button,a')].filter(n=>n.getClientRects().length).map(n=>{
      const r=n.getBoundingClientRect();return {name:n.ariaLabel||n.title||n.textContent.trim(),w:r.width,h:r.height};
    });
  })()`);
  check('Compact touch targets: ' + name, targets.length > 0 && targets.every(n => n.h >= 43.5 && n.w >= 23.5),
    {count:targets.length,small:targets.filter(n=>n.h<43.5||n.w<23.5)});
}
async function stable(name) {
  check('Stable invitation iframe: ' + name, await browser.run(`window.__editorFrame===document.querySelector('.editor-canvas-frame iframe') && window.__editorDoc===window.__editorFrame.contentDocument`));
}
async function ready() {
  await browser.navigate('/editor-template/thiep-cuoi-122', '!!document.querySelector(".editor-toolbar")');
  await browser.until(`document.querySelector('.editor-canvas-frame iframe')?.style.opacity==='1'`, 25000);
  await browser.run(`Promise.all([document.fonts.ready,document.querySelector('.editor-canvas-frame iframe').contentDocument.fonts.ready])`);
  await browser.run(`window.__editorFrame=document.querySelector('.editor-canvas-frame iframe');window.__editorDoc=window.__editorFrame.contentDocument`);
}

(async () => {
  browser = await connect();
  try {
    browserVersion = await browser.send('Browser.getVersion');
    browser.on('Page.javascriptDialogOpening',()=>browser.send('Page.handleJavaScriptDialog',{accept:true}));
    await browser.send('Accessibility.enable');
    await browser.send('Fetch.enable', { patterns:[{urlPattern:'*/api/*'}] });
    browser.on('Fetch.requestPaused', async event => {
      try {
        const {request}=event, url=new URL(request.url);
        const write=!['GET','HEAD','OPTIONS'].includes(request.method);
        if(write) apiWrites.push({method:request.method,path:url.pathname});
        let status=401, data=null;
        if(request.method==='OPTIONS'){status=200;data={};}
        else if(request.method==='GET'&&url.pathname==='/api/v1/templates'){
          status=200;data={items:[{id:'33333333-3333-4333-8333-333333333333',code:'C122',slug:'cl-thiep-cuoi-122',originalSlug:'thiep-cuoi-122',source:'CINELOVE',eventType:'WEDDING'}],totalPages:1};
        }
        await browser.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:status,
          responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5183'},{name:'Access-Control-Allow-Credentials',value:'true'},{name:'Access-Control-Allow-Headers',value:'authorization,content-type'},{name:'Access-Control-Allow-Methods',value:'GET,POST,PUT,DELETE,OPTIONS'}],
          body:Buffer.from(JSON.stringify({success:status<400,data,message:'Isolated UI regression fixture'})).toString('base64')});
      } catch(error) { console.error('Fixture error:',error.message); }
    });
    await browser.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.origin==='http://localhost:5183'){localStorage.removeItem('tc_auth_token');}`});
    await browser.viewport(1440,900); await ready();
    const layouts=[];
    for(const [width,height] of [[320,740],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1200,800],[1440,900],[1920,1080],[844,390]]){
      await browser.viewport(width,height,width<800);await browser.wait(160);
      const layout=await browser.run(`(() => {
        const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
        return {width:innerWidth,height:innerHeight,document:{w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,cw:document.documentElement.clientWidth,ch:document.documentElement.clientHeight},
          viewport:rect(document.querySelector('.editor-canvas-scroll')),frame:rect(document.querySelector('.editor-canvas-frame')),
          actions:[...document.querySelectorAll('.editor-toolbar-actions button')].map(n=>({name:n.textContent.trim(),...rect(n)}))};
      })()`);layouts.push(layout);
      check('No outer page overflow '+width+'x'+height,layout.document.w<=width+1&&layout.document.h<=height+1&&layout.document.cw===width&&layout.document.ch===height,layout.document);
      check('Canvas fits '+width+'x'+height,layout.frame.w>150&&layout.frame.x>=layout.viewport.x-1&&layout.frame.right<=layout.viewport.right+1&&layout.viewport.h>=150,layout);
      check('Toolbar fits '+width+'x'+height,layout.actions.every(n=>n.x>=0&&n.right<=width+1&&n.bottom<=height&&n.h>=44),layout.actions);
      await stable(width+'x'+height);
      if([320,390,768,1200,1440].includes(width))await screenshot('workspace-'+width);
    }
    fs.writeFileSync(path.join(__dirname,`responsive-geometry-${engine}.json`),JSON.stringify(layouts,null,2));


    await scenario('Minimal feature disclosure',async()=>{
      await browser.viewport(1440,900);await ready();
      check('Content sections start collapsed',await browser.run(`document.querySelectorAll('.editor-content-section').length>=4&&document.querySelectorAll('.editor-content-section[open]').length===0`));
      check('Checklist remains available but collapsed',await browser.run(`!!document.querySelector('.editor-readiness')&&!document.querySelector('.editor-readiness').open&&document.querySelectorAll('.editor-checklist-row button').length===6`));
      check('Photo tray starts collapsed',await browser.run(`!!document.querySelector('.editor-photo-tray')&&!document.querySelector('.editor-photo-tray').open`));
      await keyActivate('.editor-content-section>summary');
      check('Enter opens content section',await browser.run(`document.querySelector('.editor-content-section').open`));
      await keyActivate('.editor-content-section>summary',' ');
      check('Space collapses content section',await browser.run(`!document.querySelector('.editor-content-section').open`));
      await keyActivate('.editor-canvas-tools-trigger');
      check('All seven secondary canvas controls remain available',await browser.run(`document.querySelector('.editor-tools-popover').matches(':popover-open')&&document.querySelectorAll('.editor-tools-popover button').length===7`));
      await names('canvas tools popover');
      await browser.viewport(390,844,true);await browser.wait(120);
      check('Open tools menu stays inside viewport after resize',await browser.run(`(()=>{const r=document.querySelector('.editor-tools-popover').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()`));
      await browser.viewport(1440,900);await browser.wait(100);
      await browser.press('Escape','Escape',27);await browser.wait(80);
      check('Escape returns focus from tools menu',await browser.run(`!document.querySelector('.editor-tools-popover').matches(':popover-open')&&document.activeElement.matches('.editor-canvas-tools-trigger')`));
      await stable('minimal disclosure');await screenshot('minimal-desktop');
    });
    await scenario('Keyboard content/properties flow',async()=>{
      await browser.viewport(390,844,true);await browser.wait(150);
      await keyActivate('[aria-controls="editor-library-panel"]');
      await assertPanel('editor-library-panel','Enter opens only content panel');
      await names('content quick');await touchTargets('content quick');
      await keyActivate('.editor-content-section>summary');await browser.run(`document.querySelector('#editor-library-panel textarea').focus()`);await browser.wait(100);
      await assertPanel('editor-library-panel','Text field focus keeps editing panel open');
      await targetButton('#editor-library-panel','Đổi phông/màu');await keyActivate('[data-editor-qa-target]',' ');
      await assertPanel('editor-inspector-panel','Space on font shortcut opens inspector');
      await names('selected text');await touchTargets('selected text');
      const swatches=await browser.run(`[...document.querySelectorAll('#editor-inspector-panel .editor-color-swatch')].map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height}))`);
      check('Text color swatches are44px',swatches.length>0&&swatches.every(n=>n.w>=44&&n.h>=44),swatches);
      await screenshot('text-inspector-390');await stable('text properties shortcut');await closePanel();
      await keyActivate('[aria-controls="editor-inspector-panel"]',' ');
      await assertPanel('editor-inspector-panel','Space opens properties panel');await closePanel();
      await browser.send('Emulation.setTouchEmulationEnabled',{enabled:true});
      await reveal('.editor-photo-slots button');await browser.touch('.editor-photo-slots button');await browser.wait(320);
      await assertPanel('editor-inspector-panel','Touch photo slot opens inspector');await names('selected photo');await touchTargets('selected photo');
      check('Touched photo is selected',await browser.run(`document.querySelector('.editor-photo-slots button')?.getAttribute('aria-pressed')==='true'`));
      await screenshot('photo-inspector-390');await stable('photo touch');await closePanel();
      await browser.touch('[aria-controls="editor-library-panel"]');await browser.wait(320);
      await assertPanel('editor-library-panel','Touch opens content panel');await closePanel();
      await browser.send('Emulation.setTouchEmulationEnabled',{enabled:false});
    });

    await scenario('Checklist navigation',async()=>{
      await browser.viewport(390,844,true);await ready();
      for(const [text,tab] of [['Điền tên','quick'],['Chọn ngày','calendar'],['Thêm địa điểm','calendar'],['Gắn link','calendar'],['Đổi ảnh','photos'],['Cài đặt QR','qrgift']]){
        await keyActivate('[aria-controls="editor-inspector-panel"]');
        await targetButton('#editor-inspector-panel',text);await click('[data-editor-qa-target]');
        await assertPanel('editor-library-panel','Checklist '+text+' opens content');
        check('Checklist destination '+text,await browser.run(`(() => {const n=document.querySelector('.editor-library-rail button[aria-pressed=true]');return ${tab==='quick'?`n?.textContent.includes('Thông tin')`:tab==='calendar'?`n?.textContent.includes('Lịch')`:tab==='photos'?`n?.textContent.trim()==='Ảnh'`:`n?.textContent.includes('Tiện ích')`};})()`));
        await closePanel();
      }
    });

    await scenario('Panels, gestures and accessibility at320',async()=>{
      await browser.viewport(320,844,true);await browser.wait(150);await keyActivate('[aria-controls="editor-library-panel"]');
      for(const index of [0,1,2,3,4]){
        await click(`.editor-library-rail button:nth-child(${index+1})`);
        await names('tool '+index);await touchTargets('tool '+index);
        check('No horizontal panel overflow tool '+index,await browser.run(`(() => {const n=document.querySelector('.editor-library-content');return n.scrollWidth<=n.clientWidth+1;})()`));
        if(index===2){
          const times=await browser.run(`(() => {const a=document.querySelector('#editor-ceremony-time').getBoundingClientRect(),b=document.querySelector('#editor-reception-time').getBoundingClientRect();return{a:a.toJSON(),b:b.toJSON()};})()`);
          check('Calendar time fields stack and are readable at320',times.a.width>=140&&times.b.width>=140&&times.b.top>=times.a.bottom,times);await screenshot('calendar-320');
        }
        if(index===4){
          const qr=await browser.run(`(() => {const n=document.querySelector('.editor-bank-qr-preview'),img=n.querySelector('img').getBoundingClientRect(),text=n.querySelector('div').getBoundingClientRect(),label=n.querySelector('label').getBoundingClientRect();return{img:img.toJSON(),text:text.toJSON(),label:label.toJSON()};})()`);
          check('QR upload readable at320',qr.text.width>=140&&qr.text.top>=qr.img.bottom&&qr.label.height<=66,qr);await screenshot('qr-320');
        }
      }
      await click('.editor-library-rail>button');await browser.wait(100);
      for(const index of [5,6,7]){await click(`.editor-library-rail>div>button:nth-child(${index+1})`);await names('advanced tool '+index);await touchTargets('advanced tool '+index);}
      await screenshot('advanced-tools-320');await closePanel();
      await keyActivate('[aria-controls="editor-inspector-panel"]');await click('.editor-inspector-tabs button:nth-child(2)');
      await names('settings');await touchTargets('settings');await screenshot('settings-320');await closePanel();
    });

    await scenario('Inline demo controls',async()=>{
      for(const [width,height] of [[320,740],[320,568],[844,390]]){
        await browser.viewport(width,height,width<800);await browser.wait(150);await click('.editor-canvas-dock button');
        await browser.until(`!!document.querySelector('.editor-canvas-demo')`);await browser.wait(250);
        const controls=await browser.run(`(() => {const p=document.querySelector('.editor-canvas-demo'),r=p.getBoundingClientRect(),v=document.querySelector('.editor-canvas-scroll').getBoundingClientRect();return{panel:r.toJSON(),viewport:v.toJSON(),buttons:[...p.querySelectorAll('button')].map(n=>{const q=n.getBoundingClientRect();return{name:n.ariaLabel||n.title||n.textContent.trim(),...q.toJSON(),hit:n.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2))};})};})()`);
        check('All demo controls fit and can be hit '+width+'x'+height,controls.buttons.length>=7&&controls.buttons.every(n=>n.left>=0&&n.right<=width&&n.top>=0&&n.bottom<=height&&n.hit),controls);
        check('Demo touch targets44px '+width+'x'+height,controls.buttons.every(n=>n.width>=44&&n.height>=44),controls.buttons);
        check('Canvas remains usable during demo '+width+'x'+height,controls.viewport.height>=150,controls.viewport);
        await names('inline demo '+width+'x'+height);await browser.wait(2600);await screenshot('demo-'+width+'x'+height);
        await targetButton('.editor-canvas-demo','Dừng Demo');
        if(width<800){await browser.send('Emulation.setTouchEmulationEnabled',{enabled:true});await browser.touch('[data-editor-qa-target]');await browser.wait(320);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:false});}
        else await click('[data-editor-qa-target]');
        check('Actual stop returns dock '+width+'x'+height,await browser.run(`!document.querySelector('.editor-canvas-demo')&&!!document.querySelector('.editor-canvas-dock')`));await stable('demo stopped '+width+'x'+height);
      }
    });

    await scenario('Desktop1200 dock hit testing and native zoom',async()=>{
      await browser.viewport(1200,800);await browser.wait(150);
      const dockTargets=await browser.run(`(() => {const p=document.querySelector('.editor-canvas-dock');return [...p.querySelectorAll('button')].map((n,index)=>({index,name:n.ariaLabel||n.title||n.textContent.trim()}));})()`);
      const hits=[];
      for(const target of dockTargets){
        await browser.run(`document.querySelectorAll('[data-minimal-target]').forEach(n=>n.removeAttribute('data-minimal-target'));document.querySelectorAll('.editor-canvas-dock button')[${target.index}].setAttribute('data-minimal-target','true')`);
        await reveal('[data-minimal-target]');
        await browser.run(`document.querySelectorAll('.editor-canvas-dock button')[${target.index}].scrollIntoView({block:'nearest',inline:'center',behavior:'instant'})`);await browser.wait(40);
        hits.push(await browser.run(`(() => {const n=document.querySelectorAll('.editor-canvas-dock button')[${target.index}],r=n.getBoundingClientRect();return{name:${JSON.stringify(target.name)},left:r.left,right:r.right,hit:n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};})()`));
      }
      check('Every dock action reachable at1200',hits.length>=10&&hits.every(n=>n.left>=0&&n.right<=1200&&n.hit),hits);
      const before=await browser.run(`document.querySelector('.editor-canvas-frame').getBoundingClientRect().width`);
      await click('.editor-canvas-dock button[title="Thu nhỏ"]');
      const smaller=await browser.run(`document.querySelector('.editor-canvas-frame').getBoundingClientRect().width`);
      await click('.editor-canvas-dock button[title="Vừa khung làm việc"]');
      const fitted=await browser.run(`document.querySelector('.editor-canvas-frame').getBoundingClientRect().width`);
      check('Real pointer zoom and fit work at1200',smaller<before&&Math.abs(fitted-before)<1,{before,smaller,fitted});await stable('desktop1200 zoom');await screenshot('dock-1200');
    });

    await scenario('Reduced motion shell and long title',async()=>{
      await browser.viewport(320,740,true);await browser.wait(150);
      await browser.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      const motion=await browser.run(`({reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,transition:getComputedStyle(document.querySelector('.editor-toolbar-actions button')).transitionDuration,scroll:getComputedStyle(document.querySelector('.editor-canvas-scroll')).scrollBehavior})`);
      check('Reduced motion preserves controls without UI transitions',motion.reduce&&motion.transition==='0s'&&motion.scroll==='auto',motion);
      await browser.run(`(() => {const n=document.querySelector('.editor-title-field input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,'Tên thiệp kiểm tra dài '.repeat(12));n.dispatchEvent(new Event('input',{bubbles:true}));})()`);await browser.wait(120);
      check('Long title does not overflow shell',await browser.run(`document.documentElement.scrollWidth===innerWidth&&document.documentElement.scrollHeight<=innerHeight+1&&document.querySelector('.editor-toolbar-actions').getBoundingClientRect().right<=innerWidth`));
      await screenshot('long-title-reduced-motion-320');
    });
    check('No uncaught browser exceptions',browser.exceptions.length===0,browser.exceptions);
  } finally {
    const report={engine,browserVersion,route:'http://localhost:5183/editor-template/thiep-cuoi-122',
      passed:checks.filter(c=>c.passed).length,total:checks.length,checks,screenshots,apiWritesIntercepted:apiWrites,
      limitations:['Chrome/Edge headless CDP, emulated viewport and synthesized keyboard/touch.','No physical device or Firefox/WebKit coverage.','All /api requests intercepted; no real account, database write or invitation publication.']};
    fs.writeFileSync(resultPath,JSON.stringify(report,null,2));
    await browser.close();
    console.log(JSON.stringify({engine,passed:report.passed,total:report.total,failed:checks.filter(c=>!c.passed).map(c=>c.name),resultPath}));
    if(report.passed!==report.total)process.exitCode=1;
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
