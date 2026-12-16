const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
(async()=>{const b=await connect();try{
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`
  localStorage.setItem('tc_auth_token','fixture-only');const original=fetch;
  window.fetch=async(input,options)=>{const url=String(input),reply=data=>new Response(JSON.stringify({success:true,data}),{headers:{'content-type':'application/json'}});
   if(url==='/api/v1/auth/me')return reply({id:'qa-user',fullName:'Khách kiểm thử',email:'qa@example.test',planTier:'VIP'});
   if(url==='/api/v1/account/package')return reply({planCode:'VIP',name:'VIP',status:'ACTIVE',usage:{invitations:1,maxInvitations:3,remainingInvitations:2},limits:{maxGuests:null},features:{'analytics.view.basic':true,'analytics.view.advanced':true,'support.ticket.create':true}});
   if(url==='/api/v1/invitations/my-invitations')return reply([{id:'qa-invitation',slug:'qa-invitation',templateId:'cl-thiep-cuoi-8',groomName:'An',brideName:'Mai',isPublished:true,weddingDate:'2027-01-01T02:00:00Z'}]);
   if(url.includes('/analytics?'))return reply({viewCount:123,responses:{total:4,attending:3,declined:1,attendees:6},guestViews:{guests:10,opened:7,opens:20},responsesByDay:[{day:'2026-12-08',responses:4}]});
   if(url.includes('/rsvp/')||url.includes('/responses'))return reply([]);
   if(url==='/api/v1/orders/my-orders')return reply([{id:'11111111-1111-1111-1111-111111111111',planCode:'VIP',amountVnd:259000,paymentStatus:'PAID',createdAt:'2026-12-08T02:00:00Z'}]);
   if(url==='/api/v1/account/support-tickets')return reply([{id:'ticket',subject:'Yêu cầu kiểm thử',status:'IN_PROGRESS',created_at:'2026-12-08T02:00:00Z'}]);
   return original(input,options);
  };
 `});
 for(const width of [390,768,1440]){
  await b.viewport(width,1000,width===390);
  for(const [route,ready] of [['/dashboard','document.body.textContent.includes("Khách đã mở link riêng")'],['/dashboard/plans','document.body.textContent.includes("Yêu cầu kiểm thử")']]){
   await b.navigate(route,ready);
   const state=await b.run('({text:document.body.innerText,overflow:document.documentElement.scrollWidth>innerWidth+1})');
   assert.equal(state.overflow,false,route+'/'+width);
   if(route.endsWith('plans')){assert.match(state.text,/259.000/);assert.match(state.text,/VIP/)}else assert.match(state.text,/123/);
   await b.shot('pricing-account-'+(route.endsWith('plans')?'plans':'overview')+'-'+width);
  }
 }
 assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
 console.log('PASS: account quota/payment history/VIP support and advanced analytics; 390/768/1440; mocked HTTP.');
}finally{await b.close()}})().catch(error=>{console.error(error);process.exitCode=1});
