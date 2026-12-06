process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path');
const {connect}=require('./browser.cjs');
const checks=[];let b;
const check=(name,passed,evidence)=>{checks.push({name,passed:!!passed,evidence});if(!passed)console.log('FAIL',name,JSON.stringify(evidence))};
(async()=>{b=await connect();b.on('Page.javascriptDialogOpening',()=>b.send('Page.handleJavaScriptDialog',{accept:true}).catch(()=>{}));try{
 await b.viewport(1440,960);await b.navigate('/','!!document.body');
 await b.run(`localStorage.removeItem('tc_auth_token');localStorage.removeItem('lovea_editor_pages_v2:guest')`);
 await b.navigate('/editor-template/thiep-cuoi-122',`!!document.querySelector('.editor-toolbar')`);await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(1300);
 const record=()=>b.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:guest'))[0]`);
 const initial=await record();
 check('Guided mode is the default and all seven steps are directly available',await b.run(`document.querySelectorAll('.editor-guided-nav ol button').length===7&&document.querySelector('.editor-guided-nav [aria-current=step]').textContent.includes('Cặp đôi')`));
 check('Toolbar identifies Lovea and the actual template',await b.run(`!!document.querySelector('.editor-brand svg')&&document.querySelector('.editor-title-field').textContent.includes(${JSON.stringify(initial.templateCode)})`));
 await b.run(`window.__qaCanvas=document.querySelector('iframe').contentWindow;document.querySelectorAll('.editor-guided-nav ol button')[3].click()`);await b.wait(150);
 check('Cover step has actual opening and preview controls',await b.run(`document.querySelector('.editor-guided-panel').textContent.includes('Bìa & hiệu ứng')&&!!document.querySelector('.editor-guided-panel input[name=guided-opening]')`));
 await b.run(`document.querySelector('.editor-mode-button').click()`);await b.wait(100);
 check('Switching to advanced keeps the same iframe and document revision',await b.run(`window.__qaCanvas===document.querySelector('iframe').contentWindow&&!document.querySelector('.editor-guided-nav')`) && (await record()).localRevision===initial.localRevision);
 await b.run(`document.querySelector('.editor-mode-button').click()`);await b.wait(100);
 check('Returning to Guided keeps the selected step and history unchanged',await b.run(`document.querySelector('.editor-guided-nav [aria-current=step]').textContent.includes('Bìa')&&window.__qaCanvas===document.querySelector('iframe').contentWindow`) && (await record()).localRevision===initial.localRevision);
 await b.shot('guided-cover-desktop');
 await b.navigate('/editor/'+initial.pageId,`!!document.querySelector('.editor-toolbar')`);await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(300);
 check('Selected step resumes after a full reload',await b.run(`document.querySelector('.editor-guided-nav [aria-current=step]').textContent.includes('Bìa')`));
 await b.run(`document.querySelectorAll('.editor-guided-nav ol button')[5].click()`);await b.wait(100);
 check('Review provides real validation and latest draft preview',await b.run(`document.querySelector('.editor-guided-panel').textContent.includes('Kiểm tra thiệp')&&!!document.querySelector('.editor-guided-issues button')`));
 await b.run(`document.querySelector('.editor-guided-panel>button').click()`);await b.until(`!!document.querySelector('.editor-preview-modal iframe')&&document.querySelector('.editor-preview-modal iframe').style.opacity==='1'`);await b.wait(200);
 check('Preview installs the sandbox guard',await b.run(`document.querySelector('.editor-preview-modal iframe').contentDocument.documentElement.dataset.demoFormsReady==='true'`));
 check('Ordinary Preview waits for the viewer and never treats click event as Run Demo',await b.run(`document.querySelector('.editor-preview-modal iframe').contentDocument.documentElement.hasAttribute('data-v5-pending')&&!document.querySelector('.editor-preview-modal').textContent.includes('Tạm dừng')&&!document.querySelector('.lovea-guest-tools')`));
 for(const [label,width] of [['Di động',390],['Tablet',768],['Máy tính',1200]]){
  await b.run(`[...document.querySelectorAll('.editor-preview-modal button')].find(n=>n.textContent.trim()===${JSON.stringify(label)}).click()`);await b.wait(150);
  check('Preview uses actual '+width+'px iframe viewport',await b.run(`document.querySelector('.editor-preview-modal iframe').contentWindow.innerWidth===${width}`));
 }
 await b.run(`(()=>{const n=document.querySelector('.editor-preview-recipient input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,'Anh <Guest> & Gia đình');n.dispatchEvent(new Event('input',{bubbles:true}))})()`);await b.wait(120);
 check('Guest preview safely personalizes the original cover without changing the document',await b.run(`(()=>{const n=document.querySelector('.editor-preview-modal iframe').contentDocument.querySelector('[data-v5-cover] [data-copy-key=guest]');return n?.textContent==='Anh <Guest> & Gia đình'&&!n.querySelector('guest')})()`) && (await record()).localRevision===initial.localRevision);
 check('Preview blocks actual form submissions',await b.run(`(()=>{const d=document.querySelector('.editor-preview-modal iframe').contentDocument;const f=d.createElement('form');d.body.append(f);const e=new d.defaultView.Event('submit',{bubbles:true,cancelable:true});const allowed=f.dispatchEvent(e);f.remove();return !allowed&&!!d.querySelector('[data-demo-submit-notice]')})()`));
 await b.shot('guided-review-preview-desktop');await b.run(`document.querySelector('.editor-preview-modal').dispatchEvent(new Event('cancel',{cancelable:true}))`);await b.wait(150);
 for(const [width,height] of [[320,760],[390,844],[768,1024],[1024,768],[1440,960]]){
  await b.viewport(width,height,width<600);await b.wait(220);
  check(`Workspace fits viewport ${width}`,await b.run(`document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.editor-toolbar').getBoundingClientRect().right<=innerWidth+1`));
  if(width<1200){
   await b.run(`(()=>{const n=document.querySelector('.editor-guided-nav select');n.value='1';n.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('.editor-guided-edit').click()})()`);await b.wait(160);
   check(`Guided content sheet fits ${width}`,await b.run(`(()=>{const d=document.querySelector('#editor-library-panel');const r=d.getBoundingClientRect();return d.open&&r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()`));
   await b.shot('guided-events-'+width);await b.run(`document.querySelector('#editor-library-panel').dispatchEvent(new Event('cancel',{cancelable:true}))`);await b.wait(100);
  } else await b.shot('guided-final-desktop');
 }
 check('Workspace navigation never changes invitation content',(await record()).localRevision===initial.localRevision);
}catch(error){check('Scenario completes',false,error.message);await b.shot('guided-failure')}finally{check('No browser runtime error',b.exceptions.length===0,b.exceptions.map(e=>e.exception?.description||e.text));await b.close();fs.writeFileSync(path.join(__dirname,'guided-flow.json'),JSON.stringify({checks,passed:checks.filter(c=>c.passed).length,total:checks.length},null,2));console.log(JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length}));if(checks.some(c=>!c.passed))process.exitCode=1}})();
