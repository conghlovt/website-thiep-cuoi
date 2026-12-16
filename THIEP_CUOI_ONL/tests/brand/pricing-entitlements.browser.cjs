const assert=require('node:assert/strict');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
(async()=>{const b=await connect();try{
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`
      const original=fetch; window.__qaStatus='PENDING';window.__qaFailure=false;
      const plan=(code,name,priceVnd,maxInvitations,maxGuests,storageDuration,displayOrder)=>({code,name,priceVnd,maxInvitations,maxGuests,storageDuration,displayOrder,active:true,publicFeatures:['Tất cả mẫu thiệp','Chỉnh sửa không giới hạn'],comparison:{allTemplates:true,imageExport:code!=='FREE'}});
      const plans=[plan('FREE','Free',0,1,20,'72 giờ',0),plan('BASIC','Basic',149000,2,null,'2 năm',1),plan('VIP','VIP',259000,3,null,'Không giới hạn',2)];
      localStorage.setItem('tc_auth_token','qa-fixture');
      window.fetch=async(input,options)=>{
        const url=String(input),reply=(data,status=200,code)=>new Response(JSON.stringify({success:status<400,data,message:status<400?'':'Thiệp đã hết hạn',code}),{status,headers:{'content-type':'application/json'}});
        if(url==='/api/v1/platform/plans')return window.__qaFailure?reply(null,503):reply(plans);
        if(url==='/api/v1/auth/me')return reply({id:'qa-user',fullName:'Khách kiểm tra',email:'qa@example.test',planTier:'FREE'});
        if(url==='/api/v1/account/package')return reply({planCode:'FREE',name:'Free',status:'ACTIVE',usage:{invitations:0,maxInvitations:1,remainingInvitations:1},limits:{maxGuests:20},features:{}});
        if(url.includes('/api/v1/orders/quote'))return reply({planCode:'BASIC',currentPlanCode:'FREE',amountVnd:149000,originalAmountVnd:149000,upgradeAmountVnd:149000,orderType:'PURCHASE',currency:'VND',planVersion:2});
        if(url.startsWith('/api/v1/orders/'))return reply({id:'11111111-1111-1111-1111-111111111111',planCode:'BASIC',amountVnd:149000,paymentStatus:window.__qaStatus,expiresAt:new Date(Date.now()+600000).toISOString(),vietQrUrl:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="280" height="320"></svg>',bankName:'Ngân hàng kiểm thử',accountNumber:'000000000',accountHolder:'QA FIXTURE',transferContent:'LOVEA QA',createdAt:new Date().toISOString()});
        if(url.includes('/api/v1/invitations/public/'))return reply(null,403,'PACKAGE_EXPIRED');
        return original(input,options);
      };
`});
for(const width of [390,768,1440]){
 await b.viewport(width,1000,width===390);
 for(const [scene,path,ready] of [
 ['plans','/bang-gia','document.querySelectorAll(".lovea-full-plan").length===3'],
 ['quote','/thanh-toan?plan=BASIC','document.body.textContent.includes("149.000")'],
 ['order','/thanh-toan?order=11111111-1111-1111-1111-111111111111','!!document.querySelector(".billing-payment-qr")'],
 ['expired','/thiep/qa-expired','document.body.textContent.includes("Thiệp hiện không khả dụng")']]){
  await b.navigate(path,ready);
  const state=await b.run(`({text:document.body.innerText,overflow:document.documentElement.scrollWidth>innerWidth+1})`);
  assert.equal(state.overflow,false,scene+'/'+width);
  if(scene==='plans'){assert.match(state.text,/149.000/);assert.match(state.text,/259.000/);assert.doesNotMatch(state.text,/199.000|299.000|Premium/);}
  if(scene==='expired')assert.doesNotMatch(state.text,/Thử lại/);
  await b.shot('pricing-'+scene+'-'+width);
 }
 for(const status of ['REVIEW_REQUIRED','EXPIRED','PAID']){
  await b.run(`window.__qaStatus=${JSON.stringify(status)};window.dispatchEvent(new Event('lovea-session-change'))`);
  await b.navigate('/thanh-toan?order=11111111-1111-1111-1111-111111111111','!!document.querySelector(".billing-payment-qr")');
  await b.run(`window.__qaStatus=${JSON.stringify(status)};[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Kiểm tra thanh toán')).click()`);
  await b.until(`document.body.textContent.includes(${JSON.stringify(status==='PAID'?'Thanh toán đã được xác minh':status==='EXPIRED'?'Đơn đã hết hạn':'Đang đối soát')})`);
  assert.equal(await b.run(`!!document.querySelector('.billing-payment-qr')`),false,status);
 }
}
assert.equal(b.exceptions.length,0,JSON.stringify(b.exceptions));
console.log('PASS: pricing, quote, QR, paid/review/expired order and expired public invitation; 390/768/1440; mocked HTTP UI fixtures.');
}catch(error){console.error(await b.run('document.body.innerText'),JSON.stringify(b.exceptions));throw error;}finally{await b.close();}})().catch(error=>{console.error(error);process.exitCode=1;});
