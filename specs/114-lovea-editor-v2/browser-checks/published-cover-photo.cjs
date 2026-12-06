process.env.QA_ORIGIN='http://localhost:5185';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{connect}=require('./browser.cjs');let b;const checks=[];
const check=(name,passed)=>{checks.push({name,passed:!!passed});if(!passed)console.log('FAIL',name)};
(async()=>{try{
 const email=execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-Atc',"SELECT email FROM editor_v2_qa_d9cddc8e2e0e.users WHERE email LIKE 'matrix-%@example.invalid' ORDER BY created_at DESC LIMIT 1"],{encoding:'utf8'}).trim();if(!/^matrix-\d+@example\.invalid$/.test(email))throw Error('Not an isolated matrix identity');
 const response=await fetch('http://127.0.0.1:8095/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:'Qa-Only-Editor-2026'})}),auth=(await response.json()).data;
 const list=await fetch('http://127.0.0.1:8095/api/v1/invitations/my-invitations',{headers:{Authorization:'Bearer '+auth.token}}),items=(await list.json()).data;
 b=await connect();await b.viewport(390,844,true);await b.navigate('/','!!document.body');await b.run(`localStorage.removeItem('tc_auth_token')`);
 for(const [index,code] of ['5','8','122'].entries()){
  const item=items.find(n=>JSON.parse(n.editorData).sourceTemplateId==='cl-thiep-cuoi-'+code),doc=JSON.parse(item.editorData),asset=Object.values(doc.designState).find(n=>n.imageUrl?.includes('/api/v1/media/')).imageUrl.match(/media\/([^/]+)/)[1];
  await b.navigate('/thiep/'+item.slug,`!!document.querySelector('iframe')`);await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(350);
  const photo=await b.run(`(async()=>{const d=document.querySelector('iframe').contentDocument,n=d.querySelector('[data-v5-cover] .v5-photo');await n.decode();return {same:n.src.includes(${JSON.stringify(asset)}),decoded:n.naturalWidth>0,pending:d.documentElement.hasAttribute('data-v5-pending')}})()`);
  check('C'+code+' published cover decodes the actual uploaded image before opening',photo.same&&photo.decoded);
  check('C'+code+' remains closed without a visitor action',photo.pending);await b.shot('published-photo-C'+code+'-closed');
  if(index<2){await b.run(`(()=>{const d=document.querySelector('iframe').contentDocument,n=d.querySelector('[data-v5-open]')||[...d.querySelectorAll('[data-v5-cover] button')].find(n=>n.textContent.includes('Mở thiệp'));n.focus()})()`);await b.press(index===0?'Enter':' ',index===0?'Enter':'Space',index===0?13:32)}else{
   const p=await b.run(`(()=>{const f=document.querySelector('iframe'),d=f.contentDocument,n=d.querySelector('[data-v5-open]')||[...d.querySelectorAll('[data-v5-cover] button')].find(n=>n.textContent.includes('Mở thiệp')),a=f.getBoundingClientRect(),r=n.getBoundingClientRect();return {x:a.x+(r.x+r.width/2)*a.width/f.clientWidth,y:a.y+(r.y+r.height/2)*a.height/f.clientHeight}})()`);await b.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});
  }
  await b.until(`!!document.querySelector('.lovea-guest-tools')`,15000);check('C'+code+' opens with '+['Enter','Space','pointer'][index]+' and shows ready content',await b.run(`(()=>{const d=document.querySelector('iframe').contentDocument;return !d.documentElement.hasAttribute('data-v5-pending')&&d.defaultView.getComputedStyle(d.body).opacity==='1'})()`));
 }
}catch(error){checks.push({name:'Scenario completes',passed:false,error:error.message})}finally{if(b){check('No browser runtime error',b.exceptions.length===0);await b.close()}fs.writeFileSync(path.join(__dirname,'published-cover-photo.json'),JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length,checks},null,2));console.log(JSON.stringify({passed:checks.filter(c=>c.passed).length,total:checks.length}));if(checks.some(c=>!c.passed))process.exitCode=1}})();
