const fs=require('node:fs');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect(),checks=[];const check=(name,value)=>{checks.push({name,passed:!!value});if(!value)console.log('FAIL',name)};try{
 b.on('Page.javascriptDialogOpening',()=>b.send('Page.handleJavaScriptDialog',{accept:true}));
 await b.viewport(1440,1000);await b.navigate('/editor-template/thiep-cuoi-122','!!document.querySelector(".editor-toolbar")');await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(180);
 await b.run(`window.__finishCanvas=document.querySelector('iframe');window.__finishSource=JSON.parse(localStorage.getItem('cinelove_pages_v1'))[0].sourceTemplateId;Array.from(document.querySelectorAll('.editor-library-rail button')).find(n=>n.textContent.includes('nâng cao')).click()`);await b.wait(80);
 await b.send('Accessibility.enable');
 for(const label of ['Các lớp','Đổi mẫu','Khôi phục']){await b.run(`Array.from(document.querySelectorAll('.editor-library-rail button')).find(n=>n.textContent.includes(${JSON.stringify(label)})).click()`);await b.wait(80);const ax=await b.send('Accessibility.getFullAXTree');const missing=ax.nodes.filter(n=>!n.ignored&&['textbox','combobox','spinbutton','slider','checkbox','button'].includes(n.role?.value)&&!n.name?.value);check('Named controls in '+label,missing.length===0);}
 await b.run(`Array.from(document.querySelectorAll('.editor-library-rail button')).find(n=>n.textContent.trim()==='Đổi mẫu').click()`);await b.wait(70);
 await b.run(`window.__switchTrigger=document.querySelector('[data-template-switch-id]:not(:disabled)');window.__switchTrigger.focus()`);await b.press('Enter','Enter',13);await b.until(`!!document.querySelector('.editor-confirm-modal[open]')`);
 check('Keyboard opens named switch dialog',await b.run(`document.querySelector('.editor-confirm-modal').ariaLabel==='Xác nhận đổi mẫu thiệp'`));
 await b.run(`window.__finishSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='cinelove_pages_v1'||k.startsWith('cinelove_backup_'))throw new DOMException('QA quota','QuotaExceededError');return window.__finishSet.call(this,k,v)};Array.from(document.querySelectorAll('.editor-confirm-modal button')).find(n=>n.textContent.includes('Sao lưu &')).click()`);await b.wait(160);
 check('Quota error visible inside switch dialog',await b.run(`!!document.querySelector('.editor-confirm-modal[open] [role=alert]')`));
 check('Failed switch preserves template and iframe',await b.run(`JSON.parse(localStorage.getItem('cinelove_pages_v1'))[0].sourceTemplateId===window.__finishSource&&document.querySelector('iframe')===window.__finishCanvas`));
 await b.run(`Storage.prototype.setItem=window.__finishSet`);await b.press('Escape','Escape',27);await b.wait(70);
 check('Switch Escape restores keyboard trigger',await b.run(`!document.querySelector('.editor-confirm-modal')&&document.activeElement===window.__switchTrigger`));
 await b.run(`Array.from(document.querySelectorAll('.editor-library-rail button')).find(n=>n.textContent.includes('Thông tin')).click()`);await b.wait(100);
 const colors=await b.run(`(()=>{const n=document.querySelector('.editor-library-content [class*="bg-gradient-to-r"]'),t=n?.querySelector('h3,p');return{background:n?getComputedStyle(n).backgroundColor:null,foreground:t?getComputedStyle(t).color:null,placeholder:getComputedStyle(document.querySelector('.editor-title-field input'),'::placeholder').color}})()`);
 check('Chapter header uses paper, not dark wine',!!colors.background&&colors.background!=='rgb(121, 12, 36)');
 check('No runtime exception in final pass',b.exceptions.length===0);
 const report={browser:process.env.QA_BROWSER||'chrome',checks,colors,count:checks.length,allPassed:checks.every(c=>c.passed),fixture:'Only local QA-profile edits; switch storage failure intercepted; no real server writes'};fs.writeFileSync(__dirname+'/finish-'+(process.env.QA_BROWSER||'chrome')+'.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.allPassed)process.exitCode=1;
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
