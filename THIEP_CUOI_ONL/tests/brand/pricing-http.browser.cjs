const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
// Run only against the separately started QA backend/schema, never an operational DB.
const base='http://127.0.0.1:8095';
async function call(path,token,body,method=body?'POST':'GET') {
 const response=await fetch(base+'/api/v1'+path,{method,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 return {status:response.status,body:await response.json()};
}
(async()=>{
 const suffix=crypto.randomUUID(),account=await call('/auth/register',null,{email:`pricing-${suffix}@example.test`,password:'IsolatedQa123!',fullName:'Khách QA HTTP'});
 assert.equal(account.status,201);const token=account.body.data.token;
 const plans=await call('/platform/plans');assert.deepEqual(plans.body.data.map(p=>p.priceVnd).sort((a,b)=>a-b),[0,149000,259000]);assert.ok(plans.body.data.every(p=>!('features'in p)));
 const initial=await call('/account/package',token);assert.equal(initial.body.data.planCode,'FREE');assert.equal(initial.body.data.expiresAt,null);
 assert.equal((await call('/orders/quote?planCode=BASIC',token)).body.data.amountVnd,149000);
 const payload={templateId:'cl-thiep-cuoi-8',groomName:'QA An',brideName:'QA Mai',weddingDate:'2027-06-08T03:00:00Z',venueName:'Địa điểm QA',venueAddress:'Địa chỉ QA',invitationMessage:'Lời mời kiểm thử'};
 const created=await call('/invitations',token,payload);assert.equal(created.status,201,JSON.stringify(created.body));const invitation=created.body.data;
 assert.equal((await call('/invitations',token,payload)).status,409);
 for(let i=0;i<19;i++)assert.equal((await call(`/invitations/${invitation.id}/guests`,token,{guestName:'Khách '+i,salutation:'Bạn'})).status,201);
 const race=await Promise.all(Array.from({length:4},(_,i)=>call(`/invitations/${invitation.id}/guests`,token,{guestName:'Đồng thời '+i,salutation:'Bạn'})));
 assert.equal(race.filter(r=>r.status===201).length,1);assert.equal(race.filter(r=>r.status===409).length,3);
 const guests=await call(`/invitations/${invitation.id}/guests/page`,token);assert.equal(guests.body.data.total,20);assert.ok(guests.body.data.items.every(g=>!g.inviteToken&&g.openCount==null));
 assert.equal((await call(`/invitations/${invitation.id}/exports/image`,token,{})).status,403);
 const published=await call(`/invitations/${invitation.id}/publish`,token,{expectedRevision:invitation.draftRevision,confirmWarnings:true});assert.equal(published.status,200,JSON.stringify(published.body));
 const trial=await call('/account/package',token);assert.equal(Date.parse(trial.body.data.expiresAt)-Date.parse(trial.body.data.firstPublishedAt),72*3600000);
 assert.equal((await call('/invitations/public/'+invitation.slug)).status,200);
 const b=await connect();try{
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('tc_auth_token',${JSON.stringify(token)});const original=fetch;window.fetch=(input,options)=>typeof input==='string'&&input.startsWith('/api/v1/')?original('http://127.0.0.1:8095'+input,options):original(input,options);`});
  for(const width of [390,1440]){
   await b.viewport(width,1000,width===390);await b.navigate('/bang-gia','document.querySelectorAll(".lovea-full-plan").length===3');
   assert.ok(await b.run('document.body.innerText.includes("149.000")'));
   await b.navigate('/dashboard/plans','document.body.textContent.includes("Thiệp đã sử dụng")');await b.shot('pricing-real-http-account-'+width);
  }
  assert.match(account.body.data.user.id,/^[0-9a-f-]{36}$/i);
  execFileSync('docker',['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-c',`UPDATE pricing_live_20261208.entitlement_grants SET expires_at=CURRENT_TIMESTAMP-INTERVAL '1 second' WHERE user_id='${account.body.data.user.id}';`],{stdio:'pipe'});
  assert.equal((await call('/invitations/public/'+invitation.slug)).status,403);
  assert.equal((await call('/invitations/'+invitation.id,token)).status,200);
  await b.navigate('/thiep/'+invitation.slug,'document.body.textContent.includes("Thiệp hiện không khả dụng")');
  assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
  console.log('PASS: real HTTP + isolated PostgreSQL + browser; signup, prices, quote, create quota, concurrent guest quota20, token redaction, export denial, publication72h, account UI, public expiry and retained owner data.');
 }finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
