process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path');
const {connect}=require('./browser.cjs');
const {execFileSync}=require('node:child_process');
const checks=[];let b;
const check=(name,passed,evidence)=>{checks.push({name,passed:!!passed,evidence});if(!passed)console.log('FAIL',name,evidence)};
async function api(route,token,method='GET',body){const response=await fetch('http://127.0.0.1:8095/api/v1'+route,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:response.status,data:(await response.json()).data};}
async function input(selector,value){await b.run(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});if(!n)throw Error('Missing '+${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))})()`);await b.wait(150)}
(async()=>{
  const auth=(await api('/auth/register',null,'POST',{email:'editor-media-'+Date.now()+'@example.invalid',password:'Qa-Only-Editor-2026',fullName:'Media QA'})).data;
  if(!/^[a-f0-9-]{36}$/.test(auth.user.id))throw Error('Invalid owner');
  execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-c',`UPDATE editor_v2_qa_d9cddc8e2e0e.users SET plan_tier='PREMIUM' WHERE id='${auth.user.id}'`],{stdio:'ignore'});
  b=await connect();
  const record=()=>b.run(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}'))?.[0]`);
  try{
    await b.viewport(1440,900);await b.navigate('/','!!document.body');
    await b.run(`localStorage.setItem('tc_auth_token',${JSON.stringify(auth.token)})`);
    await b.navigate('/editor-template/thiep-cuoi-122',`!!document.querySelector('.editor-toolbar')`);
    await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(900);
    await input('#editor-groom-name','QA Media Groom');await input('#editor-bride-name','QA Media Bride');
    await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='Ảnh').click()`);await b.wait(600);
    check('Real media empty state renders',await b.run(`!!document.querySelector('.editor-media-library')&&!document.querySelector('.editor-media-item')`));
    const photo=await b.run(`(async()=>{const bridge=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');const cover=await import('/src/features/invitation/weddingCoverV5.ts');const doc=document.querySelector('iframe').contentDocument;const nodes=bridge.scanCineLoveNodes(doc);const p=cover.getWeddingCoverV5('thiep-cuoi-122');const node=nodes.find(n=>p.photoNodes.includes(n.nodeId));window.__qaPhoto=node;window.__qaPhotoStyle=bridge.getNodeElements(doc,node.nodeId).componentEl.getAttribute('style');return {id:node.nodeId,url:new URL(node.defaultImageUrl,doc.baseURI).href}})()`);
    await b.run(`(async()=>{window.__qaMessages=[];new MutationObserver(()=>{const t=document.querySelector('.editor-toast');if(t)window.__qaMessages.push(t.textContent)}).observe(document.body,{subtree:true,childList:true});const field=[...document.querySelectorAll('input[type=file]')].find(n=>n.getAttribute('aria-label')?.includes(${JSON.stringify(photo.id)}));const fields=[...document.querySelectorAll('input[type=file]')];window.__qaFields=fields.map(n=>({label:n.getAttribute('aria-label'),accept:n.accept}));const target=field||fields.find(n=>n.closest('.editor-media-library')===null);if(!target)throw Error('No photo upload input');const response=await fetch(${JSON.stringify(photo.url)});let blob=await response.blob();if(blob.type==='image/svg+xml'){const svg=new DOMParser().parseFromString(await blob.text(),'image/svg+xml');const image=svg.querySelector('image');const source=image.getAttribute('href')||image.getAttributeNS('http://www.w3.org/1999/xlink','href');blob=await(await fetch(new URL(source,${JSON.stringify(photo.url)}))).blob()}window.__qaUploadInfo={url:${JSON.stringify(photo.url)},status:response.status,type:blob.type,size:blob.size,target:target.getAttribute('aria-label')};const file=new File([blob],'real-wedding-qa.jpg',{type:blob.type});const transfer=new DataTransfer();transfer.items.add(file);target.files=transfer.files;target.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await b.until(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}'))?.[0]?.designState && Object.values(JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}'))[0].designState).some(n=>n.imageUrl?.startsWith('/api/v1/media/'))`,25000);
    const uploaded=await record();const changed=Object.values(uploaded.designState).find(n=>n.imageUrl?.startsWith('/api/v1/media/'));const url=changed.imageUrl;
    check('Upload replaces only image URL, preserving frame settings',Object.keys(changed).every(key=>['nodeId','type','imageUrl'].includes(key)),changed);
    const library=(await api('/media',auth.token)).data;const asset=library.items.find(item=>item.url===url);
    check('Owned library contains real optimized file',!!asset&&asset.width>0&&asset.height>0&&asset.thumbnailUrl.includes('token='),asset&&{w:asset.width,h:asset.height,bytes:asset.sizeBytes});
    const privateRead=await fetch('http://127.0.0.1:8095'+url),signed=await fetch('http://127.0.0.1:8095'+asset.previewUrl);
    check('Draft media is private without read capability',privateRead.status===404);
    check('Signed preview loads with no-store and nosniff',signed.status===200&&signed.headers.get('cache-control')?.includes('no-store')&&signed.headers.get('x-content-type-options')==='nosniff');
    const blob=new FormData();blob.set('file',new Blob(['<svg onload=alert(1)>'],{type:'image/png'}),'fake.png');const forged=await fetch('http://127.0.0.1:8095/api/v1/media/upload',{method:'POST',headers:{Authorization:'Bearer '+auth.token},body:blob});check('Server rejects forged image content',forged.status===400);
    await b.send('Page.reload');await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(700);
    const resolved=await b.run(`(async()=>{const bridge=await import('/src/features/cinelove-editor/cineLoveCanvasBridge.ts');const d=document.querySelector('iframe').contentDocument;const node=bridge.getNodeElements(d,${JSON.stringify(changed.nodeId)});return getComputedStyle(node.photoBgEl).backgroundImage})()`);
    check('Reload renews private image read capability',resolved.includes('/api/v1/media/')&&resolved.includes('token='));
    await b.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='Ảnh').click()`);await b.wait(600);
    await b.shot('media-library-desktop');
    await b.viewport(390,844,true);await b.wait(200);
    await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent.includes('Nội dung')).click()`);await b.wait(150);
    await b.shot('media-library-mobile');
    const geometry=await b.run(`({w:innerWidth,sw:document.documentElement.scrollWidth,h:innerHeight,sh:document.documentElement.scrollHeight,dialog:document.querySelector('.editor-panel-compact[open]')?.getBoundingClientRect().toJSON()})`);
    check('Media sheet fits mobile without outer overflow',geometry.sw<=390&&geometry.sh<=844,geometry);
    await b.press('Escape','Escape',27);await b.viewport(1440,900);
    await b.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent.includes('Lưu nháp')).click()`);
    await b.until(`JSON.parse(localStorage.getItem('lovea_editor_pages_v2:${auth.user.id}'))?.[0]?.serverRevision>=1`,25000);
    const saved=await record();
    const deletion=await api('/media/'+asset.id,auth.token,'DELETE');check('Server blocks deleting referenced image',deletion.status===400);
    const pub=await api('/invitations/'+saved.backendId+'/publish',auth.token,'POST',{expectedRevision:saved.serverRevision,confirmWarnings:true});check('Owner can publish owned media',pub.status===200,pub.status);
    check('Published media reads without private token',(await fetch('http://127.0.0.1:8095'+url)).status===200);
    const other=(await api('/auth/register',null,'POST',{email:'other-media-'+Date.now()+'@example.invalid',password:'Qa-Only-Editor-2026',fullName:'Other Media QA'})).data;
    const otherLibrary=(await api('/media/resolve',other.token,'POST',[asset.id])).data;check('Another owner cannot resolve private asset',otherLibrary.length===0);
    const stolen=await api('/invitations/drafts',other.token,'POST',{templateId:saved.sourceTemplateId,groomName:'Other',brideName:'Other',editorData:JSON.stringify({engine:'CINELOVE_CANVAS_V1',settings:saved.settings,designState:saved.designState})});check('Another owner cannot save foreign media reference',stolen.status===403,stolen.status);
    await api('/invitations/'+saved.backendId+'/unpublish',auth.token,'POST',{expectedRevision:saved.serverRevision});
    check('Unpublishing revokes anonymous image access',(await fetch('http://127.0.0.1:8095'+url)).status===404);
  }catch(error){check('Uncaught scenario',false,error.message);if(b){check('Upload diagnostic',false,await b.run(`({info:window.__qaUploadInfo,messages:window.__qaMessages})`));await b.shot('media-failure')}}
  finally{if(b){check('No runtime errors',b.exceptions.length===0,b.exceptions.map(e=>e.text));await b.close()}fs.writeFileSync(path.join(__dirname,'media-flow.json'),JSON.stringify({checks,passed:checks.filter(c=>c.passed).length,total:checks.length},null,2));console.log(JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length}));if(checks.some(c=>!c.passed))process.exitCode=1}
})();
