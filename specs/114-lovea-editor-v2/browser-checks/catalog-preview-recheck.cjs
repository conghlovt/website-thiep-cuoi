// Reopen the exact published fixtures from the photograph run, under their QA owner.
process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{connect}=require('./browser.cjs');
const root=__dirname, matrix=JSON.parse(fs.readFileSync(path.join(root,'catalog-six-states-photographs.json'),'utf8'));
const report={startedAt:new Date().toISOString(),templates:[]};let b;
async function api(route,token,data){const r=await fetch('http://127.0.0.1:8095/api/v1'+route,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(data?{body:JSON.stringify(data)}:{})});const body=await r.json();if(!r.ok)throw Error('API '+r.status);return body.data}
(async()=>{try{
 const email=execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-Atc',"SELECT email FROM editor_v2_qa_d9cddc8e2e0e.users WHERE email LIKE 'matrix-%@example.invalid' ORDER BY created_at DESC LIMIT 1"],{encoding:'utf8'}).trim();
 if(!/^matrix-\d+@example\.invalid$/.test(email))throw Error('No verified isolated matrix owner');
 const auth=await api('/auth/login',null,{email,password:'Qa-Only-Editor-2026'}),invitations=await api('/invitations/my-invitations',auth.token);
 const fixtures=invitations.map(inv=>({inv,doc:JSON.parse(inv.editorData)}));
 b=await connect();await b.viewport(1440,960);await b.navigate('/','!!document.body');await b.run(`localStorage.setItem('tc_auth_token',${JSON.stringify(auth.token)})`);
 for(const t of matrix.templates.filter(t=>!process.env.QA_PREVIEW_CODES||process.env.QA_PREVIEW_CODES.split(',').includes(t.code))){const row={code:t.code,templateId:t.templateId};report.templates.push(row);try{
  const fixture=fixtures.find(f=>f.doc.sourceTemplateId===t.templateId);if(!fixture)throw Error('Missing exact persisted matrix fixture');
  await b.navigate('/editor/'+fixture.inv.id,`!!document.querySelector('.editor-toolbar')`);await b.until(`document.querySelector('iframe')?.style.opacity==='1'`,25000);
  await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent==='Xem trước').click()`);await b.until(`document.querySelector('.editor-preview-modal iframe')?.style.opacity==='1'`,25000);
  const expected=Object.entries(fixture.doc.designState).find(([,n])=>n.imageUrl?.includes('/api/v1/media/'));if(!expected)throw Error('Missing actual uploaded photograph');
  row.evidence=await b.run(`(async()=>{
    const bridge=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts'),f=document.querySelector('.editor-preview-modal iframe'),d=f.contentDocument;await d.fonts.ready;
    const e=bridge.getNodeElements(d,${JSON.stringify(expected[0])}).photoBgEl,raw=d.defaultView.getComputedStyle(e).backgroundImage,url=raw.slice(4,-1).replace(/^['"]|['"]$/g,'');
    const response=await fetch(url);if(!response.ok)throw Error('Photo HTTP '+response.status+'; expected asset '+${JSON.stringify(expected[1].imageUrl.match(/media\/([^/]+)/)[1])});
    const img=new d.defaultView.Image();img.src=url;await img.decode();const cover=d.querySelector('[data-v5-cover] .v5-photo');if(cover)await cover.decode();
    const m=await import('/src/features/invitation/weddingCoverV5.ts'),profile=m.getWeddingCoverV5(${JSON.stringify(t.templateId.replace(/^cl-/,''))}),photoLinked=!!profile?.photoNodes.includes(${JSON.stringify(expected[0])});window.__qaCoverPhotoBefore=cover?.src;
    return {bodyPhotoDecoded:img.naturalWidth>0,bodyMatchesAsset:url.includes(${JSON.stringify(expected[1].imageUrl.match(/media\/([^/]+)/)[1])}),coverPresent:!!cover,photoLinked,coverMatchesAsset:!cover||!photoLinked||cover.src.includes(${JSON.stringify(expected[1].imageUrl.match(/media\/([^/]+)/)[1])}),coverDecoded:!cover||cover.naturalWidth>0,sourceUnchanged:JSON.stringify(JSON.parse(d.getElementById('cinelove-source-template').textContent).nodes)===JSON.stringify(JSON.parse(document.querySelector('iframe').contentDocument.getElementById('cinelove-source-template').textContent).nodes)}
  })()`);
  await b.run(`(()=>{const n=document.querySelector('.editor-preview-recipient input');if(!n)throw Error('Missing actual guest preview input');n.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,'Gia đình thử nghiệm');n.dispatchEvent(new Event('input',{bubbles:true}));n.blur()})()`);await b.wait(400);
  row.guestUpdatePreservesPhoto=await b.run(`(()=>{const d=document.querySelector('.editor-preview-modal iframe').contentDocument,n=d.querySelector('[data-v5-cover] .v5-photo');return !n||n.src===window.__qaCoverPhotoBefore;})()`);
  row.passed=Object.entries(row.evidence).filter(([key])=>!['coverPresent','photoLinked'].includes(key)).every(([,value])=>value)&&row.guestUpdatePreservesPhoto;
  const name=t.code+'-5-preview.jpg',folder=path.join(root,'.tmp-editor-v2-matrix'),old=path.join(root,'.tmp-editor-v2-preview-before-fix');fs.mkdirSync(old,{recursive:true});if(fs.existsSync(path.join(folder,name))&&!fs.existsSync(path.join(old,name)))fs.copyFileSync(path.join(folder,name),path.join(old,name));
  const shot=await b.send('Page.captureScreenshot',{format:'jpeg',quality:75,fromSurface:true});fs.writeFileSync(path.join(folder,name),Buffer.from(shot.data,'base64'));
 }catch(error){row.passed=false;row.error=error.message}
 report.finishedAt=new Date().toISOString();report.passed=report.templates.filter(t=>t.passed).length;report.total=report.templates.length;fs.writeFileSync(path.join(root,process.env.QA_PREVIEW_REPORT||'catalog-preview-recheck.json'),JSON.stringify(report,null,2));console.log(row.code, row.passed?'PASS':'FAIL '+JSON.stringify(row));await b.run(`localStorage.removeItem('lovea_editor_pages_v2:${auth.user.id}')`);
 }
}catch(error){report.error=error.message;console.error(error.message)}finally{if(b)await b.close();fs.writeFileSync(path.join(root,process.env.QA_PREVIEW_REPORT||'catalog-preview-recheck.json'),JSON.stringify(report,null,2));if(report.error||report.templates.some(t=>!t.passed))process.exitCode=1}})();
