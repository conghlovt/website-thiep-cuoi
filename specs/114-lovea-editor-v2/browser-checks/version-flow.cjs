const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
const checks = [];
let b;
const check = (name, passed, evidence) => { checks.push({name, passed:!!passed, evidence}); if (!passed) console.log('FAIL', name, JSON.stringify(evidence)); };
const api = async (route, token, method='GET', data) => {
  const response = await fetch('http://127.0.0.1:8095/api/v1'+route, {method, headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(data?{body:JSON.stringify(data)}:{})});
  const body=await response.json(); if(!response.ok)throw Error(response.status+' '+body.message); return body.data;
};
const edit = async (selector, value) => {
  await b.run(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await b.wait(130);
};
(async()=>{
  const account=await api('/auth/register',null,'POST',{email:'editor-ui-'+Date.now()+'@example.invalid',password:'Qa-Only-Editor-2026',fullName:'Editor V2 QA'});
  const {execFileSync}=require('node:child_process');
  // Only the isolated schema's freshly-created QA account receives test entitlement.
  if(!/^[a-f0-9-]{36}$/.test(account.user.id))throw Error('Invalid QA account');
  execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-c',`UPDATE editor_v2_qa_d9cddc8e2e0e.users SET plan_tier='PREMIUM' WHERE id='${account.user.id}'`],{stdio:'ignore'});
  b=await connect();
  try{
    await b.send('Fetch.enable',{patterns:[{urlPattern:'*/api/*'}]});
    b.on('Fetch.requestPaused',async e=>{
      try{
        const url=new URL(e.request.url);
        const headers={...e.request.headers};delete headers.Host;delete headers.host;delete headers['Content-Length'];
        const response=await fetch('http://127.0.0.1:8095'+url.pathname+url.search,{method:e.request.method,headers,...(e.request.postData?{body:e.request.postData}:{})});
        await b.send('Fetch.fulfillRequest',{requestId:e.requestId,responseCode:response.status,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5183'},{name:'Access-Control-Allow-Headers',value:'authorization,content-type'}],body:Buffer.from(await response.text()).toString('base64')});
      }catch(error){console.error('QA proxy',error.message);await b.send('Fetch.failRequest',{requestId:e.requestId,errorReason:'Failed'})}
    });
    await b.viewport(1440,900);
    await b.navigate('/','!!document.body');
    await b.run(`localStorage.setItem('tc_auth_token',${JSON.stringify(account.token)});localStorage.removeItem('lovea_editor_pages_v2:${account.user.id}')`);
    await b.navigate('/editor-template/thiep-cuoi-122','!!document.querySelector(".editor-toolbar")');
    await b.until(`document.querySelector('iframe')?.style.opacity==='1'`); await b.wait(1000);
    const record=()=>b.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${account.user.id}'))?.[0]`);
    const before=await record();
    check('New draft is account scoped and QR disabled', before.ownerId===account.user.id&&before.settings.giftEnabled===false&&before.settings.qrBankAccounts.length===0);
    check('Source preserved before editing',Object.keys(before.designState).length===0&&before.settings.animationPreset==='template-default');
    await edit('#editor-groom-name','Nguyễn Hoàng An');await edit('#editor-bride-name','Lê Minh Thư');
    await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.includes('Đổi ngày/giờ')).click()`);
    await edit('#editor-wedding-date','2027-12-28');
    await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent.includes('Lưu nháp')).click()`);
    await b.until(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${account.user.id}'))?.[0]?.serverRevision>=1`,25000);
    const saved=await record();const remote=await api('/invitations/'+saved.backendId,account.token);
    check('Actual API draft carries latest content and CAS revision',remote.groomName==='Nguyễn Hoàng An'&&remote.draftRevision===saved.serverRevision&&!remote.isPublished,{revision:remote.draftRevision});
    await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent.includes('Xuất bản')).click()`);
    await b.until(`!!document.querySelector('.editor-publish-review[open]')`);
    check('Publication requires a deliberate review',!(await record()).publishedRevision);
    await b.shot('publication-review-desktop');
    await b.run(`document.querySelector('.editor-review-confirm input')?.click();document.querySelector('.editor-review-actions button:last-child').click()`);
    await b.until(`!!document.querySelector('.editor-publish-modal[open]')`,25000);
    const published=await record();const frozen=await api('/invitations/public/'+published.settings.customSlug,null);
    check('Published endpoint shows acknowledged version',frozen.groomName==='Nguyễn Hoàng An'&&frozen.publishedRevision===published.serverRevision);
    await b.press('Escape','Escape',27);
    await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='Thông tin').click()`);
    await b.until(`!!document.querySelector('#editor-groom-name')`);
    await edit('#editor-groom-name','Nháp riêng mới');
    await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent.includes('Lưu nháp')).click()`);
    await b.until(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${account.user.id}'))?.[0]?.serverRevision>${published.serverRevision}`,25000);
    const draft=await record();const latest=await api('/invitations/'+draft.backendId,account.token),stillPublic=await api('/invitations/public/'+draft.settings.customSlug,null);
    check('After publication saves send NEW private data',latest.groomName==='Nháp riêng mới');
    check('Public snapshot stays frozen after draft edits',stillPublic.groomName==='Nguyễn Hoàng An'&&stillPublic.publishedRevision===published.serverRevision);
    await b.navigate('/thiep/'+draft.settings.customSlug,`!!document.querySelector('iframe')`);
    await b.until(`document.querySelector('iframe')?.style.opacity==='1'`); await b.wait(800);
    const publicText=await b.run(`document.querySelector('iframe').contentDocument.body.textContent`);
    check('Public render ignores browser private draft',publicText.includes('Nguyễn Hoàng An')&&!publicText.includes('Nháp riêng mới'));
    await b.shot('published-cover');
    await b.run(`localStorage.removeItem('lovea_editor_pages_v2:${account.user.id}')`);
    const restoredRoute=await b.run(`(async()=>{const m=await import('/src/features/account-dashboard/dashboardData.ts');return m.restoreDashboardInvitation({server:{id:${JSON.stringify(draft.backendId)},userId:${JSON.stringify(account.user.id)}}})})()`);
    await b.navigate(restoredRoute,`!!document.querySelector('.editor-toolbar')`);
    await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);
    const fromCloud=await record();
    check('Cross-device restore loads latest server draft',fromCloud.settings.sharedData.groomName==='Nháp riêng mới'&&fromCloud.serverRevision===latest.draftRevision);
    check('Cross-device restore keeps public snapshot distinct',fromCloud.publishedSettings.sharedData.groomName==='Nguyễn Hoàng An'&&fromCloud.serverPublishedRevision===published.serverRevision);
    await api('/invitations/'+draft.backendId,account.token,'PUT',{expectedRevision:latest.draftRevision,groomName:'Other device update'});
    await edit('#editor-groom-name','Local conflict preserved');
    await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent.includes('Lưu nháp')).click()`);
    await b.until(`document.body.textContent.includes('Có phiên bản mới hơn trên máy chủ')`);
    check('Conflict stays visible and local edit survives',(await record()).settings.sharedData.groomName==='Local conflict preserved');
    check('Conflict never overwrites server',(await api('/invitations/'+draft.backendId,account.token)).groomName==='Other device update');
    await b.shot('conflict-preserved');
    await b.run(`localStorage.removeItem('tc_auth_token')`);
    await b.navigate('/editor/'+draft.pageId,`!!document.querySelector('.editor-route-recovery')`);
    check('Another session cannot see account draft',await b.run(`!document.body.textContent.includes('Nháp riêng mới')`));
  }catch(error){check('Uncaught scenario',false,error.message)}
  finally{
    if(b){check('No browser runtime exception',b.exceptions.length===0,b.exceptions.map(e=>e.text));await b.close()}
    fs.writeFileSync(path.join(__dirname,'version-flow.json'),JSON.stringify({checks,passed:checks.filter(c=>c.passed).length,total:checks.length},null,2));
    console.log(JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length}));if(checks.some(c=>!c.passed))process.exitCode=1;
  }
})();
