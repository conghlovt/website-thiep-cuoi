process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path');
const {connect}=require('./browser.cjs');
let b;const checks=[];
const check=(name,passed,evidence)=>{checks.push({name,passed:!!passed,evidence});if(!passed)console.log('FAIL',name,JSON.stringify(evidence))};
async function edit(selector,value){await b.run(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});if(!n)throw Error('Missing '+${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.wait(120)}
(async()=>{
 b=await connect();
 b.on('Page.javascriptDialogOpening',()=>b.send('Page.handleJavaScriptDialog',{accept:true}).catch(()=>{}));
 try{
  await b.viewport(1440,900);await b.navigate('/','!!document.body');await b.run(`localStorage.removeItem('tc_auth_token');localStorage.removeItem('lovea_editor_pages_v2:guest')`);
  await b.navigate('/editor-template/thiep-cuoi-122',`!!document.querySelector('.editor-toolbar')`);await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(700);
  const record=()=>b.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:guest'))?.[0]`);
  const start=await record();check('New document uses V2 schema',start.schemaVersion===2);
  const binding=await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');const d=document.querySelector('iframe').contentDocument;const nodes=m.scanCineLoveNodes(d);const name=nodes.find(n=>n.fieldBinding==='brideName');window.__qaBinding={id:name.nodeId,before:name.defaultText};m.scrollCanvasToNode(d,name.nodeId);await new Promise(requestAnimationFrame);const el=m.getNodeElements(d,name.nodeId).textEditableEl;const r=el.getBoundingClientRect();el.dispatchEvent(new d.defaultView.MouseEvent('dblclick',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));el.innerText='Canvas Bride';el.dispatchEvent(new Event('input',{bubbles:true}));return window.__qaBinding})()`);await b.wait(250);
  const canvas=await record();check('Canvas edit updates shared form data',canvas.settings.sharedData.brideName==='Canvas Bride'&&await b.run(`document.querySelector('#editor-bride-name').value==='Canvas Bride'`));
  check('Canvas edit records semantic provenance',canvas.settings.sharedData.personalizedFields.includes('brideName'));
  await b.run(`document.activeElement?.blur();document.body.focus()`);await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'z',code:'KeyZ',modifiers:2,windowsVirtualKeyCode:90});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'z',code:'KeyZ',modifiers:2,windowsVirtualKeyCode:90});await b.wait(200);
  const undone=await record();check('Ctrl+Z restores both common data and node overrides',undone.settings.sharedData.brideName===start.settings.sharedData.brideName&&!undone.designState[binding.id]?.text,undone.settings.sharedData.brideName);
  await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'z',code:'KeyZ',modifiers:10,windowsVirtualKeyCode:90});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'z',code:'KeyZ',modifiers:10,windowsVirtualKeyCode:90});await b.wait(200);
  check('Ctrl+Shift+Z restores semantic edit',(await record()).settings.sharedData.brideName==='Canvas Bride');
  await edit('#editor-bride-name','Form Bride');
  check('Form edit updates bound canvas node',await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');return m.getNodeElements(document.querySelector('iframe').contentDocument,${JSON.stringify(binding.id)}).textEditableEl.innerText==='Form Bride'})()`));
  // Open the actual inspector by its canvas button and detach with the native select.
  await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');const d=document.querySelector('iframe').contentDocument;m.scrollCanvasToNode(d,${JSON.stringify(binding.id)});await new Promise(requestAnimationFrame);const el=m.getNodeElements(d,${JSON.stringify(binding.id)}).componentEl;const r=el.getBoundingClientRect();el.dispatchEvent(new d.defaultView.MouseEvent('click',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));})()`);await b.wait(150);
  await b.run(`(()=>{const n=document.querySelector('.editor-binding-control select');n.value='';n.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.wait(150);
  await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');const d=document.querySelector('iframe').contentDocument;m.scrollCanvasToNode(d,${JSON.stringify(binding.id)});await new Promise(requestAnimationFrame);const el=m.getNodeElements(d,${JSON.stringify(binding.id)}).textEditableEl;const r=el.getBoundingClientRect();el.dispatchEvent(new d.defaultView.MouseEvent('dblclick',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));el.innerText='Detached custom text';el.dispatchEvent(new Event('input',{bubbles:true}))})()`);await b.wait(150);
  await edit('#editor-bride-name','Another Bride');
  const detached=await record();check('Detached node remains independent of shared changes',detached.designState[binding.id].binding===null&&detached.designState[binding.id].text==='Detached custom text'&&detached.settings.sharedData.brideName==='Another Bride');
  check('Detached body text cannot replace the shared bride name on the cover',await b.run(`(()=>{const n=document.querySelector('iframe').contentDocument.querySelector('[data-v5-cover]');return n.textContent.includes('Another Bride')&&!n.textContent.includes('Detached custom text')})()`));
  await b.run(`(()=>{const n=document.querySelector('.editor-binding-control select');n.value='brideName';n.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.wait(150);
  check('Re-association takes current shared value',(await record()).designState[binding.id].text==='Another Bride');
  await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.includes('Đổi ngày/giờ')).click()`);await b.wait(150);
  await edit('#editor-wedding-date','2026-02-17');
  check('Vietnamese lunar date appears in the real UI',await b.run(`document.body.textContent.includes('1/1 năm Bính Ngọ')`));
  await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.includes('Thêm sự kiện')).click()`);await b.wait(100);
  await b.run(`(()=>{const root=document.querySelector('.editor-events-panel fieldset'),n=root.querySelector('input[type=checkbox]');n.click()})()`);await b.wait(100);
  await edit('.editor-events-panel input[type=date]','2027-12-30');await edit('#editor-wedding-date','2028-02-29');
  const independent=await record();check('Independent event date survives changing main date',independent.settings.sharedData.events[0].date==='2027-12-30'&&independent.settings.sharedData.weddingDate==='2028-02-29');
  await b.shot('event-linkage-desktop');
  const oldSource=independent.sourceTemplateId;
  // Safe switch API operates on the same persisted document and makes a full backup.
  const switched=await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveAutosave.ts');const catalog=await import('/src/services/catalogData.ts');const p=m.getCineLovePageById(${JSON.stringify(independent.pageId)});const target=catalog.WEDDING_TEMPLATES.find(t=>t.originalSlug==='thiep-cuoi-66');return m.switchCineLovePageTemplate(p,target,true)})()`);
  check('Template switch clears source node overrides',Object.keys(switched.designState).length===0&&switched.sourceTemplateId!==oldSource);
  check('Template switch retains business data',switched.settings.sharedData.brideName==='Another Bride'&&switched.settings.sharedData.events[0].date==='2027-12-30');
  const backup=await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveAutosave.ts');return m.getLocalBackupsForPage(${JSON.stringify(independent.pageId)}).find(b=>b.reason==='before_template_switch')})()`);
  check('Backup contains complete original template reference',backup.sourceTemplateId===oldSource&&backup.demoUrl===independent.demoUrl&&backup.templateCode===independent.templateCode&&backup.manifestVersion===independent.manifestVersion);
  await b.navigate('/editor/'+switched.pageId,`!!document.querySelector('.editor-toolbar')`);await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(400);
  check('Reload opens the new actual source document',(await record()).sourceTemplateId===switched.sourceTemplateId&&await b.run(`document.querySelector('iframe').src.includes('thiep-cuoi-66')`));
  check('New template BODY receives shared semantic data',await b.run(`(async()=>{const m=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');const d=document.querySelector('iframe').contentDocument;const nodes=m.scanCineLoveNodes(d);return nodes.filter(n=>n.fieldBinding==='brideName').some(n=>m.getNodeElements(d,n.nodeId).textEditableEl.innerText==='Another Bride')})()`));
  await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='Nâng cao').click()`);await b.wait(100);
  await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='Khôi phục').click()`);await b.wait(150);
  await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.includes('Khôi phục lại mốc này')&&n.parentElement.textContent.includes('Trước khi đổi mẫu')).click()`);
  await b.until(`document.querySelector('iframe')?.src.includes('thiep-cuoi-122')&&document.querySelector('iframe').style.opacity==='1'`);await b.wait(350);
  const restored=await record();
  check('Backup restore opens original source and creates new draft revision',restored.sourceTemplateId===oldSource&&restored.localRevision>switched.localRevision&&restored.demoUrl===independent.demoUrl);
  check('Backup restore retains business and detached/relinked design',restored.settings.sharedData.brideName==='Another Bride'&&restored.designState[binding.id]?.binding==='brideName');
  await b.shot('restored-source-desktop');
  const authResponse=await fetch('http://127.0.0.1:8095/api/v1/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'scope-qa-'+Date.now()+'@example.invalid',password:'Qa-Only-Editor-2026',fullName:'Scope QA'})});const auth=(await authResponse.json()).data;
  await b.run(`(async()=>{const m=await import('/src/services/apiClient.ts');m.setStoredToken(${JSON.stringify(auth.token)})})()`);await b.until(`!!document.querySelector('.editor-route-recovery')`);
  check('Account change removes previous draft from the visible editor',await b.run(`!document.querySelector('iframe')&&!document.body.textContent.includes('Another Bride')`));
  check('Guest draft is not adopted automatically',await b.run(`!localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}')`));
  await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.includes('Tạo bản sao trong tài khoản này')).click()`);await b.until(`!!document.querySelector('.editor-toolbar')`);await b.wait(400);
  const adopted=await b.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}'))?.[0]`);
  check('Explicit adoption creates a private unlinked copy',adopted.ownerId===auth.user.id&&!adopted.backendId&&adopted.pageId!==switched.pageId&&adopted.settings.sharedData.brideName==='Another Bride');
  check('Guest original remains recoverable',await b.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:guest'))?.some(p=>p.pageId===${JSON.stringify(switched.pageId)})`));
 }catch(error){check('Uncaught scenario',false,error.message);if(b)await b.shot('bindings-failure')}
 finally{if(b){check('No browser runtime error',b.exceptions.length===0,b.exceptions.map(e=>e.text));await b.close()}fs.writeFileSync(path.join(__dirname,'bindings-history.json'),JSON.stringify({checks,passed:checks.filter(c=>c.passed).length,total:checks.length},null,2));console.log(JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length}));if(checks.some(c=>!c.passed))process.exitCode=1}
})();
