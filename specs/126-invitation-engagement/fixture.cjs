module.exports=async b=>{
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{
   const user='00000000-0000-4000-8000-000000000124';
   localStorage.setItem('tc_auth_token','qa.'+btoa(JSON.stringify({sub:user}))+'.ui-only');
   const original=window.fetch;
   window.__uiFixture={injected:true,requests:[]};
   window.fetch=async(input,init)=>{
    const url=new URL(typeof input==='string'?input:input.url,location.origin),method=init?.method||'GET';
    window.__uiFixture.requests.push(url.pathname);
    let value;
    if(url.pathname==='/api/v1/auth/me')value={id:user,email:'ui-124@example.invalid',fullName:'Preview UI QA',role:'USER',planTier:'FREE'};
    if(url.pathname==='/api/v1/account/package')value={planCode:'FREE',name:'Free',status:'ACTIVE',usage:{invitations:0,maxInvitations:1,remainingInvitations:1},limits:{maxGuests:50},features:{}};
    if(value)return new Response(JSON.stringify({success:true,data:value}),{headers:{'Content-Type':'application/json'}});
    if(url.pathname.startsWith('/api/')&&method!=='GET')return new Response(JSON.stringify({success:false,message:'UI fixture: server writes disabled.'}),{status:409,headers:{'Content-Type':'application/json'}});
    return original(input,init);
   };
  })()`});

};